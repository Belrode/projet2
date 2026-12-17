# NotesIA : Carnet de notes intelligent (Mini-projet 2)

Application React Native (Expo Router + TypeScript) de prise de notes, enregistrées directement sur le téléphone.
Une IA (Google Gemini) aide sur chaque note : **résumer**, **corriger l'orthographe** ou **proposer des tags**.
Chaque résultat de l'IA est **proposé** à l'utilisateur, qui l'accepte ou le refuse : la note n'est jamais modifiée sans son accord.

## 📸 Captures d'écran

<!-- TODO : ajouter les captures dans docs/ puis décommenter
| Liste et recherche | Détail et proposition IA | Édition |
|---|---|---|
| ![Liste](docs/liste.png) | ![Détail](docs/detail.png) | ![Édition](docs/edition.png) |
-->

## 🚀 Installation et lancement

**Prérequis :** Node.js (LTS), npm, et l'app **Expo Go** sur votre téléphone (ou un émulateur).

```bash
git clone <url-du-depot>
cd rn-ia-projet2-notes
npm install
cp .env.example .env      # sous PowerShell : Copy-Item .env.example .env
```

Ouvrez `.env` et choisissez **une** des deux options :

- **Sans clé (mode démo)** : `EXPO_PUBLIC_USE_MOCK=true`
- **Avec la vraie IA** : `EXPO_PUBLIC_USE_MOCK=false` et `EXPO_PUBLIC_AI_API_KEY=<votre clé Gemini>`

Puis lancez :

```bash
npx expo start
```

Scannez le QR code avec Expo Go (téléphone et PC sur le même Wi-Fi).

> - Après une modification de `.env`, relancez avec `npx expo start --clear`.
> - Sur un réseau qui bloque les connexions locales (Wi-Fi d'école, par exemple), utilisez `npx expo start --tunnel`. Sur iOS, il faut alors être connecté au même compte Expo dans le terminal (`npx expo login`) et dans Expo Go.

**Autres commandes :**

```bash
npm test          # tests unitaires (Jest)
npm run lint      # ESLint
npx tsc --noEmit  # vérification TypeScript
```

## 🧪 Mode mock

Avec `EXPO_PUBLIC_USE_MOCK=true`, aucun appel réseau n'est fait : les réponses de l'IA sont simulées dans `src/services/ai.ts`, avec un délai d'une seconde. Le reste de l'application fonctionne exactement comme avec la vraie IA. La liste affiche « Mode démo : réponses IA simulées ».

Pour tester les cas d'échec, écrivez un de ces mots dans le contenu d'une note avant de lancer une action IA :

| Mot dans la note | Résultat simulé |
|---|---|
| `erreur` | Erreur réseau, avec le bouton « Réessayer » |
| `surcharge` | Serveur surchargé (comme un code 503), avec le bouton « Réessayer » |
| `invalide` | Réponse mal formée : tags qui ne sont pas du JSON, ou texte vide |

## 🤖 Fournisseur et modèle d'IA

- **Fournisseur :** Google Gemini (API REST `generateContent`)
- **Modèle par défaut :** `gemini-3.5-flash-lite` (modifiable via `EXPO_PUBLIC_AI_MODEL`)
- **Pourquoi :** offre gratuite suffisante pour un projet de cours, réponses rapides (souvent moins d'une seconde), et prise en charge d'un **mode JSON** (`responseMimeType: application/json`) utilisé pour les tags. Ces tâches courtes (résumé, correction, tags) n'ont pas besoin d'un modèle plus puissant.

## 🗂️ Structure du projet

```text
src/
├── app/                      Routes Expo Router (fichiers volontairement très courts)
│   ├── _layout.tsx           NotesProvider + navigation Stack
│   ├── index.tsx             "/"         -> NoteListScreen
│   ├── note/[id].tsx         "/note/:id" -> NoteDetailScreen
│   └── edit.tsx              "/edit"     -> NoteEditScreen (création ou modification)
├── screens/                  Contenu des 3 écrans
├── components/               NoteCard, SearchBar, TagList, Button, AiSuggestionCard, ErrorMessage
├── context/NotesContext.tsx  État partagé des notes + sauvegarde automatique
├── services/
│   ├── ai.ts                 Appel Gemini, erreurs, mock, validation des réponses
│   ├── prompts.ts            TOUS les prompts de l'application
│   └── storage.ts            Lecture / écriture dans AsyncStorage
├── utils/                    Fonctions pures (recherche, extrait, dates, parsing JSON) + tests
├── types/note.ts             Types Note / NoteInput
└── constants/theme.ts        Couleurs et taille tactile minimale
```

**Flux de données :** les écrans lisent et modifient les notes via `useNotes()` (`NotesContext`). Chaque modification met à jour l'état React, puis est sauvegardée dans AsyncStorage. Les actions IA passent par `runAiAction()`, qui vérifie la note, appelle Gemini (ou le mock), puis valide la réponse avant de la renvoyer à l'écran sous forme de proposition.

## ✅ Fonctionnalités

**Checklist fonctionnelle**

- [x] Liste des notes : titre, extrait, date (et tags)
- [x] Création, modification et suppression, avec confirmation avant suppression
- [x] Navigation entre 3 écrans : liste, détail, édition
- [x] Persistance locale avec AsyncStorage : les notes restent après la fermeture de l'app
- [x] 3 actions IA : résumer, corriger l'orthographe, proposer des tags
- [x] Résultat IA **proposé** (Accepter / Refuser), jamais appliqué automatiquement
- [x] Chargement et erreur (avec « Réessayer ») gérés pour chaque action IA
- [x] Nouvel essai automatique (une fois, après 1,5 s) quand le serveur IA est temporairement indisponible (codes 500, 502, 503, 504)
- [x] Recherche dans le titre, le contenu et les tags (sans tenir compte des majuscules ni des accents)
- [x] Mode mock fonctionnel

**Checklist qualité**

- [x] Séparation `screens/`, `components/`, `services/` (IA + stockage), `types/`, `utils/`
- [x] Prompts centralisés dans `src/services/prompts.ts`
- [x] Cas limites gérés :
  - note vide : enregistrement refusé, action IA bloquée avec un message ;
  - texte très long : 20 000 caractères maximum dans l'éditeur, et l'IA refuse au-delà de 6 000 caractères ;
  - réponse IA vide ou mal formée : message d'erreur et bouton « Réessayer » ;
  - données de stockage corrompues : ignorées, sans plantage.
- [ ] 3 captures d'écran dans le README

**Bonus**

- [x] Tags demandés en **JSON structuré** et **validés** avant utilisation (`src/utils/aiParsing.ts`)
- [x] **Tests unitaires Jest** sur les fonctions utilitaires (19 tests)
- [ ] Mode sombre

**En plus**

- [x] ESLint configuré, sans erreur
- [x] Protection contre l'injection de prompt : le texte de la note est encadré de balises `<note>` et le modèle reçoit la consigne de ne jamais suivre les instructions qu'elle contient

## ⚠️ Limites connues

- **La clé d'API est embarquée dans l'application** (variables `EXPO_PUBLIC_*`). C'est acceptable pour un exercice, mais en production il faudrait un serveur proxy.
- Le résumé accepté est ajouté au **début du contenu** : il n'y a pas de champ « résumé » séparé.
- Accepter une correction remplace tout le contenu, sans possibilité d'annuler.
- Les notes ne sont stockées que sur le téléphone : pas de synchronisation ni de sauvegarde en ligne.
- Le formulaire ne prévient pas si on quitte l'édition sans enregistrer.
- Pas de mode sombre.

## 👤 Auteur

<!-- TODO : compléter -->
Nom Prénom

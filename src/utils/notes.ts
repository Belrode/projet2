import type { Note } from '../types/note';

export const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/** Ex. : « 17 déc. 2026, 09:47 ». */
export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Premiers caractères du contenu, sur une seule ligne, pour la liste. */
export function getExcerpt(content: string, maxLength = 90): string {
  const oneLine = content.replace(/\s+/g, ' ').trim();
  if (oneLine.length <= maxLength) return oneLine;
  return `${oneLine.slice(0, maxLength).trimEnd()}…`;
}

/** Minuscules et sans accents : « Été » et « ete » doivent correspondre. */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

/** Garde les notes dont le titre, le contenu ou un tag contient la recherche. */
export function filterNotes(notes: Note[], query: string): Note[] {
  const q = normalize(query.trim());
  if (!q) return notes;
  return notes.filter((note) =>
    [note.title, note.content, ...note.tags].some((field) => normalize(field).includes(q)),
  );
}

/** Notes modifiées le plus récemment en premier (sans modifier le tableau d'origine). */
export function sortByUpdatedDesc(notes: Note[]): Note[] {
  return [...notes].sort((a, b) => b.updatedAt - a.updatedAt);
}

/** Nettoie une liste de tags : minuscules, sans « # », sans doublons, 5 maximum. */
export function normalizeTags(tags: string[]): string[] {
  const cleaned = tags
    .map((tag) => tag.trim().replace(/^#+/, '').toLowerCase())
    .filter((tag) => tag.length > 0 && tag.length <= 30);
  return [...new Set(cleaned)].slice(0, 5);
}

/** Titre affiché : si l'utilisateur n'en a pas mis, on utilise le début du contenu. */
export function displayTitle(note: Pick<Note, 'title' | 'content'>): string {
  return note.title.trim() || getExcerpt(note.content, 40) || 'Sans titre';
}

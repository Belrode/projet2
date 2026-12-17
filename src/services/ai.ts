import { parseTagsResponse } from '../utils/aiParsing';
import { buildUserMessage, PROMPTS, type AiAction } from './prompts';

// --- Configuration ----------------------------------------------------------
// Les variables EXPO_PUBLIC_* doivent être lues avec la notation pointée
// (process.env.EXPO_PUBLIC_X) : Expo les remplace par leur valeur au build.
const API_KEY = process.env.EXPO_PUBLIC_AI_API_KEY ?? '';
const MODEL = process.env.EXPO_PUBLIC_AI_MODEL || 'gemini-3.5-flash-lite';
export const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === 'true';

const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
const TIMEOUT_MS = 30_000;
/** Au-delà, la requête coûterait cher en tokens et la réponse serait lente. */
export const MAX_AI_CHARS = 6000;

// Codes HTTP qui signalent un problème temporaire côté serveur (503 = serveur surchargé).
// Pour ceux-là, on réessaie automatiquement une fois après une courte pause.
const RETRYABLE_STATUSES = [500, 502, 503, 504];
const RETRY_DELAY_MS = 1500;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// --- Types --------------------------------------------------------------------
/** Résultat proposé à l'utilisateur, qui peut l'accepter ou le refuser. */
export type AiResult =
  | { action: 'summarize' | 'fixSpelling'; text: string }
  | { action: 'suggestTags'; tags: string[] };

export type AiErrorKind =
  | 'config'
  | 'input'
  | 'network'
  | 'timeout'
  | 'auth'
  | 'quota'
  | 'overloaded'
  | 'server'
  | 'invalid';

/** Erreur IA avec un message lisible, directement affichable à l'utilisateur. */
export class AiError extends Error {
  constructor(
    public readonly kind: AiErrorKind,
    message: string,
  ) {
    super(message);
    this.name = 'AiError';
  }
}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
}

function httpError(status: number): AiError {
  if (status === 400 || status === 401 || status === 403) {
    return new AiError('auth', "Clé d'API invalide ou refusée. Vérifiez EXPO_PUBLIC_AI_API_KEY.");
  }
  if (status === 429) {
    return new AiError('quota', 'Quota dépassé : trop de requêtes. Réessayez dans un instant.');
  }
  if (RETRYABLE_STATUSES.includes(status)) {
    return new AiError(
      'overloaded',
      'Le service IA est momentanément surchargé. Réessayez dans quelques secondes.',
    );
  }
  return new AiError('server', `Le service IA a rencontré un problème (code ${status}).`);
}

/** Envoie une requête à Gemini, avec un timeout de TIMEOUT_MS. */
async function postOnce(body: string): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY },
      body,
      signal: controller.signal,
    });
  } catch {
    if (controller.signal.aborted) {
      throw new AiError('timeout', "L'IA met trop de temps à répondre. Réessayez.");
    }
    throw new AiError('network', 'Impossible de joindre le service IA. Vérifiez votre connexion.');
  } finally {
    clearTimeout(timer);
  }
}

/** Comme postOnce, mais réessaie une fois si le serveur est temporairement indisponible. */
async function postWithRetry(body: string): Promise<Response> {
  const response = await postOnce(body);
  if (!RETRYABLE_STATUSES.includes(response.status)) return response;
  await delay(RETRY_DELAY_MS);
  return postOnce(body);
}

// --- Appel réel --------------------------------------------------------------
async function callGemini(action: AiAction, content: string): Promise<string> {
  if (!API_KEY) {
    throw new AiError(
      'config',
      "Aucune clé d'API configurée. Ajoutez-la dans .env ou activez EXPO_PUBLIC_USE_MOCK=true.",
    );
  }

  const response = await postWithRetry(
    JSON.stringify({
      systemInstruction: { parts: [{ text: PROMPTS[action] }] },
      contents: [{ role: 'user', parts: [{ text: buildUserMessage(content) }] }],
      // Pour les tags, on demande explicitement du JSON au modèle.
      ...(action === 'suggestTags' && {
        generationConfig: { responseMimeType: 'application/json' },
      }),
    }),
  );

  if (!response.ok) throw httpError(response.status);

  const data = (await response.json()) as GeminiResponse;
  return (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('');
}

// --- Mode mock ---------------------------------------------------------------
/**
 * Réponses simulées. Pour tester les cas d'échec, écrivez dans la note :
 * - « erreur »    -> erreur réseau simulée ;
 * - « surcharge » -> serveur surchargé simulé (comme un code 503) ;
 * - « invalide »  -> réponse mal formée (tags non JSON, texte vide).
 */
async function callMock(action: AiAction, content: string): Promise<string> {
  await delay(1000);
  const lower = content.toLowerCase();

  if (lower.includes('erreur')) {
    throw new AiError('network', '(Mock) Erreur simulée : impossible de joindre le service IA.');
  }
  if (lower.includes('surcharge')) {
    throw httpError(503);
  }
  if (lower.includes('invalide')) {
    return action === 'suggestTags' ? 'Voici des tags : travail, idées' : '';
  }

  switch (action) {
    case 'summarize':
      return `(Résumé simulé) ${content.split(/[.!?\n]/)[0].trim()}.`;
    case 'fixSpelling':
      // Correction factice : espaces multiples retirés et majuscule au début.
      return content.replace(/ {2,}/g, ' ').replace(/^\s*\p{Ll}/u, (c) => c.toUpperCase());
    case 'suggestTags':
      return '{"tags": ["démo", "mock", "idées"]}';
  }
}

// --- Point d'entrée unique ---------------------------------------------------
/** Lance une action IA sur le contenu d'une note et renvoie un résultat validé. */
export async function runAiAction(action: AiAction, content: string): Promise<AiResult> {
  const text = content.trim();
  if (!text) {
    throw new AiError('input', 'La note est vide : écrivez du contenu avant d’utiliser l’IA.');
  }
  if (text.length > MAX_AI_CHARS) {
    throw new AiError(
      'input',
      `La note est trop longue pour l’IA (${text.length} caractères, maximum ${MAX_AI_CHARS}).`,
    );
  }

  const raw = USE_MOCK ? await callMock(action, text) : await callGemini(action, text);

  if (action === 'suggestTags') {
    const tags = parseTagsResponse(raw);
    if (!tags) {
      throw new AiError('invalid', "L'IA a renvoyé des tags dans un format inattendu. Réessayez.");
    }
    return { action, tags };
  }

  const result = raw.trim();
  if (!result) {
    throw new AiError('invalid', "L'IA a renvoyé une réponse vide. Réessayez.");
  }
  return { action, text: result };
}

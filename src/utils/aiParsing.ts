import { normalizeTags } from './notes';

/**
 * Valide la réponse JSON du modèle pour l'action « Proposer des tags ».
 * Renvoie null si la réponse est mal formée ou ne contient aucun tag utilisable.
 */
export function parseTagsResponse(raw: string): string[] | null {
  // Certains modèles entourent le JSON de ```json ... ``` : on retire ces balises.
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');

  let data: unknown;
  try {
    data = JSON.parse(cleaned);
  } catch {
    return null;
  }

  if (typeof data !== 'object' || data === null || !('tags' in data)) return null;
  const { tags } = data as { tags: unknown };
  if (!Array.isArray(tags)) return null;

  const valid = normalizeTags(tags.filter((t): t is string => typeof t === 'string'));
  return valid.length > 0 ? valid : null;
}

import { describe, expect, it } from '@jest/globals';
import { parseTagsResponse } from '../aiParsing';

describe('parseTagsResponse', () => {
  it('lit un JSON valide', () => {
    expect(parseTagsResponse('{"tags": ["courses", "santé"]}')).toEqual(['courses', 'santé']);
  });

  it('accepte un JSON entouré de balises ```json', () => {
    expect(parseTagsResponse('```json\n{"tags": ["travail"]}\n```')).toEqual(['travail']);
  });

  it('nettoie les tags (minuscules, sans #)', () => {
    expect(parseTagsResponse('{"tags": ["#Travail", "IDÉES"]}')).toEqual(['travail', 'idées']);
  });

  it('ignore les éléments qui ne sont pas du texte', () => {
    expect(parseTagsResponse('{"tags": ["ok", 42, null]}')).toEqual(['ok']);
  });

  it.each([
    ['du texte qui n’est pas du JSON', 'Voici des tags : travail, idées'],
    ['un JSON sans champ tags', '{"labels": ["a"]}'],
    ['un champ tags qui n’est pas un tableau', '{"tags": "travail"}'],
    ['une liste de tags vide', '{"tags": []}'],
  ])('renvoie null pour %s', (_case, raw) => {
    expect(parseTagsResponse(raw)).toBeNull();
  });
});

import { describe, expect, it } from '@jest/globals';
import type { Note } from '../../types/note';
import { displayTitle, filterNotes, getExcerpt, normalizeTags, sortByUpdatedDesc } from '../notes';

const makeNote = (overrides: Partial<Note>): Note => ({
  id: '1',
  title: '',
  content: '',
  tags: [],
  createdAt: 0,
  updatedAt: 0,
  ...overrides,
});

describe('getExcerpt', () => {
  it('renvoie le texte tel quel s’il est court', () => {
    expect(getExcerpt('Bonjour')).toBe('Bonjour');
  });

  it('met le texte sur une seule ligne', () => {
    expect(getExcerpt('ligne 1\n\nligne   2')).toBe('ligne 1 ligne 2');
  });

  it('coupe les textes longs et ajoute « … »', () => {
    const result = getExcerpt('a'.repeat(200), 10);
    expect(result).toBe(`${'a'.repeat(10)}…`);
  });
});

describe('filterNotes', () => {
  const notes = [
    makeNote({ id: '1', title: 'Courses', content: 'Pain, lait' }),
    makeNote({ id: '2', title: 'Été', content: 'Vacances à la mer', tags: ['voyage'] }),
  ];

  it('renvoie toutes les notes si la recherche est vide', () => {
    expect(filterNotes(notes, '   ')).toHaveLength(2);
  });

  it('cherche dans le contenu, sans tenir compte des majuscules', () => {
    expect(filterNotes(notes, 'LAIT').map((n) => n.id)).toEqual(['1']);
  });

  it('ignore les accents', () => {
    expect(filterNotes(notes, 'ete').map((n) => n.id)).toEqual(['2']);
  });

  it('cherche aussi dans les tags', () => {
    expect(filterNotes(notes, 'voyage').map((n) => n.id)).toEqual(['2']);
  });
});

describe('sortByUpdatedDesc', () => {
  it('trie de la plus récente à la plus ancienne sans modifier le tableau', () => {
    const notes = [makeNote({ id: 'a', updatedAt: 1 }), makeNote({ id: 'b', updatedAt: 2 })];
    expect(sortByUpdatedDesc(notes).map((n) => n.id)).toEqual(['b', 'a']);
    expect(notes[0].id).toBe('a');
  });
});

describe('normalizeTags', () => {
  it('nettoie, dédoublonne et limite à 5 tags', () => {
    expect(normalizeTags(['#Travail', 'travail', ' idées ', '', 'a', 'b', 'c', 'd'])).toEqual([
      'travail',
      'idées',
      'a',
      'b',
      'c',
    ]);
  });
});

describe('displayTitle', () => {
  it('utilise le début du contenu si le titre est vide', () => {
    expect(displayTitle({ title: ' ', content: 'Ma note' })).toBe('Ma note');
  });

  it('affiche « Sans titre » si tout est vide', () => {
    expect(displayTitle({ title: '', content: '' })).toBe('Sans titre');
  });
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Note } from '../types/note';

const STORAGE_KEY = 'notes:v1';

/** Vérifie qu'un objet lu depuis le stockage a bien la forme d'une note. */
function isNote(value: unknown): value is Note {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.title === 'string' &&
    typeof v.content === 'string' &&
    Array.isArray(v.tags) &&
    v.tags.every((t) => typeof t === 'string') &&
    typeof v.createdAt === 'number' &&
    typeof v.updatedAt === 'number'
  );
}

/** Lit les notes sauvegardées. Les données corrompues sont ignorées au lieu de faire planter l'app. */
export async function loadNotes(): Promise<Note[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isNote) : [];
  } catch {
    return [];
  }
}

/** AsyncStorage ne stocke que du texte : on sérialise le tableau en JSON. */
export async function saveNotes(notes: Note[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

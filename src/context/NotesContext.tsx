import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { loadNotes, saveNotes } from '../services/storage';
import type { Note, NoteInput } from '../types/note';
import { createId } from '../utils/notes';

interface NotesContextValue {
  notes: Note[];
  /** Vrai tant que les notes ne sont pas encore lues depuis le stockage. */
  loading: boolean;
  /** Message affiché si la lecture ou la sauvegarde échoue. */
  storageError: string | null;
  getNote: (id: string) => Note | undefined;
  addNote: (input: NoteInput) => Note;
  updateNote: (id: string, changes: Partial<Pick<Note, 'title' | 'content' | 'tags'>>) => void;
  deleteNote: (id: string) => void;
}

const NotesContext = createContext<NotesContextValue | null>(null);

/**
 * Partage la liste des notes entre tous les écrans
 * et la sauvegarde dans AsyncStorage à chaque modification.
 */
export function NotesProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [storageError, setStorageError] = useState<string | null>(null);
  // Copie toujours à jour des notes, pour enchaîner plusieurs modifications rapides.
  const notesRef = useRef<Note[]>([]);

  useEffect(() => {
    loadNotes()
      .then((loaded) => {
        notesRef.current = loaded;
        setNotes(loaded);
      })
      .catch(() => setStorageError('Impossible de lire les notes enregistrées.'))
      .finally(() => setLoading(false));
  }, []);

  const persist = (next: Note[]) => {
    notesRef.current = next;
    setNotes(next);
    saveNotes(next)
      .then(() => setStorageError(null))
      .catch(() => setStorageError("La dernière modification n'a pas pu être sauvegardée."));
  };

  const value: NotesContextValue = {
    notes,
    loading,
    storageError,
    getNote: (id) => notes.find((n) => n.id === id),
    addNote: ({ title, content }) => {
      const now = Date.now();
      const note: Note = {
        id: createId(),
        title: title.trim(),
        content: content.trim(),
        tags: [],
        createdAt: now,
        updatedAt: now,
      };
      persist([note, ...notesRef.current]);
      return note;
    },
    updateNote: (id, changes) => {
      persist(
        notesRef.current.map((n) => (n.id === id ? { ...n, ...changes, updatedAt: Date.now() } : n)),
      );
    },
    deleteNote: (id) => {
      persist(notesRef.current.filter((n) => n.id !== id));
    },
  };

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

/** Hook à utiliser dans les écrans : const { notes, addNote } = useNotes(); */
export function useNotes(): NotesContextValue {
  const context = useContext(NotesContext);
  if (!context) {
    throw new Error('useNotes doit être utilisé à l’intérieur de <NotesProvider>.');
  }
  return context;
}

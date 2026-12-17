/** Une note telle qu'elle est stockée sur le téléphone. */
export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  /** Dates en millisecondes (Date.now()) : faciles à stocker en JSON et à trier. */
  createdAt: number;
  updatedAt: number;
}

/** Ce que l'utilisateur saisit dans le formulaire d'édition. */
export interface NoteInput {
  title: string;
  content: string;
}

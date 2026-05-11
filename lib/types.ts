export type Theme = "pricing" | "hiring" | "product" | "personal";

export type Note = {
  id: string;
  createdAt: string;
  theme?: Theme;
  text: string;
  embedding?: number[];
  source?: "seed" | "live";
};

export type Citation = {
  noteId: string;
  snippet: string;
};

export type AskResponse = {
  answer: string;
  citations: Citation[];
};

export type FileVerseFile = {
  id: string;
  name: string;
  description: string;
  url: string;
  path: string; // The path in Firebase Storage
  size: number;
  type: string;
  tags: string[];
  createdAt: any; // Firestore timestamp
};

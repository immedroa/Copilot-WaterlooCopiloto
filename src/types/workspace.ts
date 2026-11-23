export interface Section {
  id: string;
  name: string;
  weightLabel: string;
  score: number;
  diagnosis: string;
  gap: string;
  draft: string;
  maxChars: number;
  sortOrder: number;
}

export interface UpdateSectionInput {
  draft?: string;
  score?: number;
  diagnosis?: string;
  gap?: string;
}

export type SourceKind = 'normativa' | 'proyecto';

export interface Source {
  id: string;
  kind: SourceKind;
  name: string;
  note: string;
  createdAt: string;
}

export interface NewSourceInput {
  kind: SourceKind;
  name: string;
  note: string;
}

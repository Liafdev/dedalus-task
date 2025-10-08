export interface AnalyzeRequest {
  sentence: string;
  mode: 'vowels' | 'consonants';
  stripCyrillics: true | false;
}

export interface AnalyzeResponse {
  status: string
  message: string;
  characters: Record<string, number>;
  totalCount: number;
}

export interface ApiError {
  status: number;
  message: string;
  details?: unknown;
}
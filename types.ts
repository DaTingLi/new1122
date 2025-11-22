export interface Movie {
  movie_id: number;
  title: string;
  rating: number;
  year: string;
  director: string;
  crawled_date: string;
}

export enum StepStatus {
  IDLE = 'idle',
  LOADING = 'loading',
  SUCCESS = 'success',
  ERROR = 'error'
}

export interface Message {
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  timestamp: number;
}

export interface ProcessingState {
  currentStep: 'idle' | 'analyzing' | 'generating_sql' | 'executing_sql' | 'final_response';
  generatedSql: string | null;
  sqlResult: string | null;
  finalAnswer: string | null;
}

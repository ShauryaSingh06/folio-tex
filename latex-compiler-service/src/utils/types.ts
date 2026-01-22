// types.ts

export type JobStatus = 'created' | 'running' | 'collecting' | 'finished' | 'failed';

export type CompileErrorType = 'syntax' | 'missing_file' | 'timeout' | 'memory' | 'system' | 'unknown';

export interface CompileError {
  type: string;
  message: string;
  line?: number;
}

// The Strict Contract from Step 3 Requirements
export interface CompileResult {
  job_id: string;
  status: JobStatus;
  compile_time_ms: number;
  pdf: Buffer | null;
  logs: string | null; // Useful for debugging/AI
  errors: CompileError[];
}

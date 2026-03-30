export type ErrorCategory =
  | "type"
  | "null"
  | "syntax"
  | "access"
  | "generic"
  | "cast"
  | "import"
  | "thread"
  | "io"
  | "collection"
  | "misc";

export type Difficulty = "easy" | "medium" | "hard";

export interface JavaError {
  code: string;
  title: string;
  category: ErrorCategory;
  pattern: RegExp;
  explanation: string;
  fixes: string[];
  example: {
    bad: string;
    good: string;
  };
  docUrl: string;
  difficulty: Difficulty;
}

export interface ParsedError {
  raw: string;
  file?: string;
  line?: number;
  column?: number;
  message: string;
  errorType?: string;
  stackTrace?: string[];
  matchedError?: JavaError;
}

export interface FixResult {
  parsed: ParsedError;
  error?: JavaError;
  explanation: string;
  fixes: string[];
  example?: {
    bad: string;
    good: string;
  };
  docUrl?: string;
  difficulty?: Difficulty;
}

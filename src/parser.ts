import { ParsedError, FixResult } from "./types.js";
import { findByPattern, findByCode, JAVA_ERRORS } from "./errors.js";

const COMPILER_ERROR_RE =
  /^(.+\.java):(\d+):\s*error:\s*(.+)$/;

const RUNTIME_EXCEPTION_RE =
  /^Exception in thread "(.+)"\s+(\S+)(?::\s*(.*))?$/;

const STACK_TRACE_LINE_RE =
  /^\s+at\s+(.+)\((.+\.java):(\d+)\)$/;

export function extractErrorType(message: string): string | undefined {
  const rtMatch = message.match(
    /(?:java\.lang\.|java\.util\.)(\w+(?:Exception|Error))/,
  );
  if (rtMatch) return rtMatch[1];

  for (const err of JAVA_ERRORS) {
    if (err.pattern.test(message)) return err.code;
  }
  return undefined;
}

export function parseCompilerOutput(output: string): ParsedError[] {
  const lines = output.split("\n");
  const errors: ParsedError[] = [];
  let current: ParsedError | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    const compilerMatch = line.match(COMPILER_ERROR_RE);
    if (compilerMatch) {
      if (current) errors.push(current);
      const message = compilerMatch[3].trim();
      current = {
        raw: line,
        file: compilerMatch[1],
        line: parseInt(compilerMatch[2], 10),
        message,
        errorType: extractErrorType(message),
        matchedError: findByPattern(message),
      };
      continue;
    }

    const runtimeMatch = line.match(RUNTIME_EXCEPTION_RE);
    if (runtimeMatch) {
      if (current) errors.push(current);
      const exceptionClass = runtimeMatch[2];
      const detail = runtimeMatch[3] ?? "";
      const fullMessage = detail
        ? `${exceptionClass}: ${detail}`
        : exceptionClass;
      current = {
        raw: line,
        message: fullMessage,
        errorType: extractErrorType(exceptionClass) ?? exceptionClass,
        stackTrace: [],
        matchedError: findByPattern(exceptionClass),
      };
      continue;
    }

    if (current?.stackTrace) {
      const stMatch = line.match(STACK_TRACE_LINE_RE);
      if (stMatch) {
        current.stackTrace.push(line.trim());
        if (!current.file) {
          current.file = stMatch[2];
          current.line = parseInt(stMatch[3], 10);
        }
        continue;
      }
    }
  }

  if (current) errors.push(current);
  return errors;
}

export function lookupError(query: string): FixResult | null {
  const byCode = findByCode(query);
  if (byCode) {
    return {
      parsed: { raw: query, message: byCode.title },
      error: byCode,
      explanation: byCode.explanation,
      fixes: byCode.fixes,
      example: byCode.example,
      docUrl: byCode.docUrl,
      difficulty: byCode.difficulty,
    };
  }

  const byPattern = findByPattern(query);
  if (byPattern) {
    return {
      parsed: { raw: query, message: query },
      error: byPattern,
      explanation: byPattern.explanation,
      fixes: byPattern.fixes,
      example: byPattern.example,
      docUrl: byPattern.docUrl,
      difficulty: byPattern.difficulty,
    };
  }

  return null;
}

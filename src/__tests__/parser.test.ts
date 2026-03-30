import { describe, it, expect } from "vitest";
import {
  parseCompilerOutput,
  lookupError,
  extractErrorType,
} from "../parser.js";

describe("parseCompilerOutput", () => {
  it("parses a single javac compiler error", () => {
    const output = "Main.java:10: error: cannot find symbol";
    const results = parseCompilerOutput(output);
    expect(results).toHaveLength(1);
    expect(results[0].file).toBe("Main.java");
    expect(results[0].line).toBe(10);
    expect(results[0].message).toBe("cannot find symbol");
    expect(results[0].matchedError).toBeDefined();
    expect(results[0].matchedError!.code).toBe("E-cannot-find-symbol");
  });

  it("parses multiple compiler errors", () => {
    const output = [
      "Main.java:5: error: incompatible types: String cannot be converted to int",
      "Main.java:12: error: missing return statement",
    ].join("\n");
    const results = parseCompilerOutput(output);
    expect(results).toHaveLength(2);
    expect(results[0].matchedError!.code).toBe("E-incompatible-types");
    expect(results[1].matchedError!.code).toBe("E-missing-return");
  });

  it("parses a runtime exception with stack trace", () => {
    const output = [
      'Exception in thread "main" java.lang.NullPointerException: Cannot invoke method',
      "\tat com.example.Main.process(Main.java:15)",
      "\tat com.example.Main.main(Main.java:5)",
    ].join("\n");
    const results = parseCompilerOutput(output);
    expect(results).toHaveLength(1);
    expect(results[0].matchedError).toBeDefined();
    expect(results[0].matchedError!.code).toBe("RT-NullPointerException");
    expect(results[0].stackTrace).toHaveLength(2);
    expect(results[0].file).toBe("Main.java");
    expect(results[0].line).toBe(15);
  });

  it("parses a runtime exception without message detail", () => {
    const output =
      'Exception in thread "main" java.lang.StackOverflowError';
    const results = parseCompilerOutput(output);
    expect(results).toHaveLength(1);
    expect(results[0].message).toBe("java.lang.StackOverflowError");
    expect(results[0].matchedError!.code).toBe("RT-StackOverflowError");
  });

  it("returns empty array for non-error output", () => {
    const output = "BUILD SUCCESSFUL in 3s\n2 actionable tasks: 2 executed";
    expect(parseCompilerOutput(output)).toHaveLength(0);
  });

  it("parses mixed compiler and runtime output", () => {
    const output = [
      "Foo.java:3: error: unclosed string literal",
      'Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 5 out of bounds',
    ].join("\n");
    const results = parseCompilerOutput(output);
    expect(results).toHaveLength(2);
    expect(results[0].matchedError!.code).toBe("E-unclosed-string-literal");
    expect(results[1].matchedError!.code).toBe(
      "RT-ArrayIndexOutOfBoundsException",
    );
  });

  it("handles error with long file path", () => {
    const output =
      "src/com/example/util/Helper.java:42: error: illegal start of expression";
    const results = parseCompilerOutput(output);
    expect(results).toHaveLength(1);
    expect(results[0].file).toBe("src/com/example/util/Helper.java");
    expect(results[0].line).toBe(42);
  });
});

describe("lookupError", () => {
  it("looks up by error code", () => {
    const result = lookupError("E-cannot-find-symbol");
    expect(result).not.toBeNull();
    expect(result!.error!.code).toBe("E-cannot-find-symbol");
    expect(result!.explanation).toBeTruthy();
    expect(result!.fixes.length).toBeGreaterThan(0);
  });

  it("looks up by error message text", () => {
    const result = lookupError("incompatible types");
    expect(result).not.toBeNull();
    expect(result!.error!.code).toBe("E-incompatible-types");
  });

  it("returns null for unknown query", () => {
    expect(lookupError("xyzzy_foobar_unknown")).toBeNull();
  });
});

describe("extractErrorType", () => {
  it("extracts runtime exception from full class name", () => {
    expect(extractErrorType("java.lang.NullPointerException")).toBe(
      "NullPointerException",
    );
  });

  it("extracts from java.util exceptions", () => {
    expect(
      extractErrorType("java.util.ConcurrentModificationException"),
    ).toBe("ConcurrentModificationException");
  });

  it("falls back to error code for compiler messages", () => {
    const result = extractErrorType("cannot find symbol");
    expect(result).toBe("E-cannot-find-symbol");
  });

  it("returns undefined for unrecognised message", () => {
    expect(extractErrorType("totally random thing")).toBeUndefined();
  });
});

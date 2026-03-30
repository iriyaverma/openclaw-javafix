import { describe, it, expect } from "vitest";
import {
  formatFixResult,
  formatErrorList,
  formatMultipleResults,
} from "../formatter.js";
import { JAVA_ERRORS, findByCode } from "../errors.js";
import type { FixResult, JavaError } from "../types.js";

function makeFixResult(overrides: Partial<FixResult> = {}): FixResult {
  const err = findByCode("E-cannot-find-symbol")!;
  return {
    parsed: { raw: "test", message: err.title, file: "Main.java", line: 10 },
    error: err,
    explanation: err.explanation,
    fixes: err.fixes,
    example: err.example,
    docUrl: err.docUrl,
    difficulty: err.difficulty,
    ...overrides,
  };
}

describe("formatFixResult", () => {
  it("includes the error title as heading", () => {
    const md = formatFixResult(makeFixResult());
    expect(md).toContain("## Cannot Find Symbol");
  });

  it("includes the error code", () => {
    const md = formatFixResult(makeFixResult());
    expect(md).toContain("`E-cannot-find-symbol`");
  });

  it("includes the file location", () => {
    const md = formatFixResult(makeFixResult());
    expect(md).toContain("`Main.java:10`");
  });

  it("includes explanation and fixes", () => {
    const md = formatFixResult(makeFixResult());
    expect(md).toContain("### Explanation");
    expect(md).toContain("### Suggested Fixes");
  });

  it("includes example code blocks", () => {
    const md = formatFixResult(makeFixResult());
    expect(md).toContain("```java");
    expect(md).toContain("**Bad:**");
    expect(md).toContain("**Good:**");
  });

  it("includes doc URL as link", () => {
    const md = formatFixResult(makeFixResult());
    expect(md).toContain("**Documentation:**");
    expect(md).toContain("https://");
  });

  it("falls back to parsed message when no error is matched", () => {
    const md = formatFixResult(
      makeFixResult({
        error: undefined,
        parsed: { raw: "test", message: "custom error message" },
        example: undefined,
        docUrl: undefined,
        difficulty: undefined,
      }),
    );
    expect(md).toContain("## custom error message");
    expect(md).not.toContain("```java");
  });
});

describe("formatErrorList", () => {
  it("renders a markdown table", () => {
    const errors = JAVA_ERRORS.slice(0, 3);
    const md = formatErrorList(errors);
    expect(md).toContain("| Code | Title | Category | Difficulty |");
    expect(md).toContain("|------|-------|----------|------------|");
  });

  it("includes all provided errors in the table", () => {
    const errors = JAVA_ERRORS.slice(0, 5);
    const md = formatErrorList(errors);
    for (const err of errors) {
      expect(md).toContain(err.code);
      expect(md).toContain(err.title);
    }
  });

  it("shows category in heading when provided", () => {
    const md = formatErrorList([], "type");
    expect(md).toContain("## Java Errors — type");
  });

  it("shows generic heading when no category", () => {
    const md = formatErrorList([]);
    expect(md).toContain("## Java Errors");
    expect(md).not.toContain("—");
  });
});

describe("formatMultipleResults", () => {
  it("returns no-match message for empty array", () => {
    const md = formatMultipleResults([]);
    expect(md).toContain("No matching Java errors found");
  });

  it("renders a single result with count", () => {
    const md = formatMultipleResults([makeFixResult()]);
    expect(md).toContain("# JavaFix Results (1 error)");
    expect(md).toContain("## Cannot Find Symbol");
  });

  it("renders multiple results separated by hr", () => {
    const results = [makeFixResult(), makeFixResult()];
    const md = formatMultipleResults(results);
    expect(md).toContain("# JavaFix Results (2 errors)");
    expect(md).toContain("---");
  });

  it("pluralises correctly for multiple errors", () => {
    const md = formatMultipleResults([
      makeFixResult(),
      makeFixResult(),
      makeFixResult(),
    ]);
    expect(md).toContain("3 errors");
  });
});

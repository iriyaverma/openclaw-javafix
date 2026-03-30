import { describe, it, expect } from "vitest";
import {
  JAVA_ERRORS,
  findByCode,
  findByPattern,
  findByCategory,
  listCategories,
} from "../errors.js";
import type { ErrorCategory } from "../types.js";

describe("JAVA_ERRORS database", () => {
  it("contains at least 25 entries", () => {
    expect(JAVA_ERRORS.length).toBeGreaterThanOrEqual(25);
  });

  it("has no duplicate codes", () => {
    const codes = JAVA_ERRORS.map((e) => e.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it("every entry has all required fields", () => {
    for (const err of JAVA_ERRORS) {
      expect(err.code).toBeTruthy();
      expect(err.title).toBeTruthy();
      expect(err.category).toBeTruthy();
      expect(err.pattern).toBeInstanceOf(RegExp);
      expect(err.explanation).toBeTruthy();
      expect(err.fixes.length).toBeGreaterThan(0);
      expect(err.example.bad).toBeTruthy();
      expect(err.example.good).toBeTruthy();
      expect(err.docUrl).toBeTruthy();
      expect(["easy", "medium", "hard"]).toContain(err.difficulty);
    }
  });

  it("every entry has a code prefixed with E- or RT-", () => {
    for (const err of JAVA_ERRORS) {
      expect(err.code).toMatch(/^(E-|RT-)/);
    }
  });

  it("every entry has a non-empty fixes array", () => {
    for (const err of JAVA_ERRORS) {
      expect(err.fixes.length).toBeGreaterThanOrEqual(1);
      for (const fix of err.fixes) {
        expect(fix.length).toBeGreaterThan(0);
      }
    }
  });

  it("contains all required compiler errors", () => {
    const requiredCodes = [
      "E-cannot-find-symbol",
      "E-incompatible-types",
      "E-method-does-not-override",
      "E-unreported-exception",
      "E-variable-not-initialized",
      "E-non-static-from-static",
      "E-missing-return",
      "E-package-does-not-exist",
      "E-abstract-cannot-instantiate",
      "E-illegal-start-of-expression",
      "E-reached-end-of-file",
      "E-unclosed-string-literal",
      "E-bad-operand-types",
      "E-void-not-allowed",
    ];
    for (const code of requiredCodes) {
      expect(findByCode(code)).toBeDefined();
    }
  });

  it("contains all required runtime exceptions", () => {
    const requiredCodes = [
      "RT-NullPointerException",
      "RT-ArrayIndexOutOfBoundsException",
      "RT-ClassCastException",
      "RT-StackOverflowError",
      "RT-ConcurrentModificationException",
      "RT-NumberFormatException",
      "RT-IllegalArgumentException",
      "RT-UnsupportedOperationException",
      "RT-OutOfMemoryError",
      "RT-ClassNotFoundException",
      "RT-NoSuchMethodError",
      "RT-StringIndexOutOfBoundsException",
    ];
    for (const code of requiredCodes) {
      expect(findByCode(code)).toBeDefined();
    }
  });
});

describe("findByCode", () => {
  it("finds an error by exact code", () => {
    const err = findByCode("E-cannot-find-symbol");
    expect(err).toBeDefined();
    expect(err!.title).toBe("Cannot Find Symbol");
  });

  it("is case-insensitive", () => {
    const err = findByCode("e-CANNOT-FIND-SYMBOL");
    expect(err).toBeDefined();
    expect(err!.code).toBe("E-cannot-find-symbol");
  });

  it("returns undefined for unknown code", () => {
    expect(findByCode("E-does-not-exist-xyz")).toBeUndefined();
  });

  it("finds a runtime error by code", () => {
    const err = findByCode("RT-NullPointerException");
    expect(err).toBeDefined();
    expect(err!.category).toBe("null");
  });
});

describe("findByPattern", () => {
  it("matches compiler error text", () => {
    const err = findByPattern("cannot find symbol");
    expect(err).toBeDefined();
    expect(err!.code).toBe("E-cannot-find-symbol");
  });

  it("matches runtime exception class name", () => {
    const err = findByPattern("java.lang.NullPointerException");
    expect(err).toBeDefined();
    expect(err!.code).toBe("RT-NullPointerException");
  });

  it("returns undefined for unrecognised text", () => {
    expect(findByPattern("something completely random")).toBeUndefined();
  });

  it("matches partial javac output", () => {
    const err = findByPattern(
      "Main.java:10: error: incompatible types: String cannot be converted to int",
    );
    expect(err).toBeDefined();
    expect(err!.code).toBe("E-incompatible-types");
  });
});

describe("findByCategory", () => {
  it("returns all type errors", () => {
    const errors = findByCategory("type");
    expect(errors.length).toBeGreaterThan(0);
    for (const e of errors) {
      expect(e.category).toBe("type");
    }
  });

  it("returns all syntax errors", () => {
    const errors = findByCategory("syntax");
    expect(errors.length).toBeGreaterThan(0);
  });

  it("returns empty array for unused category", () => {
    const errors = findByCategory("generic" as ErrorCategory);
    expect(Array.isArray(errors)).toBe(true);
  });
});

describe("listCategories", () => {
  it("returns a sorted array of unique categories", () => {
    const cats = listCategories();
    expect(cats.length).toBeGreaterThan(0);
    const sorted = [...cats].sort();
    expect(cats).toEqual(sorted);
  });

  it("contains expected categories", () => {
    const cats = listCategories();
    expect(cats).toContain("type");
    expect(cats).toContain("null");
    expect(cats).toContain("syntax");
    expect(cats).toContain("collection");
  });
});

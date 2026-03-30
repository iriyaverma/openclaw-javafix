import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import { Type } from "@sinclair/typebox";
import { parseCompilerOutput, lookupError } from "./src/parser.js";
import { JAVA_ERRORS, findByCategory, listCategories } from "./src/errors.js";
import {
  formatFixResult,
  formatErrorList,
  formatMultipleResults,
} from "./src/formatter.js";
import { runCli } from "./src/cli.js";
import type { FixResult } from "./src/types.js";

const JAVA_ERROR_PATTERN =
  /(error:|Exception in thread|java\.lang\.\w+Exception|java\.lang\.\w+Error)/;

export default definePluginEntry({
  id: "javafix",
  name: "JavaFix",
  version: "1.0.0",
  description:
    "Diagnose and fix common Java compiler errors and runtime exceptions",

  init(api) {
    // ── CLI ────────────────────────────────────────────────────────────
    api.registerCli({
      commands: ["javafix"],
      handler(args) {
        let output = "";
        let errorOutput = "";
        const code = runCli({
          args,
          stdout: (text) => {
            output += text;
          },
          stderr: (text) => {
            errorOutput += text;
          },
        });
        if (errorOutput) {
          api.log(errorOutput);
        }
        if (output) {
          api.log(output);
        }
        return code;
      },
    });

    if (api.registrationMode === "cli-metadata") return;

    // ── Tools ──────────────────────────────────────────────────────────

    api.registerTool({
      name: "java_fix",
      description:
        "Paste Java compiler output or runtime exception stack trace to diagnose errors and get fix suggestions.",
      parameters: Type.Object({
        output: Type.String({
          description: "The raw javac compiler output or Java stack trace",
        }),
      }),
      async handler({ output }) {
        const parsed = parseCompilerOutput(output);
        if (parsed.length === 0) {
          return { result: "No recognizable Java errors found in the output." };
        }

        const results: FixResult[] = parsed.map((p) => {
          const matched = p.matchedError;
          return {
            parsed: p,
            error: matched,
            explanation: matched?.explanation ?? "Unknown error.",
            fixes: matched?.fixes ?? ["Examine the error message for details."],
            example: matched?.example,
            docUrl: matched?.docUrl,
            difficulty: matched?.difficulty,
          };
        });

        return { result: formatMultipleResults(results) };
      },
    });

    api.registerTool({
      name: "java_explain",
      description:
        "Look up a specific Java error by its code (e.g. E-cannot-find-symbol, RT-NullPointerException) or a short description.",
      parameters: Type.Object({
        query: Type.String({
          description: "Error code or description to look up",
        }),
      }),
      async handler({ query }) {
        const result = lookupError(query);
        if (!result) {
          return {
            result: `No matching Java error found for "${query}". Use java_errors to list available errors.`,
          };
        }
        return { result: formatFixResult(result) };
      },
    });

    api.registerTool({
      name: "java_errors",
      description:
        "List known Java errors, optionally filtered by category (type, null, syntax, access, generic, cast, import, thread, io, collection, misc).",
      parameters: Type.Object({
        category: Type.Optional(
          Type.String({ description: "Filter by error category" }),
        ),
      }),
      async handler({ category }) {
        if (category) {
          const cats = listCategories();
          if (!cats.includes(category as any)) {
            return {
              result: `Unknown category "${category}". Valid categories: ${cats.join(", ")}`,
            };
          }
          const errors = findByCategory(category as any);
          return { result: formatErrorList(errors, category as any) };
        }
        return { result: formatErrorList(JAVA_ERRORS) };
      },
    });

    // ── After-tool-call hook ───────────────────────────────────────────

    api.registerHook("after_tool_call", async (event) => {
      const output =
        typeof event.result === "string"
          ? event.result
          : JSON.stringify(event.result);

      if (!JAVA_ERROR_PATTERN.test(output)) return;

      const parsed = parseCompilerOutput(output);
      if (parsed.length === 0) return;

      const results: FixResult[] = parsed.map((p) => {
        const matched = p.matchedError;
        return {
          parsed: p,
          error: matched,
          explanation: matched?.explanation ?? "Unknown error.",
          fixes: matched?.fixes ?? ["Examine the error message for details."],
          example: matched?.example,
          docUrl: matched?.docUrl,
          difficulty: matched?.difficulty,
        };
      });

      api.log(
        `\n🔍 **JavaFix detected ${results.length} Java error(s):**\n\n${formatMultipleResults(results)}`,
      );
    });
  },
});

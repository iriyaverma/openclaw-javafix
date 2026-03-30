import { JAVA_ERRORS, findByCategory, listCategories, findByCode } from "./errors.js";
import { parseCompilerOutput, lookupError } from "./parser.js";
import { formatFixResult, formatErrorList, formatMultipleResults } from "./formatter.js";
import type { ErrorCategory, FixResult } from "./types.js";

export interface CliContext {
  args: string[];
  stdout: (text: string) => void;
  stderr: (text: string) => void;
}

export function runCli(ctx: CliContext): number {
  const [subcommand, ...rest] = ctx.args;

  switch (subcommand) {
    case "errors":
      return cmdErrors(ctx, rest);
    case "lookup":
      return cmdLookup(ctx, rest);
    case "categories":
      return cmdCategories(ctx);
    default:
      ctx.stderr(
        `Usage: javafix <errors|lookup|categories>\n\nSubcommands:\n  errors [category]   List known Java errors\n  lookup <query>      Look up a specific error by code or message\n  categories          List all error categories\n`,
      );
      return subcommand ? 1 : 0;
  }
}

function cmdErrors(ctx: CliContext, args: string[]): number {
  const category = args[0] as ErrorCategory | undefined;

  if (category) {
    const valid = listCategories();
    if (!valid.includes(category)) {
      ctx.stderr(
        `Unknown category "${category}". Valid: ${valid.join(", ")}`,
      );
      return 1;
    }
    const errors = findByCategory(category);
    ctx.stdout(formatErrorList(errors, category));
  } else {
    ctx.stdout(formatErrorList(JAVA_ERRORS));
  }
  return 0;
}

function cmdLookup(ctx: CliContext, args: string[]): number {
  const query = args.join(" ");
  if (!query) {
    ctx.stderr("Usage: javafix lookup <error-code-or-message>");
    return 1;
  }

  const result = lookupError(query);
  if (!result) {
    ctx.stderr(`No matching error found for: ${query}`);
    return 1;
  }

  ctx.stdout(formatFixResult(result));
  return 0;
}

function cmdCategories(ctx: CliContext): number {
  const cats = listCategories();
  const lines = ["## Error Categories", ""];
  for (const cat of cats) {
    const count = findByCategory(cat).length;
    lines.push(`- **${cat}** (${count} error${count === 1 ? "" : "s"})`);
  }
  lines.push("");
  ctx.stdout(lines.join("\n"));
  return 0;
}

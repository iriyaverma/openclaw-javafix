import { FixResult, JavaError, ErrorCategory } from "./types.js";

export function formatFixResult(result: FixResult): string {
  const lines: string[] = [];

  const title = result.error?.title ?? result.parsed.message;
  lines.push(`## ${title}`);
  lines.push("");

  if (result.error?.code) {
    lines.push(`**Code:** \`${result.error.code}\``);
  }
  if (result.difficulty) {
    lines.push(`**Difficulty:** ${result.difficulty}`);
  }
  if (result.parsed.file) {
    const loc = result.parsed.line
      ? `${result.parsed.file}:${result.parsed.line}`
      : result.parsed.file;
    lines.push(`**Location:** \`${loc}\``);
  }
  lines.push("");

  lines.push("### Explanation");
  lines.push("");
  lines.push(result.explanation);
  lines.push("");

  if (result.fixes.length > 0) {
    lines.push("### Suggested Fixes");
    lines.push("");
    for (const fix of result.fixes) {
      lines.push(`- ${fix}`);
    }
    lines.push("");
  }

  if (result.example) {
    lines.push("### Example");
    lines.push("");
    lines.push("**Bad:**");
    lines.push("```java");
    lines.push(result.example.bad);
    lines.push("```");
    lines.push("");
    lines.push("**Good:**");
    lines.push("```java");
    lines.push(result.example.good);
    lines.push("```");
    lines.push("");
  }

  if (result.docUrl) {
    lines.push(`**Documentation:** [${result.docUrl}](${result.docUrl})`);
    lines.push("");
  }

  return lines.join("\n");
}

export function formatErrorList(
  errors: JavaError[],
  category?: ErrorCategory,
): string {
  const lines: string[] = [];
  const heading = category
    ? `## Java Errors — ${category}`
    : "## Java Errors";
  lines.push(heading);
  lines.push("");
  lines.push("| Code | Title | Category | Difficulty |");
  lines.push("|------|-------|----------|------------|");
  for (const err of errors) {
    lines.push(
      `| \`${err.code}\` | ${err.title} | ${err.category} | ${err.difficulty} |`,
    );
  }
  lines.push("");
  return lines.join("\n");
}

export function formatMultipleResults(results: FixResult[]): string {
  if (results.length === 0) {
    return "_No matching Java errors found._\n";
  }

  const lines: string[] = [];
  lines.push(`# JavaFix Results (${results.length} error${results.length === 1 ? "" : "s"})`);
  lines.push("");

  for (let i = 0; i < results.length; i++) {
    if (i > 0) {
      lines.push("---");
      lines.push("");
    }
    lines.push(formatFixResult(results[i]));
  }

  return lines.join("\n");
}

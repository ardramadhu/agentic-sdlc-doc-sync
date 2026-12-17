import { test, expect } from "@playwright/test";
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { runDocsSync } from "../src/index";

function createIntegrationFixture(): string {
  const root = mkdtempSync(path.join(os.tmpdir(), "docs-sync-integration-"));
  const src = path.join(root, "src");

  mkdirSync(path.join(src, "__tests__"), { recursive: true });
  mkdirSync(path.join(src, "node_modules", "package"), { recursive: true });

  writeFileSync(
    path.join(src, "valid.ts"),
    [
      "/** Adds two values. */",
      "export function add(left: number, right: number): number {",
      "  return left + right;",
      "}",
      "/** A documented interface. */",
      "export interface Result {",
      "  value: number;",
      "}",
      "/** Public networking API. */",
      "export namespace Network {",
      "  export function fetchUser(id: number): string { return String(id); }",
      "  function internalHelper() {}",
      "  export namespace Models {",
      "    export interface User { id: number; }",
      "  }",
      "}",
    ].join("\n")
  );
  writeFileSync(
    path.join(src, "no-comments.ts"),
    "export function undocumented(value) { return value; }\nexport type UnknownType = unknown;\n"
  );
  writeFileSync(
    path.join(src, "broken.ts"),
    "export function broken( { return 1;\n"
  );
  writeFileSync(path.join(src, "alpha.test.ts"), "export function TestOnly() {}\n");
  writeFileSync(path.join(src, "alpha.spec.ts"), "export function SpecOnly() {}\n");
  writeFileSync(path.join(src, "types.d.ts"), "export type DeclarationOnly = string;\n");
  writeFileSync(
    path.join(src, "__tests__", "fixture.ts"),
    "export function TestsDirectoryOnly() {}\n"
  );
  writeFileSync(
    path.join(src, "node_modules", "package", "index.ts"),
    "export function NodeModulesOnly() {}\n"
  );

  return root;
}

test("full pipeline handles included, excluded, parse-error, and Not Found cases", () => {
  const root = createIntegrationFixture();

  try {
    expect(runDocsSync({}, root)).toBe(0);

    const outputPath = path.join(root, "docs", "api-docs.md");
    const firstOutput = readFileSync(outputPath, "utf8");

    expect(firstOutput).toContain("src/broken.ts");
    expect(firstOutput).toContain("## Parse Errors");
    expect(firstOutput).toContain("Function: add");
    expect(firstOutput).toContain("Function: undocumented");
    expect(firstOutput).toContain("### Module: Network");
    expect(firstOutput).toContain("### Function: Network.fetchUser");
    expect(firstOutput).toContain("### Module: Network.Models");
    expect(firstOutput).toContain("### Interface: Network.Models.User");
    expect(firstOutput).not.toContain("internalHelper");
    expect(firstOutput).toContain("Description: Not Found");
    expect(firstOutput).toContain("## Not Found\n");
    expect(firstOutput).not.toContain("## Not Found Summary");
    expect(firstOutput).not.toContain("alpha.test.ts");
    expect(firstOutput).not.toContain("alpha.spec.ts");
    expect(firstOutput).not.toContain("types.d.ts");
    expect(firstOutput).not.toContain("__tests__/fixture.ts");
    expect(firstOutput).not.toContain("node_modules");

    expect(runDocsSync({}, root)).toBe(0);
    const secondOutput = readFileSync(outputPath, "utf8");
    expect(secondOutput).toBe(firstOutput);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("full pipeline gives an error and non-zero exit for missing src", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "docs-sync-integration-missing-"));
  const originalError = console.error;
  const errors: string[] = [];
  console.error = (message?: unknown) => errors.push(String(message));

  try {
    expect(runDocsSync({}, root)).toBe(1);
    expect(errors.some((message) => message.includes("Source folder not found"))).toBe(true);
  } finally {
    console.error = originalError;
    rmSync(root, { recursive: true, force: true });
  }
});

test("full pipeline completes for 50 source files in under 10 seconds", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "docs-sync-integration-50-"));
  const src = path.join(root, "src");
  mkdirSync(src, { recursive: true });

  for (let index = 1; index <= 50; index++) {
    writeFileSync(
      path.join(src, `file${index}.ts`),
      `export function item${index}(value: number): number { return value; }\n`
    );
  }

  try {
    const startedAt = Date.now();
    expect(runDocsSync({}, root)).toBe(0);
    const elapsedMilliseconds = Date.now() - startedAt;

    expect(elapsedMilliseconds).toBeLessThan(10_000);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

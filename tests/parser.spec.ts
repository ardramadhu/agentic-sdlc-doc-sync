import { test, expect } from "@playwright/test";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseTypeScriptFile } from "../src/parser";

function createFixture(
  fileName: string,
  source: string
): { root: string; filePath: string } {
  const root = mkdtempSync(path.join(os.tmpdir(), "docs-sync-parser-"));
  const src = path.join(root, "src");
  mkdirSync(src, { recursive: true });
  const filePath = path.join(src, fileName);
  writeFileSync(filePath, source);
  return { root, filePath };
}

test("parses an exported JSDoc function and type declarations", () => {
  const fixture = createFixture(
    "valid.ts",
    [
      "/** Adds two numbers. */",
      "export function add(left: number, right: number): number {",
      "  return left + right;",
      "}",
      "/** A person. */",
      "export interface Person {",
      "  name: string;",
      "}",
      "export type Count = number;",
      "/** A service. */",
      "export class Service {}",
      "",
    ].join("\n")
  );

  try {
    const result = parseTypeScriptFile(fixture.filePath);
    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.exportedItems).toEqual([
        {
          kind: "class",
          name: "Service",
          description: "A service.",
          parameters: [],
          returnType: "Not Found",
        },
        {
          kind: "function",
          name: "add",
          description: "Adds two numbers.",
          parameters: [
            { name: "left", type: "number" },
            { name: "right", type: "number" },
          ],
          returnType: "number",
        },
        {
          kind: "interface",
          name: "Person",
          description: "A person.",
          parameters: [],
          returnType: "Not Found",
        },
        {
          kind: "type",
          name: "Count",
          description: "Not Found",
          parameters: [],
          returnType: "Not Found",
        },
      ]);
    }
  } finally {
    rmSync(fixture.root, { recursive: true, force: true });
  }
});

test("returns parse-error with no partial result for syntax errors", () => {
  const fixture = createFixture(
    "broken.ts",
    "export function broken( { return 1;\n"
  );

  try {
    const result = parseTypeScriptFile(fixture.filePath);
    expect(result.status).toBe("parse-error");
    if (result.status === "parse-error") {
      expect(result.filePath).toBe(path.resolve(fixture.filePath));
      expect(result.diagnostics.length).toBeGreaterThan(0);
      expect(result.diagnostics[0].line).toBeGreaterThanOrEqual(1);
      expect(result.diagnostics[0].message.length).toBeGreaterThan(0);
    }
  } finally {
    rmSync(fixture.root, { recursive: true, force: true });
  }
});

test("uses Not Found for missing JSDoc and missing function types", () => {
  const fixture = createFixture(
    "undocumented.ts",
    "export function undocumented(value) {}\n"
  );

  try {
    const result = parseTypeScriptFile(fixture.filePath);
    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.exportedItems).toEqual([
        {
          kind: "function",
          name: "undocumented",
          description: "Not Found",
          parameters: [{ name: "value", type: "Not Found" }],
          returnType: "Not Found",
        },
      ]);
    }
  } finally {
    rmSync(fixture.root, { recursive: true, force: true });
  }
});

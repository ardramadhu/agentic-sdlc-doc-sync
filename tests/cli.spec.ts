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

test("CLI documents valid and parse-error source files", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "docs-sync-cli-"));
  const src = path.join(root, "src");
  mkdirSync(src, { recursive: true });
  writeFileSync(
    path.join(src, "valid.ts"),
    "/** Adds values. */\nexport function add(value: number): number { return value; }\n"
  );
  writeFileSync(
    path.join(src, "broken.ts"),
    "export function broken( { return 1;\n"
  );

  const originalWarn = console.warn;
  const originalLog = console.log;
  const warnings: string[] = [];
  const logs: string[] = [];
  console.warn = (message?: unknown) => warnings.push(String(message));
  console.log = (message?: unknown) => logs.push(String(message));

  try {
    const exitCode = runDocsSync({}, root);
    expect(exitCode).toBe(0);
    expect(warnings.some((message) => message.includes("Parse Error"))).toBe(true);
    expect(logs.some((message) => message.startsWith("Summary:"))).toBe(true);
    expect(readFileSync(path.join(root, "docs", "api-docs.md"), "utf8"))
      .toContain("## Parse Errors");
  } finally {
    console.warn = originalWarn;
    console.log = originalLog;
    rmSync(root, { recursive: true, force: true });
  }
});

test("CLI accepts an optional source folder and output path", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "docs-sync-cli-"));
  const source = path.join(root, "custom-source");
  mkdirSync(source, { recursive: true });
  writeFileSync(path.join(source, "sample.ts"), "export interface Sample {}\n");

  try {
    const exitCode = runDocsSync(
      {
        sourceFolder: source,
        outputPath: "generated/api.md",
      },
      root
    );

    expect(exitCode).toBe(0);
    expect(readFileSync(path.join(root, "generated", "api.md"), "utf8"))
      .toContain("Interface: Sample");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("CLI returns a non-zero exit code when the source folder is missing", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "docs-sync-cli-"));

  try {
    const exitCode = runDocsSync({}, root);
    expect(exitCode).toBe(1);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

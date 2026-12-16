import { test, expect } from "@playwright/test";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { scanTypeScriptFiles } from "../src/scanner";

function createScannerFixture(): string {
  const root = mkdtempSync(path.join(os.tmpdir(), "docs-sync-scanner-"));
  const src = path.join(root, "src");

  mkdirSync(path.join(src, "nested"), { recursive: true });
  mkdirSync(path.join(src, "__tests__"), { recursive: true });
  mkdirSync(path.join(src, "node_modules", "package"), { recursive: true });

  writeFileSync(path.join(src, "alpha.ts"), "export const alpha = 1;\n");
  writeFileSync(path.join(src, "nested", "beta.ts"), "export const beta = 2;\n");
  writeFileSync(path.join(src, "nested", "ignored.js"), "ignored");
  writeFileSync(path.join(src, "alpha.test.ts"), "export const test = 1;\n");
  writeFileSync(path.join(src, "beta.spec.ts"), "export const spec = 1;\n");
  writeFileSync(path.join(src, "types.d.ts"), "export type Example = string;\n");
  writeFileSync(path.join(src, "__tests__", "fixture.ts"), "export const fixture = 1;\n");
  writeFileSync(path.join(src, "node_modules", "package", "index.ts"), "export const ignored = 1;\n");

  return root;
}

test("scanner returns eligible TypeScript files sorted alphabetically", () => {
  const root = createScannerFixture();

  try {
    const files = scanTypeScriptFiles(root);
    const relativeFiles = files.map((file) =>
      path.relative(path.join(root, "src"), file).replaceAll(path.sep, "/")
    );

    expect(relativeFiles).toEqual(["alpha.ts", "nested/beta.ts"]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("scanner orders mixed-case and non-ASCII paths ordinally", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "docs-sync-order-"));
  const src = path.join(root, "src");
  mkdirSync(src, { recursive: true });
  const fileNames = [
    "Éclair.ts",
    "alpha.ts",
    "Ångstrom.ts",
    "zeta.ts",
    "Zebra.ts",
  ];

  try {
    for (const fileName of fileNames) {
      writeFileSync(path.join(src, fileName), "export {};\n");
    }

    const getRelativeFiles = () =>
      scanTypeScriptFiles(root).map((file) =>
        path.relative(src, file).replaceAll(path.sep, "/")
      );
    const firstRun = getRelativeFiles();
    const secondRun = getRelativeFiles();

    expect(firstRun).toEqual([
      "Zebra.ts",
      "alpha.ts",
      "zeta.ts",
      "Ångstrom.ts",
      "Éclair.ts",
    ]);
    expect(secondRun).toEqual(firstRun);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("scanner throws a clear error when the source folder is missing", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "docs-sync-missing-"));

  try {
    expect(() => scanTypeScriptFiles(root)).toThrow(
      `Source folder not found: ${path.join(root, "src")}`
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

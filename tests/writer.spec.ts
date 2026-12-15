import { test, expect } from "@playwright/test";
import {
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { writeReport } from "../src/writer";

test("writer creates the folder and writes the default report path", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "docs-sync-writer-"));

  try {
    const result = writeReport("# API Documentation\n", root);
    const outputPath = path.join(root, "docs", "api-docs.md");

    expect(result).toEqual({ status: "ok", outputPath });
    expect(readFileSync(outputPath, "utf8")).toBe("# API Documentation\n");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("writer supports a custom output path", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "docs-sync-writer-"));

  try {
    const result = writeReport(
      "Custom report",
      root,
      "generated/report.md"
    );

    expect(result.status).toBe("ok");
    expect(readFileSync(path.join(root, "generated", "report.md"), "utf8"))
      .toBe("Custom report");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("writer returns a clear error when the file cannot be written", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "docs-sync-writer-"));

  try {
    const blockedPath = path.join(root, "blocked");
    writeFileSync(blockedPath, "This is a file, not a directory");

    const result = writeReport("# Report\n", root, "blocked/report.md");

    expect(result.status).toBe("error");
    if (result.status === "error") {
      expect(result.message).toContain("Unable to write report");
      expect(result.message).toContain(path.join(blockedPath, "report.md"));
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

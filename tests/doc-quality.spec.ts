import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { runDocsSync } from "../src/index";
import { scanTypeScriptFiles } from "../src/scanner";
import { parseTypeScriptFile, type ExportedItem } from "../src/parser";

test("generated document is complete and accurate for real src", () => {
  const projectRoot = path.resolve(".");
  expect(runDocsSync({}, projectRoot)).toBe(0);

  const outputPath = path.join(projectRoot, "docs", "api-docs.md");
  const markdown = readFileSync(outputPath, "utf8");
  const parserResults = scanTypeScriptFiles(projectRoot).map((file) =>
    parseTypeScriptFile(file)
  );
  const sourceItems = parserResults
    .filter((result) => result.status === "ok")
    .flatMap((result) =>
      result.status === "ok" ? result.exportedItems : []
    );

  for (const item of sourceItems as ExportedItem[]) {
    expect(markdown).toContain(`${itemKindLabel(item.kind)}: ${item.name}`);
    expect(markdown).toContain(`- Description: ${item.description}`);
    if (item.kind === "module") {
      continue;
    }
    expect(markdown).toContain(`- Return type: ${item.returnType}`);
    for (const parameter of item.parameters) {
      expect(markdown).toContain(`${parameter.name}: ${parameter.type}`);
    }
  }

  expect(markdown).toContain("# API Documentation");
  expect(markdown).toContain("## Parse Errors");
  expect(markdown).toContain("## Not Found\n");
  expect(markdown).not.toContain("## Not Found Summary");
  expect(markdown).not.toMatch(/[A-Z]:\\/);
  expect(markdown).not.toContain("\\");
  expect(markdown).not.toMatch(/\b\d{4}-\d{2}-\d{2}T/);
});

test("unknown values use Not Found and output contains no guessed item markers", () => {
  const projectRoot = path.resolve(".");
  const outputPath = path.join(projectRoot, "docs", "api-docs.md");
  const markdown = readFileSync(outputPath, "utf8");

  expect(markdown).not.toMatch(/- Description:\s*(?:\n|$)/);
  expect(markdown).not.toMatch(/- Return type:\s*(?:\n|$)/);
  expect(markdown).toContain("Not Found");
});

function itemKindLabel(kind: ExportedItem["kind"]): string {
  switch (kind) {
    case "module":
      return "Module";
    case "function":
      return "Function";
    case "class":
      return "Class";
    case "interface":
      return "Interface";
    case "type":
      return "Type";
  }
}

import { test, expect } from "@playwright/test";
import path from "node:path";
import { generateMarkdown } from "../src/generator";
import type { ParserResult } from "../src/parser";

test("generator creates deterministic Markdown sections", () => {
  const projectRoot = path.resolve("C:/fixture/project");
  const results: ParserResult[] = [
    {
      status: "ok",
      filePath: path.join(projectRoot, "src", "b.ts"),
      exportedItems: [
        {
          kind: "type",
          name: "Count",
          description: "Not Found",
          parameters: [],
          returnType: "Not Found",
        },
        {
          kind: "function",
          name: "add",
          description: "Adds values.",
          parameters: [{ name: "value", type: "number" }],
          returnType: "number",
        },
      ],
    },
    {
      status: "parse-error",
      filePath: path.join(projectRoot, "src", "a.ts"),
      diagnostics: [{ line: 3, message: "Unexpected token" }],
    },
  ];

  const first = generateMarkdown(results, projectRoot);
  const second = generateMarkdown(results, projectRoot);

  expect(first).toBe(second);
  expect(first).toContain("# API Documentation");
  expect(first).toContain("## src/b.ts");
  expect(first).toContain("## Parse Errors");
  expect(first).toContain("Line 3: Unexpected token");
  expect(first).toContain("## Not Found Summary");
  expect(first).toContain("src/b.ts - Type Count description");
  expect(first).toContain("src/b.ts - Type Count return type");
  expect(first).not.toContain(projectRoot);
});

test("generator includes a successful file with no exported items", () => {
  const projectRoot = path.resolve("C:/fixture/project");
  const markdown = generateMarkdown(
    [
      {
        status: "ok",
        filePath: path.join(projectRoot, "src", "empty.ts"),
        exportedItems: [],
      },
    ],
    projectRoot
  );

  expect(markdown).toContain("## src/empty.ts");
  expect(markdown).toContain("Not Found");
});

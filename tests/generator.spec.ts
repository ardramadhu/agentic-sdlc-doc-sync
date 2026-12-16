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

test("generator orders paths, names, and summaries ordinally", () => {
  const projectRoot = path.resolve("C:/fixture/project");
  const results: ParserResult[] = [
    {
      status: "ok",
      filePath: path.join(projectRoot, "src", "éclair.ts"),
      exportedItems: [
        {
          kind: "type",
          name: "Count",
          description: "Documented",
          parameters: [],
          returnType: "void",
        },
        {
          kind: "interface",
          name: "Contract",
          description: "Documented",
          parameters: [],
          returnType: "void",
        },
        {
          kind: "class",
          name: "Widget",
          description: "Documented",
          parameters: [],
          returnType: "void",
        },
        {
          kind: "function",
          name: "Éclair",
          description: "Documented",
          parameters: [],
          returnType: "void",
        },
        {
          kind: "function",
          name: "Ångstrom",
          description: "Documented",
          parameters: [],
          returnType: "Not Found",
        },
        {
          kind: "function",
          name: "zeta",
          description: "Documented",
          parameters: [],
          returnType: "void",
        },
        {
          kind: "function",
          name: "alpha",
          description: "Documented",
          parameters: [],
          returnType: "Not Found",
        },
        {
          kind: "function",
          name: "Alpha",
          description: "Documented",
          parameters: [],
          returnType: "Not Found",
        },
      ],
    },
    {
      status: "parse-error",
      filePath: path.join(projectRoot, "src", "Ångstrom.ts"),
      diagnostics: [{ line: 1, message: "Invalid syntax" }],
    },
    {
      status: "ok",
      filePath: path.join(projectRoot, "src", "alpha.ts"),
      exportedItems: [],
    },
    {
      status: "parse-error",
      filePath: path.join(projectRoot, "src", "Zebra.ts"),
      diagnostics: [{ line: 1, message: "Invalid syntax" }],
    },
    {
      status: "ok",
      filePath: path.join(projectRoot, "src", "Alpha.ts"),
      exportedItems: [],
    },
  ];

  const first = generateMarkdown(results, projectRoot);
  const second = generateMarkdown([...results].reverse(), projectRoot);
  const itemHeadings = [
    "### Function: Alpha",
    "### Function: alpha",
    "### Function: zeta",
    "### Function: Ångstrom",
    "### Function: Éclair",
    "### Class: Widget",
    "### Interface: Contract",
    "### Type: Count",
  ];
  const headingPositions = itemHeadings.map((heading) => first.indexOf(heading));

  expect(second).toBe(first);
  expect(first.indexOf("## src/Alpha.ts")).toBeLessThan(
    first.indexOf("## src/alpha.ts")
  );
  expect(first.indexOf("## src/alpha.ts")).toBeLessThan(
    first.indexOf("## src/éclair.ts")
  );
  for (let index = 1; index < headingPositions.length; index += 1) {
    expect(headingPositions[index - 1]).toBeLessThan(headingPositions[index]);
  }

  const parseErrors = first.slice(first.indexOf("## Parse Errors"));
  expect(parseErrors.indexOf("### src/Zebra.ts")).toBeLessThan(
    parseErrors.indexOf("### src/Ångstrom.ts")
  );

  const notFoundSummary = first.slice(first.indexOf("## Not Found Summary"));
  expect(
    notFoundSummary
      .split("\n")
      .filter((line) => line.startsWith("- "))
  ).toEqual([
    "- src/éclair.ts - Function Alpha return type",
    "- src/éclair.ts - Function alpha return type",
    "- src/éclair.ts - Function Ångstrom return type",
  ]);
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

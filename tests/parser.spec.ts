
import { test, expect } from "@playwright/test";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseTypeScriptFile } from "../src/parser";
import { compareOrdinal } from "../src/sort";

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

// Test 1: Exported functions, classes, interfaces and types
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
          kind: "class",
          name: "Service",
          description: "A service.",
          parameters: [],
          returnType: "Not Found",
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

test("parses exported namespaces and omits unexported namespace members", () => {
  const fixture = createFixture(
    "namespaces.ts",
    [
      "/** Public API. */",
      "export namespace Api {",
      "  /** Requests a resource. */",
      "  export function request(id: number): string { return String(id); }",
      "  export class Client {}",
      "  export interface Config {}",
      "  export type Id = string;",
      "  function privateFunction() {}",
      "  class PrivateClass {}",
      "  namespace Private { export function hidden() {} }",
      "}",
      "namespace Local { export function hidden() {} }",
      "export module Legacy { export type Token = string; }",
    ].join("\n")
  );

  try {
    const result = parseTypeScriptFile(fixture.filePath);
    expect(result.status).toBe("ok");

    if (result.status === "ok") {
      expect(result.exportedItems).toEqual([
        {
          kind: "module",
          name: "Api",
          description: "Public API.",
        },
        {
          kind: "module",
          name: "Legacy",
          description: "Not Found",
        },
        {
          kind: "function",
          name: "Api.request",
          description: "Requests a resource.",
          parameters: [{ name: "id", type: "number" }],
          returnType: "string",
        },
        {
          kind: "class",
          name: "Api.Client",
          description: "Not Found",
          parameters: [],
          returnType: "Not Found",
        },
        {
          kind: "interface",
          name: "Api.Config",
          description: "Not Found",
          parameters: [],
          returnType: "Not Found",
        },
        {
          kind: "type",
          name: "Api.Id",
          description: "Not Found",
          parameters: [],
          returnType: "Not Found",
        },
        {
          kind: "type",
          name: "Legacy.Token",
          description: "Not Found",
          parameters: [],
          returnType: "Not Found",
        },
      ]);
      expect(
        result.exportedItems.map((item) => item.name).join(" ")
      ).not.toContain("privateFunction");
      expect(
        result.exportedItems.map((item) => item.name).join(" ")
      ).not.toContain("PrivateClass");
      expect(
        result.exportedItems.map((item) => item.name).join(" ")
      ).not.toContain("hidden");
    }
  } finally {
    rmSync(fixture.root, { recursive: true, force: true });
  }
});

test("parses nested and dotted namespaces with qualified names", () => {
  const fixture = createFixture(
    "nested-namespaces.ts",
    [
      "export namespace Outer {",
      "  export namespace Inner {",
      "    export class Nested {}",
      "  }",
      "}",
      "export namespace Dotted.Path.Deep {",
      "  export function execute(): void {}",
      "}",
    ].join("\n")
  );

  try {
    const result = parseTypeScriptFile(fixture.filePath);
    expect(result.status).toBe("ok");

    if (result.status === "ok") {
      expect(result.exportedItems).toEqual([
        {
          kind: "module",
          name: "Dotted",
          description: "Not Found",
        },
        {
          kind: "module",
          name: "Dotted.Path",
          description: "Not Found",
        },
        {
          kind: "module",
          name: "Dotted.Path.Deep",
          description: "Not Found",
        },
        {
          kind: "module",
          name: "Outer",
          description: "Not Found",
        },
        {
          kind: "module",
          name: "Outer.Inner",
          description: "Not Found",
        },
        {
          kind: "function",
          name: "Dotted.Path.Deep.execute",
          description: "Not Found",
          parameters: [],
          returnType: "void",
        },
        {
          kind: "class",
          name: "Outer.Inner.Nested",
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

test("sorts exported names using case-sensitive ordinal order", () => {
  const fixture = createFixture(
    "mixed-case.ts",
    [
      "export function zeta() {}",
      "export function Alpha() {}",
      "export function alpha() {}",
      "export function Ångstrom() {}",
      "export function Éclair() {}",
    ].join("\n")
  );

  try {
    const result = parseTypeScriptFile(fixture.filePath);
    expect(result.status).toBe("ok");

    if (result.status === "ok") {
      expect(result.exportedItems.map((item) => item.name)).toEqual([
        "Alpha",
        "alpha",
        "zeta",
        "Ångstrom",
        "Éclair",
      ]);
    }
  } finally {
    rmSync(fixture.root, { recursive: true, force: true });
  }
});

// Test 2: Syntax errors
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

test("sorts syntax diagnostics by line and ordinal message", () => {
  const fixture = createFixture(
    "diagnostics.ts",
    [
      "export const = ; export function bad(a: , b: ): void {}",
      "export const = ;",
    ].join("\n")
  );

  try {
    const result = parseTypeScriptFile(fixture.filePath);
    expect(result.status).toBe("parse-error");

    if (result.status === "parse-error") {
      expect(result.diagnostics.map((diagnostic) => diagnostic.line)).toEqual([
        1, 1, 1, 2,
      ]);

      const firstLineMessages = result.diagnostics
        .filter((diagnostic) => diagnostic.line === 1)
        .map((diagnostic) => diagnostic.message);
      expect(firstLineMessages).toEqual(
        [
          "Variable declaration expected.",
          "Type expected.",
          "Type expected.",
        ].sort(compareOrdinal)
      );
    }
  } finally {
    rmSync(fixture.root, { recursive: true, force: true });
  }
});

// Test 3: Missing JSDoc and missing type annotations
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

// Test 4: Preserve complex source type annotations
test("preserves complex source type annotations", () => {
  const fixture = createFixture(
    "complex.ts",
    [
      "export function createUser(",
      "  user: { firstName: string; age: number },",
      "  ids: Array<string | number>",
      "): Promise<{ id: number; name: string }> {",
      "  return Promise.resolve({ id: 1, name: 'John' });",
      "}",
    ].join("\n")
  );

  try {
    const result = parseTypeScriptFile(fixture.filePath);

    expect(result.status).toBe("ok");

    if (result.status === "ok") {
      const createUser = result.exportedItems.find(
        (item) => item.name === "createUser"
      );

      expect(createUser).toBeDefined();

      if (createUser?.kind === "function") {
        expect(createUser.parameters).toEqual([
          {
            name: "user",
            type: "{ firstName: string; age: number }",
          },
          {
            name: "ids",
            type: "Array<string | number>",
          },
        ]);

        expect(createUser.returnType).toBe(
          "Promise<{ id: number; name: string }>"
        );
      }
    }
  } finally {
    rmSync(fixture.root, { recursive: true, force: true });
  }
});

test("preserves whitespace inside string and template literal types", () => {
  const fixture = createFixture(
    "literal-whitespace.ts",
    [
      "export function preserveLiterals(",
      '  phrase: "a   b" |',
      '    "c    d",',
      "  pattern: `prefix   ${string}   suffix`,",
      "  staticPattern: `fixed   phrase`",
      '): "return   value" |',
      "  `result    ${number}    end` {",
      '  return "return   value";',
      "}",
    ].join("\n")
  );

  try {
    const result = parseTypeScriptFile(fixture.filePath);
    expect(result.status).toBe("ok");

    if (result.status === "ok") {
      const preserveLiterals = result.exportedItems.find(
        (item) => item.name === "preserveLiterals"
      );

      expect(preserveLiterals).toBeDefined();

      if (preserveLiterals?.kind === "function") {
        expect(preserveLiterals.parameters).toEqual([
          {
            name: "phrase",
            type: '"a   b" | "c    d"',
          },
          {
            name: "pattern",
            type: "`prefix   ${string}   suffix`",
          },
          {
            name: "staticPattern",
            type: "`fixed   phrase`",
          },
        ]);
        expect(preserveLiterals.returnType).toBe(
          '"return   value" | `result    ${number}    end`'
        );
      }
    }
  } finally {
    rmSync(fixture.root, { recursive: true, force: true });
  }
});

test("parses a named default function and preserves kind precedence", () => {
  const fixture = createFixture(
    "named-default-function.ts",
    [
      "export default function calculateTotal(amount: number): number {",
      "  return amount;",
      "}",
      "export class UserService {}",
      "export interface User {}",
      "export type UserId = number;",
    ].join("\n")
  );

  try {
    const result = parseTypeScriptFile(fixture.filePath);
    expect(result.status).toBe("ok");

    if (result.status === "ok") {
      expect(result.exportedItems).toEqual([
        {
          kind: "function",
          name: "calculateTotal",
          description: "Not Found",
          parameters: [{ name: "amount", type: "number" }],
          returnType: "number",
        },
        {
          kind: "class",
          name: "UserService",
          description: "Not Found",
          parameters: [],
          returnType: "Not Found",
        },
        {
          kind: "interface",
          name: "User",
          description: "Not Found",
          parameters: [],
          returnType: "Not Found",
        },
        {
          kind: "type",
          name: "UserId",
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

test("parses an unnamed default function as default", () => {
  const fixture = createFixture(
    "unnamed-default-function.ts",
    [
      "export default function (amount: number): number {",
      "  return amount;",
      "}",
    ].join("\n")
  );

  try {
    const result = parseTypeScriptFile(fixture.filePath);
    expect(result.status).toBe("ok");

    if (result.status === "ok") {
      expect(result.exportedItems).toEqual([
        {
          kind: "function",
          name: "default",
          description: "Not Found",
          parameters: [{ name: "amount", type: "number" }],
          returnType: "number",
        },
      ]);
    }
  } finally {
    rmSync(fixture.root, { recursive: true, force: true });
  }
});

test("parses a named default class using its declared name", () => {
  const fixture = createFixture(
    "named-default-class.ts",
    "export default class UserService {}"
  );

  try {
    const result = parseTypeScriptFile(fixture.filePath);
    expect(result.status).toBe("ok");

    if (result.status === "ok") {
      expect(result.exportedItems).toEqual([
        {
          kind: "class",
          name: "UserService",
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

test("parses an unnamed default class as default", () => {
  const fixture = createFixture(
    "unnamed-default-class.ts",
    "export default class {}"
  );

  try {
    const result = parseTypeScriptFile(fixture.filePath);
    expect(result.status).toBe("ok");

    if (result.status === "ok") {
      expect(result.exportedItems).toEqual([
        {
          kind: "class",
          name: "default",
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

test("excludes default export expressions, values, and re-exports", () => {
  const fixture = createFixture(
    "excluded-exports.ts",
    [
      "const value = 10;",
      "export default value;",
      "export default () => 10;",
      "export { value };",
      "export { value as default };",
      'export * from "./other";',
    ].join("\n")
  );

  try {
    const result = parseTypeScriptFile(fixture.filePath);
    expect(result.status).toBe("ok");

    if (result.status === "ok") {
      expect(result.exportedItems).toEqual([]);
    }
  } finally {
    rmSync(fixture.root, { recursive: true, force: true });
  }
});

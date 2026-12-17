# Low-Level Design

## 1. Module Boundaries

| Module | Responsibility |
|---|---|
| `src/index.ts` | CLI argument handling and pipeline orchestration. |
| `src/scanner.ts` | Source directory validation, recursive discovery, exclusion, path ordering. |
| `src/parser.ts` | TypeScript syntactic parsing, diagnostics, declaration filtering, metadata extraction, item ordering. |
| `src/sort.ts` | Shared case-sensitive ordinal string comparator. |
| `src/generator.ts` | Markdown rendering and deterministic output ordering. |
| `src/writer.ts` | Local report write and write-result handling. |
| `src/logger.ts` | Console info, warning, and error output. |

## 2. Input and Output Contracts

### Scanner

`scanTypeScriptFiles(projectRoot = process.cwd(), sourceFolder?)` returns an array of absolute eligible `.ts` file paths sorted with `compareOrdinal`. If no source folder is provided, it selects `<projectRoot>/src`; when the project root itself is named `src`, it uses that directory. It excludes `*.test.ts`, `*.spec.ts`, `*.d.ts`, `node_modules`, and `__tests__` directories. Missing or unreadable directories throw an error for the CLI to report.

### Parser

`parseTypeScriptFile(filePath)` returns `ParserResult`:

- `{ status: "ok", filePath, exportedItems }`
- `{ status: "parse-error", filePath, diagnostics }`, where each diagnostic has a one-based `line` and a `message`.

Function, class, interface, and type items include a `kind`, qualified `name`, `description`, `parameters`, and `returnType`. Module items contain a `kind`, qualified `name`, and `description`; they do not have synthetic parameter or return fields.

### Generator

`generateMarkdown(parserResults, projectRoot = process.cwd())` returns Markdown text. It does not mutate the provided parser-results array. The document contains API file sections, a Parse Errors section, and a summary section headed `## Not Found`.

### Writer

`writeReport(markdown, projectRoot = process.cwd(), outputPath = "docs/api-docs.md")` returns either `{ status: "ok", outputPath }` or `{ status: "error", outputPath, message }`.

### CLI

`runDocsSync(options = {}, projectRoot = process.cwd())` returns an integer exit status. The executable entry reads optional source-folder and output-path arguments from `process.argv`.

## 3. Scanner Design

1. Resolve the requested source directory.
2. Verify it exists and is a directory.
3. Recursively enumerate directory entries.
4. Skip `node_modules` and `__tests__`; skip filenames ending in `.test.ts`, `.spec.ts`, or `.d.ts`.
5. Sort the collected paths through the shared `compareOrdinal` comparator.

Filesystem errors are surfaced as scanner errors. The CLI catches scanner errors, logs the message, and returns `1`.

## 4. Parser Design

1. Resolve the input file path and create a TypeScript `Program` with the configured target and module options.
2. Return a parse-error result if a source file cannot be obtained.
3. Query syntactic diagnostics. If present, map them to one-based line numbers and flattened messages, then sort by numeric line and ordinal message.
4. For syntactically valid files, inspect top-level declarations. Include exported identifier-based namespace/module declarations and recursively inspect their bodies. A nested namespace inside a `ModuleBlock` requires its own `export` modifier; a nested node in a dotted declaration chain inherits the outer declaration's export.
5. Emit each module under its qualified name. Include functions, classes, interfaces, and type aliases inside it only when explicitly exported, using qualified names such as `Api.Models.User`. Skip ambient string-literal module declarations.
6. Named default functions/classes retain their declared names. An unnamed function/class is included only with a `default` modifier and then receives the name `default`; inside a namespace the name is qualified. Other unnamed declarations are skipped.
7. For function parameters and return types, preserve explicit TypeScript annotation text from the source. Normalize whitespace between tokens while preserving meaningful whitespace inside string and template-literal tokens. An absent annotation is represented as `Not Found`.
8. Read descriptions through the existing JSDoc extraction. Missing descriptions remain `Not Found`.
9. Sort exported items with modules first, followed by Function, Class, Interface, and Type; compare qualified names with `compareOrdinal` when kinds match.

Export assignments and export declarations are outside the accepted declaration filter. Consequently default expressions/values, arrow-function export expressions, ambient string-literal modules, and re-exports are not emitted. The parser does not perform semantic type checking as a substitute for source annotation text.

## 5. Generator Design

1. Copy and sort parser results by normalized relative path using `compareOrdinal`.
2. Emit successful file sections in sorted order. Sort module items first, followed by the existing Function, Class, Interface, Type precedence and ordinal qualified-name ordering.
3. For parse-error results, collect relative paths and diagnostic lines for the Parse Errors section.
4. Render module headings without parameter or return fields. Collect missing descriptions, parameter types, and return types into the `## Not Found` section; deduplicate and sort summary strings using `compareOrdinal`.
5. Preserve the existing Markdown headings, field order, and trailing newline.

## 6. Writer and CLI Orchestration

The CLI resolves default paths, scans files, parses each file, logs each parse diagnostic as a warning, generates Markdown, and calls the writer. It then logs counts and returns `0`. A scanner or write failure is logged and returns `1`.

The writer resolves the output path against the project root when relative, creates its parent directory, writes a sibling temporary file, and renames it to the target. It returns a `WriteResult` instead of treating a failed write as success.

## 7. Error Handling

| Condition | Handling |
|---|---|
| Source directory missing or not a directory | Scanner throws a descriptive error; CLI logs it and returns `1`. |
| Source directory cannot be read | Scanner throws an `Unable to read source folder` error; CLI logs it and returns `1`. |
| Source file has syntax diagnostics | Parser returns `parse-error`; CLI logs warnings; generator lists the file in Parse Errors and continues other files. |
| No explicit annotation or description | Represent the unavailable value as `Not Found`. |
| Report write fails | Writer returns an error result; CLI logs it and returns `1`. |

## 8. Deterministic Ordering

- Scanner source paths: `compareOrdinal`.
- Parser diagnostics: ascending numeric line; `compareOrdinal` for messages on the same line.
- Parser exported items: modules first, then Function, Class, Interface, Type; use `compareOrdinal` for names.
- Generator relative file paths and same-kind names: `compareOrdinal`.
- Generator Not Found entries under `## Not Found`: `compareOrdinal`.
- Module entries are ordered before declarations. Nested and dotted namespace/module members use their qualified names for ordinal sorting. Only explicitly exported members are included.
# Architecture

## 1. Overview

The solution is a manual, local Node.js command that scans TypeScript source files under `/src`, extracts exported API declarations, and writes deterministic Markdown documentation to `docs/api-docs.md`. It does not use CI, external services, or runtime dependencies outside the local project.

## 2. Technology Choices

- **TypeScript:** Provides type-safe implementation and matches the source-code language.
- **Node.js:** Executes the local command and file-system operations used by `npm run docs:sync`.
- **TypeScript Compiler API:** Selected for parsing `.ts` files and using parse diagnostics, exported declarations, parameters, return types, classes, interfaces, and types without guessing.
- **npm:** Provides the `docs:sync` script entry point for manual execution.
- **Playwright Test:** Runs modular unit, integration, and end-to-end checks for the documentation sync behavior.
- **Markdown:** Provides the generated `docs/api-docs.md` format.
- **Mermaid:** Documents the component and data-flow diagrams in Markdown.

## 3. Component Diagram

```mermaid
flowchart LR
    CLI["CLI orchestrator<br/>src/index.ts"] --> Scanner["Source scanner<br/>src/scanner.ts"]
    Scanner -->|Sorted source paths| CLI
    CLI -->|Each eligible source path| Parser["TypeScript parser and export extraction<br/>src/parser.ts"]
    Parser -->|ParserResult| CLI
    CLI -->|Parser results and project root| Generator["Markdown generator<br/>src/generator.ts"]
    Generator -->|Markdown text| CLI
    CLI -->|Markdown and output path| Writer["Report writer<br/>src/writer.ts"]
    Writer -->|WriteResult| CLI
    Scanner -->|Filesystem error| CLI
    CLI -->|Parse diagnostics, summaries, and failures| Logger["Logger<br/>src/logger.ts"]
```

## 4. Components and Responsibilities

| Component | Responsibility | Inputs | Outputs |
|---|---|---|---|
| CLI orchestrator (`src/index.ts`) | Resolves source and output paths, coordinates the pipeline, logs outcomes, and returns an exit code. | CLI arguments and project root | Exit code and log messages |
| Source scanner (`src/scanner.ts`) | Validates and recursively scans the source directory; excludes `*.test.ts`, `*.spec.ts`, `*.d.ts`, files in `__tests__` directories, and `node_modules`; sorts paths ordinally. | Project root and optional source folder | Sorted eligible file paths or a filesystem error |
| TypeScript parser (`src/parser.ts`) | Uses the TypeScript Compiler API for syntactic diagnostics and extracts supported exported declarations, including nested and dotted namespaces/modules and their explicitly exported members. Preserves explicit source annotations, normalizes whitespace between tokens while preserving meaningful whitespace inside string and template-literal tokens, uses "Not Found" when annotations are absent, supports named and unnamed default functions/classes, and sorts results by kind and name. | Eligible file path | `ParserResult` with exported items or parse diagnostics |
| Markdown generator (`src/generator.ts`) | Sorts file paths and items deterministically, renders report sections, and sorts the unique "Not Found" summary under the `## Not Found` heading. | Parser results and project root | Markdown text |
| Report writer (`src/writer.ts`) | Creates the output directory and replaces the report using a temporary file and rename. | Markdown, project root, optional output path | `WriteResult` |
| Logger (`src/logger.ts`) | Writes operational information, warnings, and errors to the console. | Message string | Console output |

## 5. Data Flow

1. The developer runs `npm run docs:sync`, optionally supplying a source folder and output path.
2. The CLI resolves paths and calls the Source Scanner.
3. The scanner validates the source directory, recursively enumerates eligible `.ts` files, applies the agreed exclusions, and sorts paths with the shared ordinal comparator. A filesystem error is logged and produces exit code `1`.
4. The CLI parses each file. The parser creates a TypeScript `Program` and checks syntactic diagnostics.
5. A file with syntax diagnostics becomes a `parse-error` result; its diagnostics are ordered by line and then ordinal message text.
6. For syntactically valid files, the parser extracts exported functions, classes, interfaces, type aliases, and identifier-based namespace/module declarations. Namespace/module members are included only when explicitly exported, and nested or dotted names are qualified (for example, `Api.Models.User`). Named default functions/classes retain their names; unnamed default functions/classes use `"default"`. Default export expressions, values, ambient string-literal modules, and re-exports are not emitted as exported items.
7. Explicit parameter and return annotations are preserved from TypeScript source text. Whitespace between tokens is normalized while meaningful whitespace inside string and template-literal tokens is preserved. Missing annotations and unavailable metadata are represented as "Not Found".
8. The CLI passes parser results to the generator, which sorts relative file paths, module items first, then declaration items in the existing Function, Class, Interface, Type precedence, with ordinal name ordering. The unique "Not Found" summary is rendered under `## Not Found`.
9. The Report Writer writes the Markdown to `docs/api-docs.md` by default, or to the optional output path.

### Sequence Diagram

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant CLI as npm docs:sync CLI
    participant Scanner as Source Scanner
    participant Parser as TypeScript Parser
    participant Generator as Markdown Generator
    participant Writer as Documentation Writer
    participant Logger as Logger

    Dev->>CLI: Run docs:sync
    CLI->>Scanner: Scan resolved source folder
    alt Source folder unavailable
        Scanner-->>CLI: Filesystem error
        CLI->>Logger: Log error
        CLI-->>Dev: Non-zero exit
    else Source folder exists
        Scanner-->>CLI: Sorted .ts file paths
        loop Each eligible file
            CLI->>Parser: Parse file
            Parser-->>CLI: ParserResult
            opt Parse error
                CLI->>Logger: Log diagnostics
            end
        end
        CLI->>Generator: Generate Markdown
        Generator-->>CLI: Markdown text
        CLI->>Writer: Write report
        Writer-->>CLI: WriteResult
        CLI-->>Dev: Success status
    end
```

## 6. Error Handling Approach

- **Parse errors:** The parser returns a `parse-error` result with diagnostics. The CLI logs them and continues with other files; the generator places the file under "Parse Errors".
- **Missing source folder:** The scanner throws a clear filesystem error. The CLI logs it and returns a non-zero exit code.
- **Unknown information:** The parser and generator use "Not Found" for missing annotations or unavailable metadata without guessing.
- **Secrets and diagnostics:** There is no secret-reading subsystem or diagnostic redaction. The CLI logs TypeScript syntax diagnostics derived from source text, but does not dump complete source files.
- **Write errors:** The Documentation Writer reports a clear failure and propagates a non-zero CLI status. Existing `docs/api-docs.md` is replaced only after rendering and atomic write preparation succeed.
- **Logging:** The CLI logs operational status, errors, and compiler diagnostics. Diagnostic text is source-derived and is not redacted.

## 7. Requirements Traceability

| Requirement | Component(s) | Satisfaction |
|---|---|---|
| FR-1 | Source Scanner | Finds only eligible `.ts` files under `/src` and excludes `*.test.ts`, `*.spec.ts`, `*.d.ts`, `__tests__` directories, and `node_modules`. |
| FR-2 | TypeScript Parser, Markdown Generator | Extracts exported functions, classes, interfaces, types, and identifier-based namespace/module declarations. Nested/dotted module names and explicitly exported members are documented with qualified names; unexported members and ambient string-literal modules are excluded. |
| FR-3 | Markdown Generator, Report Writer | Renders and writes `docs/api-docs.md`. |
| FR-4 | Markdown Generator | Adds a summary section with the exact level-two heading `## Not Found`. |
| FR-5 | npm docs:sync CLI | Provides manual execution through `npm run docs:sync`. |
| FR-6 | TypeScript Parser, Markdown Generator | Skips unparseable files for normal extraction and lists them as "Parse Error". |
| FR-7 | TypeScript Parser, Markdown Generator | Uses "Not Found" for unavailable or unknown information. |
| FR-8 | Source Scanner, npm docs:sync CLI | Detects an unavailable source folder, prints a clear message, and exits non-zero. |
| NFR-1 | Source Scanner, TypeScript Parser, Playwright Test | Processes up to 50 files locally; the test suite measures and verifies completion under 10 seconds. |
| NFR-2 | All components | Uses local Node.js and file-system operations only. |
| NFR-3 | CLI, all logging components | Logs operational status and diagnostics without dumping complete source files. Diagnostic messages are source-derived and are not redacted. |
| NFR-4 | Source Scanner, TypeScript Parser, Markdown Generator, Report Writer, CLI | Separates scanning, parsing/extraction, rendering, writing, and orchestration into focused modules. |
| NFR-5 | Playwright Test and test suite | Covers modular, integration, end-to-end, deterministic output, and 50-file performance behavior. |
| NFR-6 | Source Scanner, Markdown Generator | Sorts inputs and renders output deterministically for unchanged inputs and configuration. |

## 8. Risks and Open Questions

- Test-file detection uses `*.test.ts`, `*.spec.ts`, `*.d.ts`, `__tests__` directories, and `node_modules`.
- Ambient string-literal module declarations such as `declare module "pkg"` remain out of scope; FR-1 excludes declaration files, and the parser accepts only identifier-based exported namespace/module declarations.
- The design review calls for injectable component boundaries; the current implementation uses direct module imports and does not provide dependency injection.
- The architecture and implementation plan should be kept aligned as approved enhancements and test evidence evolve.

## 9. Revision History

- **2026-12-15:** Fixed test and declaration exclusion patterns for deterministic scanning.
- **2026-12-15:** Added explicit TypeScript parse-diagnostic handling and exported API field coverage.
- **2026-12-15:** Added stable sorting, serialization, and atomic output-write behavior.
- **2026-12-15:** Added Playwright Test performance coverage and component-boundary documentation.
- **2026-12-15:** Added operational logging and non-zero write-failure handling.
- **2026-12-15:** Confirmed TypeScript Compiler API as the selected parsing technology.
- **2026-12-16:** Updated component flow and parser details to match the implemented modules and TypeScript Program API.
- **2026-12-16:** Recorded source-accurate annotations, ordinal sorting, kind precedence, and default function/class export behavior.
- **2026-12-16:** Added exported namespace/module extraction and qualified names; aligned the Not Found heading with FR-4.
- **2026-12-16:** Fixed type-annotation whitespace normalization to preserve meaningful whitespace inside string and template-literal tokens (CR-1).
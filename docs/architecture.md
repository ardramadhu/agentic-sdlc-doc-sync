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
    CLI[npm docs:sync CLI] --> Validator[Source Folder Validator]
    Validator --> Scanner[Source Scanner]
    Scanner --> Parser[TypeScript Parser]
    Parser --> Extractor[Export Extractor]
    Extractor --> Renderer[Markdown Renderer]
    Renderer --> Writer[Documentation Writer]
    Writer --> Output[docs/api-docs.md]
```

## 4. Components and Responsibilities

| Component | Responsibility | Inputs | Outputs |
|---|---|---|---|
| npm docs:sync CLI | Exposes the manual sync entry point and propagates success or failure status. | Developer command `npm run docs:sync` | Exit status and clear console message |
| Source Folder Validator | Checks that `/src` exists and reports a failure when it is missing. | Project root path | Validation result or missing-source error |
| Source Scanner | Recursively finds `.ts` files under `/src` and excludes `*.test.ts`, `*.spec.ts`, `*.d.ts`, files in `__tests__` directories, and `node_modules`. | `/src` directory | Sorted list of eligible source file paths |
| TypeScript Parser | Parses each eligible file with the TypeScript Compiler API and evaluates TypeScript parse diagnostics before extraction. | Eligible file paths | Syntax nodes or Parse Error records |
| Export Extractor | Extracts exported modules, functions with parameters and parameter types, return types, classes, interfaces, and types; unavailable values become "Not Found". | Parsed syntax nodes | Structured exported API data |
| Markdown Renderer | Converts extracted data and Parse Error records into stable Markdown, including the "Not Found" summary section. | Structured API data and parse results | Deterministic Markdown text |
| Documentation Writer | Writes the rendered output to `docs/api-docs.md`. | Rendered Markdown | `docs/api-docs.md` and write status |

## 5. Data Flow

1. The developer runs `npm run docs:sync`.
2. The CLI resolves the project root and passes the `/src` path to the Source Folder Validator.
3. If `/src` is missing, the CLI prints a clear error and exits with a non-zero status.
4. The Source Scanner recursively enumerates `.ts` files under `/src`, excluding `*.test.ts`, `*.spec.ts`, `*.d.ts`, files in `__tests__` directories, and `node_modules`, and sorts paths for deterministic processing.
5. The TypeScript Parser uses `createSourceFile` and inspects parse diagnostics for each eligible file.
6. A file that cannot be parsed is recorded as "Parse Error" and excluded from normal extracted documentation.
7. The Export Extractor reads successfully parsed syntax and collects exported modules, functions, parameters and parameter types, return types, classes, interfaces, and types.
8. Unknown values are represented as "Not Found"; no value is invented.
9. The Markdown Renderer creates deterministic output with sorted file and declaration paths, fixed field order, stable serialization, and a "Not Found" summary section.
10. The Documentation Writer atomically replaces or creates `docs/api-docs.md` with the rendered Markdown.

### Sequence Diagram

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant CLI as npm docs:sync CLI
    participant Validator as Source Validator
    participant Scanner as Source Scanner
    participant Parser as TypeScript Parser
    participant Extractor as Export Extractor
    participant Renderer as Markdown Renderer
    participant Writer as Documentation Writer

    Dev->>CLI: Run docs:sync
    CLI->>Validator: Validate /src
    alt /src missing
        Validator-->>CLI: Missing source error
        CLI-->>Dev: Clear message, non-zero exit
    else /src exists
        Validator->>Scanner: Enumerate source files
        Scanner->>Parser: Send sorted .ts files
        loop Each eligible file
            Parser->>Extractor: Parsed syntax or Parse Error
        end
        Extractor->>Renderer: Structured exports and Not Found values
        Renderer->>Writer: Deterministic Markdown
        Writer-->>CLI: Write status
        CLI-->>Dev: Success status
    end
```

## 6. Error Handling Approach

- **Parse errors:** The TypeScript Parser inspects parse diagnostics and continues to the next eligible file after a parse failure. The failed file is recorded as "Parse Error" in the generated report and omitted from normal API extraction.
- **Missing source folder:** The Source Folder Validator stops processing, emits a clear error message identifying that `/src` is missing, and causes the CLI to exit with a non-zero code.
- **Unknown information:** The Export Extractor and Markdown Renderer use "Not Found" for unavailable or unknown values without guessing.
- **Secrets:** Components do not read secret values or include source content beyond extracted export metadata; logging is limited to operational errors and never includes secrets.
- **Write errors:** The Documentation Writer reports a clear failure and propagates a non-zero CLI status. Existing `docs/api-docs.md` is replaced only after rendering and atomic write preparation succeed.
- **Logging:** Only operational status and errors are logged. File contents and secret values are not included in logs.

## 7. Requirements Traceability

| Requirement | Component(s) | Satisfaction |
|---|---|---|
| FR-1 | Source Scanner | Finds only eligible `.ts` files under `/src` and excludes `*.test.ts`, `*.spec.ts`, `*.d.ts`, `__tests__` directories, and `node_modules`. |
| FR-2 | TypeScript Parser, Export Extractor | Parses source and extracts exported modules, functions, parameters and parameter types, return types, classes, interfaces, and types. |
| FR-3 | Markdown Renderer, Documentation Writer | Renders and writes `docs/api-docs.md`. |
| FR-4 | Markdown Renderer | Adds a summary section titled "Not Found". |
| FR-5 | npm docs:sync CLI | Provides manual execution through `npm run docs:sync`. |
| FR-6 | TypeScript Parser, Markdown Renderer | Skips unparseable files for normal extraction and lists them as "Parse Error". |
| FR-7 | Export Extractor, Markdown Renderer | Uses "Not Found" for unavailable or unknown information. |
| FR-8 | Source Folder Validator, npm docs:sync CLI | Detects missing `/src`, prints a clear message, and exits non-zero. |
| NFR-1 | Source Scanner, TypeScript Parser, Playwright Test | Processes up to 50 files locally; the test suite measures and verifies completion under 10 seconds. |
| NFR-2 | All components | Uses local Node.js and file-system operations only. |
| NFR-3 | CLI, all logging components | Logs only operational status and errors and excludes secrets and source-file contents. |
| NFR-4 | All components | Separates validation, scanning, parsing, extraction, rendering, and writing responsibilities with injectable boundaries. |
| NFR-5 | Playwright Test and test suite | Covers modular, integration, end-to-end, deterministic output, and 50-file performance behavior. |
| NFR-6 | Source Scanner, Markdown Renderer | Sorts inputs and renders output deterministically for unchanged inputs and configuration. |

## 8. Risks and Open Questions

- Test-file detection uses `*.test.ts`, `*.spec.ts`, `*.d.ts`, `__tests__` directories, and `node_modules`.
- Exported module discovery semantics for TypeScript files are **Not Found**.
- The exact Markdown structure and field formatting are **Not Found**.
- The TypeScript Compiler API configuration needed to parse source files is **Not Found**.
- Playwright Test should provide the project-level performance benchmark for NFR-1.

## 9. Revision History

- **2026-12-15:** Fixed test and declaration exclusion patterns for deterministic scanning.
- **2026-12-15:** Added explicit TypeScript parse-diagnostic handling and exported API field coverage.
- **2026-12-15:** Added stable sorting, serialization, and atomic output-write behavior.
- **2026-12-15:** Added Playwright Test performance coverage and injectable component boundaries.
- **2026-12-15:** Added secret-safe operational logging and non-zero write-failure handling.
- **2026-12-15:** Confirmed TypeScript Compiler API as the selected parsing technology.

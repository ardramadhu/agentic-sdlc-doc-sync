# High-Level Design

## 1. Purpose and Scope

This document describes the system architecture of the local Application Documentation Sync CLI. It complements [architecture.md](./architecture.md), which retains the project requirements traceability and the Mermaid component and sequence diagrams.

The CLI scans TypeScript files, parses supported exported declarations, renders deterministic Markdown, and writes the report locally. It does not provide a graphical UI, run as a service, or call external services.

## 2. System Architecture

The application is a sequential command-line pipeline. `src/index.ts` resolves command options and coordinates scanner, parser, generator, writer, and logger modules. The existing Mermaid component diagram in [architecture.md](./architecture.md#3-component-diagram) represents these module interactions.

### Main Components

| Component | Module | High-level responsibility |
|---|---|---|
| CLI orchestrator | `src/index.ts` | Resolve source/output paths, call the pipeline modules, log summaries and failures, and return an exit code. |
| Source scanner | `src/scanner.ts` | Validate the source directory, discover eligible `.ts` files recursively, apply exclusions, and sort paths. |
| TypeScript parser | `src/parser.ts` | Parse files, return syntax diagnostics, and extract supported exported declaration metadata. |
| Markdown generator | `src/generator.ts` | Sort results, render the documentation sections, and build the Not Found summary. |
| Report writer | `src/writer.ts` | Create the destination directory and replace the report through a temporary file and rename. |
| Logger | `src/logger.ts` | Write operational information, warnings, and errors to the console. |

## 3. Technology Stack

| Technology | Use |
|---|---|
| TypeScript | Implements the CLI and modules with strict type checking. |
| Node.js | Runs the CLI and supplies local path and filesystem operations. The full verification workflow requires Node.js 20 or newer because the locked Playwright 1.66.0 package declares `node >=20`; `package.json` itself does not declare an `engines` range. Build and deployment were verified with Node.js `v24.22.1`. |
| TypeScript Compiler API | Builds a `Program` for a source file and supplies syntax nodes and syntactic diagnostics. |
| `tsx` | Runs the TypeScript CLI through the `docs:sync` npm script. |
| Playwright Test | Runs unit, integration, and content-quality tests. |
| Markdown | Stores the generated report at `docs/api-docs.md` by default. |

Dependency ranges are recorded in [package.json](../package.json); exact lockfile versions are recorded in [package-lock.json](../package-lock.json).

## 4. Component Interactions and Data Flow

1. A developer runs `npm run docs:sync`, optionally passing a source folder and output path after `--`.
2. The CLI resolves the project root and source/output paths, then asks the scanner to discover files.
3. The scanner validates the source directory, excludes test/declaration files and excluded directories, and returns paths in ordinal order.
4. The CLI parses each file. Syntax errors become `parse-error` results and are logged; valid files produce structured exported-item results.
5. The generator sorts results, renders file sections and parse errors, and creates the Not Found summary.
6. The writer writes to the selected destination, defaulting to `docs/api-docs.md`.
7. The CLI logs a summary and returns exit code `0`; scanner or writer failures return a non-zero code.

## 5. Output and Behavior Constraints

- Output is local Markdown; no GUI is implied by this CLI design.
- File paths, item names, and Not Found entries use deterministic ordinal sorting. Diagnostics sort by ascending line number, then by ordinal message text for ties. Module items precede declarations; the existing declaration order remains Function, Class, Interface, Type.
- Explicit parameter and return annotations are preserved from TypeScript source text. Whitespace between tokens is normalized while meaningful whitespace inside string and template-literal tokens is preserved. Missing annotations are represented as `Not Found`.
- Exported identifier-based namespaces/modules are emitted as `Module` headings. Nested/dotted names and their explicitly exported members use qualified names, such as `Api.Models.User`; unexported namespace members are omitted.
- The final summary section uses the exact heading `## Not Found`.
- Named default-exported functions and classes use their declared names. Unnamed default-exported functions and classes use `default`.
- Default export expressions, values, and re-exports are not emitted as exported items.
- Ambient string-literal module declarations such as `declare module "pkg"` remain out of scope; declaration files are excluded under FR-1.

## 6. Approved Enhancement Traceability

The following Jira identifiers and enhancement descriptions were supplied in the project context:

| Enhancement | Jira | Design behavior |
|---|---|---|
| E-1: Preserve source-accurate TypeScript type annotations | EPMCDMETST-80135 | Preserve explicit source annotations, normalize whitespace between tokens while retaining meaningful whitespace inside string and template-literal tokens, and use `Not Found` when annotations are absent. |
| E-2: Deterministic, case-sensitive, locale-independent sorting | EPMCDMETST-80136 | Use a shared ordinal comparator for string sorting and an explicit item-kind rank. |
| E-3: Support default-exported functions and classes | EPMCDMETST-80137 | Preserve named declarations; name unnamed default declarations `default`; exclude expressions, values, and re-exports. |
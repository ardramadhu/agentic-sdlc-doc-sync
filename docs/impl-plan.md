# Implementation Plan

## 1. Overview

Deliver the documentation sync command in dependency order: initialize the Node.js and TypeScript project, implement modular source discovery and parsing, extract exported API metadata, render and write deterministic Markdown, expose `npm run docs:sync`, and verify behavior with Playwright Test.

## 2. Task Table

| ID | Task | Component | Priority | Depends on | Blocked by | Estimate | Requirements covered |
|---|---|---|---|---|---|---|---|
| T-1 | Initialize npm and add project metadata and dependencies. | npm setup | High | None | None | 30 min | FR-5, NFR-2, NFR-5 |
| T-2 | Configure TypeScript for source and test code. | TypeScript setup | High | T-1 | None | 30 min | NFR-4 |
| T-3 | Configure Playwright Test unit, integration, and end-to-end test support. | Test setup | High | T-1 | None | 45 min | NFR-5 |
| T-4 | Add the `docs:sync` npm script. | npm docs:sync CLI | High | T-1, T-2 | T-8 or T-9 implementation entry point | 15 min | FR-5 |
| T-5 | Define shared types and injectable boundaries for file system, parser, renderer, and writer components. | Modular contracts | High | T-1, T-2 | None | 45 min | NFR-4 |
| T-6 | Implement source-folder validation and missing-folder non-zero error handling. | Source Folder Validator | High | T-5 | None | 30 min | FR-8 |
| T-7 | Implement sorted `.ts` source scanning with exact exclusions for `*.test.ts`, `*.spec.ts`, `*.d.ts`, `__tests__` directories, and `node_modules`. | Source Scanner | High | T-5 | None | 45 min | FR-1, NFR-6 |
| T-8 | Implement the TypeScript Compiler API parsing contract and detect parse diagnostics; produce `Parse Error` records. | TypeScript Parser | High | T-5 | None | 60 min | FR-6 |
| T-9 | Implement exported API extraction for nested and dotted namespaces/modules, their explicitly exported members, functions, parameters, parameter types, return types, classes, interfaces, and types. | Export Extractor | High | T-8 | T-8 parsing contract | 90 min | FR-2, FR-7 |
| T-10 | Implement deterministic Markdown rendering with fixed field order, sorted declarations, and a summary section headed exactly `## Not Found`. | Markdown Renderer | High | T-9 | T-9 structured API data | 60 min | FR-4, FR-7, NFR-6 |
| T-11 | Implement secret-safe operational logging and clear error propagation. | CLI and logging | Medium | T-5 | None | 30 min | NFR-3 |
| T-12 | Implement atomic replacement of `docs/api-docs.md` and non-zero write-failure exit handling. | Documentation Writer | High | T-10, T-11 | T-10 rendered Markdown | 45 min | FR-3, NFR-6 |
| T-13 | Wire validation, scanning, parsing, extraction, rendering, writing, and exit status into the CLI flow. | npm docs:sync CLI | High | T-6, T-7, T-8, T-9, T-10, T-11, T-12 | T-12 documentation writer | 60 min | FR-5, FR-8 |
| T-14 | Add unit tests for scanning, exclusion rules, parse contracts, extraction, rendering, missing folders, and write failures. | Playwright Test unit suite | High | T-3, T-5, T-6, T-7, T-8, T-9, T-10, T-12 | Component implementation | 120 min | FR-1, FR-2, FR-6, FR-7, FR-8, NFR-3, NFR-4, NFR-5 |
| T-15 | Add integration tests for the CLI flow and 50-file deterministic execution. | Playwright Test integration suite | High | T-13, T-14 | T-13 CLI flow | 90 min | FR-3, FR-5, NFR-1, NFR-5, NFR-6 |
| T-16 | Add an end-to-end test that runs `npm run docs:sync` and checks generated content. | Playwright Test end-to-end suite | High | T-13, T-15 | T-13 CLI flow | 60 min | FR-3, FR-4, FR-5, FR-6, FR-7, NFR-5 |
| T-17 | Perform a content quality check of `docs/api-docs.md` for exported declarations, `Parse Error`, `Not Found`, and deterministic repetition. | Documentation verification | High | T-16 | T-16 generated documentation | 45 min | FR-2, FR-3, FR-4, FR-6, FR-7, NFR-6 |
| T-18 | Verify the 50-file benchmark completes in under 10 seconds without external services. | Performance verification | Medium | T-15 | T-15 50-file integration fixture | 30 min | NFR-1, NFR-2 |

## 3. Dependency Order

### Phase 1: Project Setup

1. T-1 — Initialize npm and add project metadata and dependencies.
2. T-2 — Configure TypeScript.
3. T-3 — Configure Playwright Test.
4. T-4 — Add the `docs:sync` npm script after the CLI entry point is known.
5. T-5 — Define shared types and dependency boundaries.

### Phase 2: Core Components

1. T-6 — Implement source-folder validation.
2. T-7 — Implement source scanning and exact exclusions.
3. T-8 — Implement the parsing contract.
4. T-9 — Implement exported API extraction.
5. T-10 — Implement deterministic Markdown rendering.
6. T-11 — Implement secret-safe logging.
7. T-12 — Implement atomic documentation writing.
8. T-13 — Wire the complete CLI flow.

### Phase 3: Verification

1. T-14 — Add unit tests.
2. T-15 — Add integration tests and deterministic 50-file fixture coverage.
3. T-16 — Add end-to-end coverage for `npm run docs:sync`.
4. T-17 — Check generated documentation content.
5. T-18 — Run and verify the under-10-second performance benchmark.

## 4. Blocked Tasks

- T-4 cannot expose the complete command until the CLI entry point exists, and is waiting for T-13's implementation status to finalize.
- T-9 is waiting for T-8 because structured parsed syntax and Parse Error records must exist first.
- T-10 is waiting for T-9 to provide structured exported API data.
- T-12 is waiting for T-10 to provide rendered Markdown.
- T-13 is waiting for T-6 through T-12 so the full CLI sequence can be assembled.
- T-14 is waiting for component implementations that it will verify.
- T-15 is waiting for T-13 and T-14.
- T-16 is waiting for T-13 and T-15.
- T-17 is waiting for end-to-end generation to exist.
- T-18 is waiting for the 50-file integration fixture in T-15.

## 5. Test Tasks

### Unit Tests

- Missing `/src` folder.
- Exact exclusion of `*.test.ts`, `*.spec.ts`, `*.d.ts`, `__tests__` directories, and `node_modules`.
- Sorted `.ts` file discovery.
- Successful TypeScript parsing and parse-diagnostic failure handling.
- Export extraction for functions, parameters, parameter types, return types, classes, interfaces, types, nested/dotted namespaces, explicitly exported namespace members, and unavailable values.
- `"Not Found"` substitution.
- Deterministic Markdown serialization.
- Secret-free operational logging.
- Documentation write success and write failure.

### Integration Tests

- Full local pipeline from `/src` to `docs/api-docs.md`.
- Parse Error list generation.
- Missing-source non-zero exit.
- Repeated runs with unchanged source producing identical output.
- 50 eligible source files completing under 10 seconds.
- No external-service calls.

### Content Quality Check

- Verify the generated file is Markdown.
- Verify it contains a summary section headed exactly `## Not Found`.
- Verify it documents eligible exported functions, classes, interfaces, types, namespaces/modules, and qualified namespace members.
- Verify unparseable files are listed as `"Parse Error"`.
- Verify unknown values are `"Not Found"` rather than guessed.
- Verify repeated generation is identical.

## 6. Definition of Done for Each Phase

### Phase 1: Project Setup

- npm dependencies and project scripts are configured.
- TypeScript builds the source and test code according to project configuration.
- Playwright Test can discover and run unit, integration, and end-to-end tests.
- `docs:sync` is registered as an npm script.

### Phase 2: Core Components

- `/src` validation and sorted source scanning are implemented with the agreed exclusions.
- The TypeScript parser uses parse diagnostics and emits Parse Error records.
- Exported API metadata is extracted with unavailable values marked `"Not Found"`.
- Markdown output is deterministic and written atomically to `docs/api-docs.md`.
- Missing folders and write failures produce clear errors and non-zero exits.
- Logs contain no secrets or source contents.

### Phase 3: Verification

- Unit, integration, and end-to-end Playwright Test suites pass.
- The content-quality check confirms required sections and unknown-value markers.
- The 50-file benchmark completes in under 10 seconds.
- Repeated runs produce identical documentation.
- No external services are used.

## 7. Risks and Open Questions

- Exported module discovery semantics are **Not Found** and may need clarification during implementation.
- The exact Markdown structure and field formatting are **Not Found**; implementation should use a clear fixed format derived from the extracted data without inventing requirements.
- The TypeScript Compiler API configuration needed to parse source files is **Not Found**.
- Playwright Test environment and package versions are **Not Found** until project setup dependencies are selected.
- The specific write-recovery behavior for documentation write failures is **Not Found**; the plan preserves the existing file through atomic replacement and reports failure.

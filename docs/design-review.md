# Design Review

## Review Scope

The review covered `docs/requirements.md` and `docs/architecture.md`, with emphasis on requirements traceability, technical risks, error handling, testability, maintainability, and technology choices.

## Findings Table

| ID | Severity | Description | Recommendation | Decision | Rationale |
|---|---|---|---|---|---|
| F-1 | Medium | Test and declaration exclusion patterns were not explicit enough for deterministic scanning. | Define exact excluded file and directory patterns: `*.test.ts`, `*.spec.ts`, `*.d.ts`, `__tests__` directories, and `node_modules`. | Accepted with modification | A fixed rule makes scope, output, and tests deterministic. |
| F-2 | High | The architecture did not specify how parser parse failures are detected. | Use TypeScript parse diagnostics and return a Parse Error record for failed files. | Accepted | Diagnostic-based detection is required to distinguish parse failures from successful parsing. |
| F-3 | High | Deterministic output and safe replacement behavior were not explicit. | Sort file and declaration output, use fixed field order and stable serialization, and atomically replace `docs/api-docs.md`. | Accepted | This supports reproducible output and avoids partial output replacement. |
| F-4 | Medium | NFR-1 lacked an architecture-level verification strategy. | Add a Playwright Test performance check for up to 50 files with a 10-second threshold. | Accepted | A measurable test is required to verify the performance requirement. |
| F-5 | Medium | Export extraction did not explicitly cover all API details expected by the user story. | Extract function parameters and parameter types, return types, classes, interfaces, and types; use "Not Found" when unavailable. | Accepted | This completes the API documentation contract without inventing missing values. |
| F-6 | High | Logging and documentation write failures were not fully specified. | Log only operational status and errors, never log source contents or secrets, and return non-zero status for write failures. | Accepted | This reduces secret exposure and makes failures visible. |
| F-7 | Medium | Component boundaries did not state how dependencies would be isolated for testing. | Define injectable file-system, parser, renderer, and writer boundaries. | Accepted | Dependency injection improves Playwright Test unit and integration testability. |
| F-8 | Low | The architecture identified TypeScript Compiler API but did not explicitly close the technology-choice decision. | Confirm TypeScript Compiler API as the selected parser and document its role in diagnostics and extraction. | Accepted | The confirmed choice avoids ambiguity and supports the parsing contract. |

## Agreed Design Decisions

- `/src` scanning excludes `*.test.ts`, `*.spec.ts`, `*.d.ts`, files in `__tests__` directories, and `node_modules`.
- The TypeScript Compiler API is the selected parser.
- Parse diagnostics determine Parse Error results.
- Generated output uses sorted files and declarations, fixed field order, stable serialization, and atomic replacement.
- Playwright Test covers modular behavior, integration behavior, end-to-end behavior, deterministic output, and the 50-file performance threshold.
- Exported API records include parameters, parameter types, return types, classes, interfaces, and types.
- Logs contain no source contents or secrets and only report operational status or errors.
- Component dependencies are injectable for isolated testing.

## Actions Taken on architecture.md

- Updated the technology choice for TypeScript Compiler API.
- Added exact source-exclusion patterns.
- Added TypeScript parse-diagnostic handling.
- Added exported API field details.
- Added deterministic sorting and serialization requirements.
- Added atomic output-write behavior and write-failure handling.
- Added secret-safe logging behavior.
- Added injectable component boundaries and Playwright Test performance coverage.
- Added a revision history section.

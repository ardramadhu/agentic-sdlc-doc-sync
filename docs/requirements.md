# Requirements

## Functional Requirements

- **FR-1:** Scan only TypeScript (`.ts`) files under `/src`, excluding `*.test.ts`, `*.spec.ts`, `*.d.ts`, files in `__tests__` directories, and `node_modules`.
- **FR-2:** Discover and document exported modules, functions, classes, interfaces, and types found in the source files.
- **FR-3:** Generate the API documentation at `docs/api-docs.md`.
- **FR-4:** Include a summary section titled "Not Found" in `docs/api-docs.md`.
- **FR-5:** Support manual execution through `npm run docs:sync`.
- **FR-6:** Skip source files that cannot be parsed and list each such file as "Parse Error".
- **FR-7:** Mark unavailable or unknown information as "Not Found"; do not guess or infer it.
- **FR-8:** If `/src` is missing, print a clear error message and exit with a non-zero exit code.

## Non-Functional Requirements

- **NFR-1:** Complete synchronization for up to 50 source files in under 10 seconds.
- **NFR-2:** Operate without external services.
- **NFR-3:** Never log secrets.
- **NFR-4:** Implement the solution with modular code.
- **NFR-5:** Test the behavior with Playwright Test.
- **NFR-6:** Produce deterministic output for the same source files and configuration.

## Assumptions

- The project is a TypeScript/Node.js codebase.
- `/src` is the source folder relative to the project root.
- Generated documentation is intended to be reviewed by a human before it is merged.

## Out of Scope

- CI or automated trigger integration.
- Continuous synchronization or change watching.
- Processing files outside `/src`.
- Processing non-`.ts` files.
- Processing test files or files under `node_modules`.
- External service integrations.

## Acceptance Criteria

- Running `npm run docs:sync` generates `docs/api-docs.md`.
- `docs/api-docs.md` contains a summary section titled "Not Found".
- Documentation includes exported modules, functions, classes, interfaces, and types discovered under `/src`.
- Files outside `/src`, non-`.ts` files, `*.test.ts`, `*.spec.ts`, `*.d.ts`, files in `__tests__` directories, and files under `node_modules` are not processed.
- Unparseable `.ts` files are omitted from normal documentation and identified as "Parse Error".
- When `/src` is missing, the command prints a clear error and exits non-zero.
- Unknown values are represented as "Not Found".
- The command processes up to 50 files in under 10 seconds.
- The command uses no external services and logs no secrets.
- The implementation is modular and covered by Playwright Test tests.
- Repeated runs against unchanged source produce identical output.

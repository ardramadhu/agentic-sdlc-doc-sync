# Build and Local Artifact Report

## Scope

This report records the local TypeScript build configuration and execution evidence for the compiled CLI. No deployment to a remote environment was performed.

## Build Configuration

- `tsconfig.build.json` extends the project TypeScript configuration and compiles only `src/**/*.ts`.
- `rootDir` is `src`; `outDir` is `dist`; tests are excluded from the build.
- The project uses NodeNext module resolution and CommonJS package semantics. The compiled entry point is `dist/index.js`.
- `dist/` was already excluded by `.gitignore`; generated JavaScript is not intended to be committed.
- `npm run build` invokes `tsc -p tsconfig.build.json`.
- `npm run docs:sync:compiled` invokes `node dist/index.js`.

## Environment and Results

Environment observed during validation:

- Node.js: `v24.22.1`
- npm: `11.19.1`

Commands and results:

| Command | Result |
|---|---|
| `npm run build` | Exit code 0; TypeScript emitted the seven source modules under `dist/` with no compiler errors. |
| `npm run docs:sync:compiled -- src <temporary-markdown-path>` | Exit code 0; scanned 7 files, documented 7 files, reported 0 parse errors and 33 Not Found values. |

The compiled CLI produced a 4,304-byte Markdown file at a temporary path. The file contained `# API Documentation` and a `## src/parser.ts` section. The temporary file was deleted after inspection. The successful Node execution confirms the compiled CLI can run locally with the current full dependency installation.

## Limitations

- `typescript` is currently listed under `devDependencies`, while the compiled parser imports the TypeScript Compiler API at runtime. Local execution succeeded because the full development dependencies are installed. A production-only installation such as `npm ci --omit=dev` would omit `typescript`; that scenario was not run and is not supported by the current dependency classification.
- No dependencies were changed, in accordance with the approved scope.
- Compilation and local execution are not evidence of deployment. No deployment was attempted.

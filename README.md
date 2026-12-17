# agentic-sdlc-doc-sync

## What It Does

This local CLI scans TypeScript source files and generates deterministic Markdown API documentation at `docs/api-docs.md`. It documents exported functions, classes, interfaces, types, and identifier-based namespaces/modules, including nested and dotted namespaces with qualified member names. Unknown descriptions or annotations are listed under the exact `## Not Found` heading.

## Prerequisites

- Node.js 20 or newer for the full verification workflow. The locked Playwright 1.66.0 package requires Node.js `>=20`.
- npm, included with Node.js.

`package.json` does not declare an `engines` range. The build and local CLI execution were verified with Node.js `v24.22.1` and npm `11.19.1`; see [docs/build-report.md](docs/build-report.md) and [docs/deployment-report.md](docs/deployment-report.md).

## Installation

```bash
npm ci
```

## Usage

Run documentation generation with the default source folder (`src`) and output file (`docs/api-docs.md`):

```bash
npm run docs:sync
```

Specify a source folder and output file:

```bash
npm run docs:sync -- <source-folder> <output-path>
```

Both arguments are optional. If omitted, the CLI uses `src` and `docs/api-docs.md`.

```bash
npm run docs:sync -- src/custom docs/custom-api.md
```

Build and run the compiled CLI locally:

```bash
npm run build
npm run docs:sync:compiled
```

## Verification

Run the TypeScript check and the Playwright suite:

```bash
npm run verify
```

Run Playwright alone:

```bash
npm test
```

## Project Structure

```text
.github/   Copilot instructions, prompts, agents, and hooks
docs/      Design, review, test, build, deployment, and generated documentation
features/  Gherkin specification (not connected to an automated Gherkin runner)
src/       TypeScript application source
tests/     Playwright tests
package.json
package-lock.json
playwright.config.ts
tsconfig.json
tsconfig.build.json
```

## Documentation Inventory

### Requirements and design

- [docs/requirements.md](docs/requirements.md)
- [docs/user-story.md](docs/user-story.md)
- [docs/architecture.md](docs/architecture.md)
- [docs/hld.md](docs/hld.md)
- [docs/lld.md](docs/lld.md)
- [docs/cli-interaction-mockup.md](docs/cli-interaction-mockup.md)
- [docs/design-review.md](docs/design-review.md)
- [docs/impl-plan.md](docs/impl-plan.md)

### Reviews and project history

- [docs/code-review-report.md](docs/code-review-report.md) — E-1–E-3 review and CR-1 remediation follow-up.
- [docs/code-review.md](docs/code-review.md) — historical 14-test review.
- [docs/pr-description.md](docs/pr-description.md) — historical PR description and additive follow-ups.
- [docs/remaining-deliverables-audit.md](docs/remaining-deliverables-audit.md) — historical Phase 1 audit snapshot.
- [CHANGELOG.md](CHANGELOG.md)

### Build, verification, and deployment

- [docs/build-report.md](docs/build-report.md)
- [docs/test-execution-report.md](docs/test-execution-report.md) — initial and subsequent execution results, each identified by run.
- [docs/test-evidence.txt](docs/test-evidence.txt) — preserved historical 19-test console output.
- [docs/verification-report.md](docs/verification-report.md) — historical 19-test verification and later follow-ups.
- [docs/deployment-report.md](docs/deployment-report.md)

### Generated documentation and Gherkin

- [docs/api-docs.md](docs/api-docs.md) — generated API reference.
- [features/documentation-sync.feature](features/documentation-sync.feature) — specification scenarios; they are not automated Playwright tests.

## Copilot Customizations

### Instructions

- `.github/copilot-instructions.md`
- `.github/instructions/typescript.instructions.md`

### Prompts

- `.github/prompts/01-requirements.prompt.md`
- `.github/prompts/02-architecture.prompt.md`
- `.github/prompts/03-design-review.prompt.md`
- `.github/prompts/04-impl-plan.prompt.md`
- `.github/prompts/06-code-review.prompt.md`
- `.github/prompts/07-verify.prompt.md`
- `.github/prompts/08-create-pr.prompt.md`

### Agents and hook

- `.github/agents/dev.agent.md`
- `.github/agents/reviewer.agent.md`
- `.github/hooks/typescript-verify.json`
- `.github/hooks/typescript-verify.cjs`

# agentic-sdlc-doc-sync

## What It Does

This tool automatically synchronizes Markdown API documentation with TypeScript source code. It scans a source folder, parses exported functions, classes, interfaces, and types, generates documentation, and writes the report to `docs/api-docs.md`. Unknown descriptions or types are recorded as `Not Found`.

## Prerequisites

- Node.js
- npm (included with Node.js)
- Node.js version: **Not Found**

## Installation

```bash
npm install
```

## Usage

Run the documentation sync with the default source folder (`src`) and output file (`docs/api-docs.md`):

```bash
npm run docs:sync
```

Specify a source folder and output file:

```bash
npm run docs:sync -- <source-folder> <output-path>
```

- `source-folder`: Optional TypeScript source folder. If omitted, the tool uses `src`.
- `output-path`: Optional Markdown output path. If omitted, the tool uses `docs/api-docs.md`.

Example:

```bash
npm run docs:sync -- src/custom docs/custom-api.md
```

## Verification

Run the TypeScript type check and Playwright test suite:

```bash
npm run verify
```

## Project Structure

```text
.github/   Copilot instructions, prompts, agents, and hooks
docs/      SDLC and generated documentation
src/       TypeScript source code
tests/     Playwright tests
README.md  Project documentation
package.json
tsconfig.json
```

## SDLC Documents

The documents in `docs/` are:

- `docs/requirements.md`
- `docs/architecture.md`
- `docs/user-story.md`
- `docs/design-review.md`
- `docs/impl-plan.md`
- `docs/code-review.md`
- `docs/api-docs.md`
- `docs/verification-report.md`
- `docs/test-evidence.txt`

## Copilot Customizations

The customizations in `.github/` include:

### Instructions

- `.github/copilot-instructions.md`
- `.github/prompts/typescript.instructions.md`

### Prompts

- `.github/prompts/01-requirements.prompt.md`
- `.github/prompts/02-architecture.prompt.md`
- `.github/prompts/03-design-review.prompt.md`
- `.github/prompts/04-impl-plan.prompt.md`
- `.github/prompts/06-code-review.prompt.md`
- `.github/prompts/07-verify.prompt.md`
- `.github/prompts/05-implementation.prompt.md`: **Not Found**

### Agents

- `.github/agents/dev.agent.md`
- `.github/agents/reviewer.agent.md`

### Hook

- `.github/hooks/typescript-verify.json`
- `.github/hooks/typescript-verify.cjs`

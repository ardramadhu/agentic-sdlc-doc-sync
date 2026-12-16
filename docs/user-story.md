# User Story: Automated Documentation Sync

**As a** developer on the team,
**I want** documentation to be automatically generated and updated from the source code,
**So that** the docs always match the current code and I don't have to maintain them by hand.

## Context
- The project is a TypeScript/Node.js codebase.
- When code changes (new functions, changed parameters, new modules), the related documentation becomes outdated.
- Information that cannot be found in the code must be marked "Not Found" instead of guessed.

## Expected Outcome
- A generated Markdown document that describes the code (modules, functions, parameters, return types).
- Missing or undocumented items are clearly flagged as "Not Found".
- The output can be reviewed by a human before it is merged.
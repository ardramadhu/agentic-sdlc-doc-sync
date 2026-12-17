# Changelog

## [Unreleased]

### Added

- Exported identifier-based namespace and module documentation, including nested and dotted declarations with qualified names for exported members.

### Changed

- The generated missing-information summary uses the exact heading `## Not Found`.

### Fixed

- Type-annotation whitespace normalization now preserves meaningful whitespace inside string and template-literal tokens.
- The CLI's Not Found count handles module entries without assuming they contain parameter or return fields.

## [1.0.0]

### Added

- Local TypeScript source scanning, exported API parsing, deterministic Markdown generation, report writing, logging, and the `docs:sync` CLI.
- Playwright unit, integration, and generated-document quality tests, with the `npm run verify` command.
- E-1 source-accurate parameter and return annotations, E-2 deterministic ordinal sorting, and E-3 named and unnamed default-exported functions and classes.
- Requirements, design, review, verification, and Copilot customization documents and configuration.

### Changed

- Locked TypeScript to 5.9.3 and used `tsx` 4.23.16 to run the TypeScript CLI.

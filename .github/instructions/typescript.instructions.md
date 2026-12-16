---
applyTo: "src/**/*.ts,tests/**/*.ts"
---
# TypeScript coding rules
- Use strict TypeScript. Avoid `any`.
- Keep modules small, with one responsibility each (Scanner, Parser, Generator, Writer, Logger).
- Export only what other modules need.
- Never log secrets, and never send source code to external services.
- Output must be deterministic: sort items consistently so PR diffs are stable.
- Anything missing from the source must be written as "Not Found". Never guess.
- Every new function needs a matching test in /tests.
- Use the exact test-file exclusion patterns agreed in docs/design-review.md.
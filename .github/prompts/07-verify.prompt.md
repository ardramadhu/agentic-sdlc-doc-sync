---
agent: agent
description: Generate and run the verification suite for code and generated docs
---
Read docs/requirements.md, docs/architecture.md and docs/code-review.md.

Part 1: Integration tests
Create tests/integration.spec.ts. In a temporary folder, create sample source files: a valid file with JSDoc, a file with no comments, a file with a syntax error, and files matching each excluded pattern. Run the full pipeline (Scanner, Parser, Generator, Writer) and assert:
- Excluded files do not appear in the output.
- The syntax-error file appears under "Parse Errors" and the other files are still documented.
- Missing descriptions and types show "Not Found" and appear under the exact `## Not Found` heading.
- Running the pipeline twice gives byte-identical output.
- A missing source folder produces an error and a non-zero exit code.

Part 2: Content quality check of the generated document
Create tests/doc-quality.spec.ts. It runs the pipeline on the real /src folder and checks docs/api-docs content for:
- Completeness: every exported function, class, interface and type in /src appears in the output.
- Accuracy: documented parameter names and return types match the source.
- No hallucination: nothing is documented that does not exist in the source.
- No timestamps, no absolute paths (such as C:\), and no backslashes in file paths.
- Required sections exist: file sections, Parse Errors, and the exact `## Not Found` heading.
- Unknown values are "Not Found", never empty or guessed.

Part 3: Traceability
Create docs/verification-report.md with a table mapping each FR and NFR to the test that verifies it, and its result (Pass, Fail, Not Found).
Also add a "verify" script to package.json that runs tsc --noEmit and then playwright test.

Rules:
- Do not change files in /src. If a test fails because of a real bug, report it and ask me before fixing.
- Run npx playwright test and show me the full results.
- If something cannot be verified, write "Not Found".
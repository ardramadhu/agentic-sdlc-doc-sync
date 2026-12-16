---
agent: agent
description: Structured peer code review of the implementation
---
Review all files in /src and /tests against docs/requirements.md, docs/architecture.md and docs/design-review.md.

Evaluate each area on this checklist and give a status (Pass, Concern, Fail) for each:
1. Requirements coverage: is every FR and NFR implemented? Name any gap.
2. Design conformance: does the code match the architecture and the agreed design-review decisions (exclusion patterns, parse diagnostics contract)?
3. Correctness and edge cases
4. Error handling and exit codes
5. Security: no secrets, file contents or environment variables logged, no external calls
6. Determinism: no timestamps, no absolute paths, stable sorting
7. Performance: 50 files in under 10 seconds
8. Readability and maintainability: strict TypeScript, no `any`, small modules
9. Test coverage: is each module tested, including failure cases?
10. Documentation: README and comments

For each finding give: ID (CR-1, CR-2...), Severity (High, Medium, Low), File, Description, Recommendation.

Then:
1. Show the findings in chat and ask me to accept, reject or modify each one. Wait for my answers.
2. After I answer, create docs/code-review.md with: Review scope, Checklist results table, Findings table (with Decision and Rationale), and a Summary.
Do not change any source files.

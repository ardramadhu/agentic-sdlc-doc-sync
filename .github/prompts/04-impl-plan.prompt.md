---
agent: agent
description: Break architecture.md into a dependency-ordered implementation plan
---
Read docs/requirements.md, docs/architecture.md and docs/design-review.md.

Create docs/impl-plan.md with these sections:
1. Overview: a short summary of the delivery approach
2. Task table with columns: ID (T-1, T-2...), Task, Component, Priority (High, Medium, Low), Depends on, Blocked by, Estimate, Requirements covered (FR/NFR IDs)
3. Dependency order: the tasks listed in the order they should be built, grouped in phases
4. Blocked tasks: a list of tasks that cannot start until another task finishes, and what they are waiting for
5. Test tasks: unit tests, integration tests, and a content quality check of the generated docs
6. Definition of done for each phase
7. Risks and open questions

Rules:
- Include setup tasks first: npm init, TypeScript config, Playwright Test setup, and a npm script named docs:sync.
- Include a task for the parsing contract and the exact test-file exclusion patterns agreed in the design review.
- Every FR and NFR must be covered by at least one task.
- Do not invent requirements that are not in the documents.
- If something is unknown, write "Not Found".
- Create the file directly. Do not only show it in chat.
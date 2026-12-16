---
agent: agent
description: Senior-reviewer design review of architecture.md
---
Act as a senior software architect doing a structured design review.

Read docs/requirements.md and docs/architecture.md.

Step 1: Review the architecture and list findings in these categories:
- Requirements coverage and traceability gaps
- Risks (technical, performance, security)
- Missing components or unclear responsibilities
- Error handling and failure modes
- Testability and maintainability
- Technology choice concerns

For each finding give: ID (F-1, F-2...), Severity (High, Medium, Low), Description, and Recommendation.

Step 2: Show me the findings in chat and ask me to accept, reject or modify each one. Wait for my answers.

Step 3: After I answer, create docs/design-review.md with these sections:
- Review scope
- Findings table (ID, Severity, Description, Recommendation, Decision, Rationale)
- Agreed design decisions
- Actions taken on architecture.md

Step 4: Update docs/architecture.md to reflect every accepted finding. Add a short "Revision history" section at the bottom listing what changed and why.

Rules:
- Do not invent requirements that are not in requirements.md.
- If something is unknown, write "Not Found".
- Create and edit the files directly. Do not only show them in chat.
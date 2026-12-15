---
agent: agent
description: Generate the changelog, PR description and reviewer checklist
---
Read docs/requirements.md, docs/architecture.md, docs/design-review.md, docs/impl-plan.md, docs/code-review.md, docs/verification-report.md and docs/test-evidence.txt. Also run git log --oneline to see the commits.

Step 1: Create CHANGELOG.md in Keep a Changelog style with an entry for version 1.0.0. Group items under Added, Changed and Fixed. Base it only on the real commits and files.

Step 2: Create docs/pr-description.md with exactly these five sections:
1. Summary: 2-3 sentences on what was built and why.
2. Changes Made: a bulleted list of every file or folder added or modified, with the reason. Group them as source, tests, docs, and .github customizations.
3. Test Evidence: paste the real test results from docs/test-evidence.txt, and link to docs/verification-report.md.
4. Known Limitations: everything marked Not Found, out of scope items from requirements.md, any rejected review findings, and the hook status (it uses the Stop event).
5. Reviewer Checklist: a tick-list of checkboxes the reviewer must complete before approving.

Rules:
- Use only facts found in the repo. Do not invent test results.
- If something is unknown, write Not Found.
- Do not change files in src or tests.
- Create the files directly. Do not only show them in chat.
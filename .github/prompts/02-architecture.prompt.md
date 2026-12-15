---
agent: agent
description: Design the high-level architecture from requirements.md
---
Read docs/requirements.md and .github/copilot-instructions.md.

Propose a high-level architecture and create docs/architecture.md with these sections:
1. Overview: a short summary of the solution
2. Technology choices: each choice with a one-line justification (TypeScript, Node.js, TypeScript Compiler API or ts-morph for parsing, Playwright Test for testing)
3. Component diagram: a Mermaid diagram
4. Components and responsibilities: a table with columns Component, Responsibility, Inputs, Outputs
5. Data flow: a step-by-step description, plus a Mermaid sequence diagram
6. Error handling approach: parse errors, missing source folder, "Not Found" handling
7. Requirements traceability: a table mapping each FR and NFR to the component that satisfies it
8. Risks and open questions

Rules:
- Do not invent requirements that are not in requirements.md.
- If something is unknown, write "Not Found".
- Create the file directly. Do not only show it in chat.
# Test Execution Report

> **Historical execution record:** The 29-test result in the original execution details is preserved from its run. Later FR-2/FR-4 and CR-1 follow-ups are recorded separately below; use the latest dated follow-up for current verification.

## Execution Details

- **Date:** 2026-12-16
- **Command:** `npm run verify`
- **Script:** `tsc --noEmit && playwright test`
- **Result:** Passed
- **TypeScript check:** Passed with no diagnostics
- **Playwright total:** 29 tests
- **Passed:** 29
- **Failed:** 0
- **Skipped:** 0
- **Playwright-reported duration:** 999 ms
- **Playwright reporter:** `line`, configured in `playwright.config.ts`

The suite includes parser, scanner, generator, CLI, writer, logger, integration, and documentation-quality tests. The 50-source-file performance scenario also passed.

## Report Location and HTML Output

This report is saved at `docs/test-execution-report.md`. The existing Playwright configuration uses the line reporter and does not configure an HTML reporter. No HTML report was generated, and no reporter configuration or test infrastructure was changed.

## Gherkin Specification Status

At the original 29-test execution, `features/documentation-sync.feature` contained 13 specification scenarios. The feature file now contains 14; neither count is included in Playwright tests because `playwright.config.ts` runs tests from `./tests` and the repository has no Gherkin runner or integration. The scenarios remain specification-only; no automated Gherkin result is claimed.

## FR-2/FR-4 Follow-up Verification

These results were recorded after adding namespace/module support and changing the generated summary heading. The execution details above remain the earlier 29-test run.

| Command | Result |
|---|---|
| `npx playwright test tests/parser.spec.ts tests/generator.spec.ts tests/integration.spec.ts tests/doc-quality.spec.ts` | 22 passed, 0 failed; 1.1 seconds. |
| `npm run verify` | TypeScript check passed; 32 Playwright tests passed, 0 failed, 0 skipped; 993 ms. |

The initial focused attempt had 21 passed and 1 failed because the CLI Not Found counter assumed every item had parameter and return fields. The initial `npm run verify` stopped at TypeScript checking with TS2345 because the module-body union needed an explicit guard. Both issues were corrected before the successful reruns recorded above. The Gherkin file now contains 14 specification scenarios; it remains non-automated.

## CR-1 Remediation Follow-up (2026-12-16)

The following results were recorded after preserving whitespace inside string- and template-literal type annotations. Earlier execution results above remain unchanged.

| Command | Result |
|---|---|
| `npx playwright test tests/parser.spec.ts` | 14 passed, 0 failed; 838 ms. |
| `npm run verify` | TypeScript check passed; 33 passed, 0 failed, 0 skipped; 1.1 seconds. |

import { test, expect } from "@playwright/test";
import { error, info, warn } from "../src/logger";

test("logger writes info, warn, and error through console functions", () => {
  const originalLog = console.log;
  const originalWarn = console.warn;
  const originalError = console.error;
  const logMessages: unknown[] = [];
  const warnMessages: unknown[] = [];
  const errorMessages: unknown[] = [];

  console.log = (...args: unknown[]) => logMessages.push(...args);
  console.warn = (...args: unknown[]) => warnMessages.push(...args);
  console.error = (...args: unknown[]) => errorMessages.push(...args);

  try {
    info("Scan complete");
    warn("Parse Error: src/broken.ts");
    error("Source folder not found");

    expect(logMessages).toEqual(["Scan complete"]);
    expect(warnMessages).toEqual(["Parse Error: src/broken.ts"]);
    expect(errorMessages).toEqual(["Source folder not found"]);
  } finally {
    console.log = originalLog;
    console.warn = originalWarn;
    console.error = originalError;
  }
});

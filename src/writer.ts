import { mkdirSync, writeFileSync, renameSync, rmSync } from "node:fs";
import path from "node:path";

export type WriteResult =
  | { status: "ok"; outputPath: string }
  | { status: "error"; outputPath: string; message: string };

export function writeReport(
  markdown: string,
  projectRoot: string = process.cwd(),
  outputPath: string = "docs/api-docs.md"
): WriteResult {
  const absoluteOutputPath = path.isAbsolute(outputPath)
    ? path.resolve(outputPath)
    : path.resolve(projectRoot, outputPath);

  try {
    mkdirSync(path.dirname(absoluteOutputPath), { recursive: true });
    const temporaryPath = `${absoluteOutputPath}.tmp`;
    writeFileSync(temporaryPath, markdown, "utf8");
    try {
      renameSync(temporaryPath, absoluteOutputPath);
    } catch {
      rmSync(temporaryPath, { force: true });
      throw new Error("Unable to replace the report");
    }
    return { status: "ok", outputPath: absoluteOutputPath };
  } catch (error) {
    const detail =
      error instanceof Error && error.message.length > 0
        ? error.message
        : "Unknown write error";
    return {
      status: "error",
      outputPath: absoluteOutputPath,
      message: `Unable to write report to ${absoluteOutputPath}: ${detail}`,
    };
  }
}

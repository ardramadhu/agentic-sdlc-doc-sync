import path from "node:path";
import { scanTypeScriptFiles } from "./scanner";
import { parseTypeScriptFile, type ParserResult } from "./parser";
import { generateMarkdown } from "./generator";
import { writeReport } from "./writer";
import * as logger from "./logger";

export type CliOptions = {
  sourceFolder?: string;
  outputPath?: string;
};

function countNotFound(parserResults: ParserResult[]): number {
  let count = 0;
  for (const result of parserResults) {
    if (result.status !== "ok") {
      continue;
    }
    for (const item of result.exportedItems) {
      if (item.description === "Not Found") {
        count++;
      }
      if (item.kind === "module") {
        continue;
      }
      if (item.returnType === "Not Found") {
        count++;
      }
      for (const parameter of item.parameters) {
        if (parameter.type === "Not Found") {
          count++;
        }
      }
    }
  }
  return count;
}

export function runDocsSync(
  options: CliOptions = {},
  projectRoot: string = process.cwd()
): number {
  const absoluteProjectRoot = path.resolve(projectRoot);
  const sourceFolder =
    options.sourceFolder !== undefined
      ? path.isAbsolute(options.sourceFolder)
        ? path.resolve(options.sourceFolder)
        : path.resolve(absoluteProjectRoot, options.sourceFolder)
      : path.join(absoluteProjectRoot, "src");
  const outputPath = options.outputPath ?? "docs/api-docs.md";

  let files: string[];
  try {
    files = scanTypeScriptFiles(absoluteProjectRoot, sourceFolder);
  } catch (error) {
    logger.error(
      error instanceof Error ? error.message : "Source folder not found"
    );
    return 1;
  }

  const parserResults: ParserResult[] = [];
  for (const file of files) {
    const result = parseTypeScriptFile(file);
    parserResults.push(result);
    if (result.status === "parse-error") {
      for (const diagnostic of result.diagnostics) {
        logger.warn(
          `Parse Error: ${path.relative(absoluteProjectRoot, file).replaceAll(path.sep, "/")} line ${diagnostic.line}: ${diagnostic.message}`
        );
      }
    }
  }

  const markdown = generateMarkdown(parserResults, absoluteProjectRoot);
  const writeResult = writeReport(markdown, absoluteProjectRoot, outputPath);
  if (writeResult.status === "error") {
    logger.error(writeResult.message);
    return 1;
  }

  const parseErrorCount = parserResults.filter(
    (result) => result.status === "parse-error"
  ).length;
  const documentedCount = parserResults.filter(
    (result) => result.status === "ok"
  ).length;

  logger.info(
    `Summary: files scanned: ${files.length}, files documented: ${documentedCount}, parse errors: ${parseErrorCount}, Not Found count: ${countNotFound(parserResults)}`
  );
  return 0;
}

if (require.main === module) {
  const sourceFolder = process.argv[2];
  const outputPath = process.argv[3];
  process.exitCode = runDocsSync({
    sourceFolder,
    outputPath,
  });
}

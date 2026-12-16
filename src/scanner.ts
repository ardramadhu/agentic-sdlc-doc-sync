import { readdirSync, statSync, type Dirent } from "node:fs";
import path from "node:path";
import { compareOrdinal } from "./sort";

function isExcludedFile(fileName: string): boolean {
  return (
    fileName.endsWith(".test.ts") ||
    fileName.endsWith(".spec.ts") ||
    fileName.endsWith(".d.ts")
  );
}

export function scanTypeScriptFiles(
  projectRoot: string = process.cwd(),
  sourceFolder?: string
): string[] {
  const sourceDirectory =
    sourceFolder !== undefined
      ? path.resolve(sourceFolder)
      : path.basename(path.resolve(projectRoot)) === "src"
        ? path.resolve(projectRoot)
        : path.join(path.resolve(projectRoot), "src");

  let sourceStats;
  try {
    sourceStats = statSync(sourceDirectory);
  } catch {
    throw new Error(`Source folder not found: ${sourceDirectory}`);
  }

  if (!sourceStats.isDirectory()) {
    throw new Error(`Source folder not found: ${sourceDirectory}`);
  }

  const files: string[] = [];

  function visit(directory: string): void {
    let entries: Dirent[];
    try {
      entries = readdirSync(directory, { withFileTypes: true });
    } catch {
      throw new Error(`Unable to read source folder: ${directory}`);
    }

    for (const entry of entries) {
      const entryPath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        if (entry.name !== "node_modules" && entry.name !== "__tests__") {
          visit(entryPath);
        }
      } else if (
        entry.isFile() &&
        entry.name.endsWith(".ts") &&
        !isExcludedFile(entry.name)
      ) {
        files.push(entryPath);
      }
    }
  }

  visit(sourceDirectory);
  return files.sort(compareOrdinal);
}

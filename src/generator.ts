import path from "node:path";
import type { ExportedItem, ParserResult } from "./parser";
import { compareOrdinal } from "./sort";

export function generateMarkdown(
  parserResults: ParserResult[],
  projectRoot: string = process.cwd()
): string {
  const sortedResults = [...parserResults].sort((left, right) =>
    compareOrdinal(
      relativePath(left.filePath, projectRoot),
      relativePath(right.filePath, projectRoot)
    )
  );
  const lines: string[] = ["# API Documentation", ""];
  const notFoundItems: string[] = [];
  const parseErrors: Array<{ filePath: string; messages: string[] }> = [];

  for (const result of sortedResults) {
    const relativeFilePath = relativePath(result.filePath, projectRoot);

    if (result.status === "parse-error") {
      parseErrors.push({
        filePath: relativeFilePath,
        messages: result.diagnostics.map(
          (diagnostic) => `Line ${diagnostic.line}: ${diagnostic.message}`
        ),
      });
      continue;
    }

    lines.push(`## ${relativeFilePath}`, "");

    const items = [...result.exportedItems].sort((left, right) => {
      const kindOrder: Record<ExportedItem["kind"], number> = {
        module: 0,
        function: 1,
        class: 2,
        interface: 3,
        type: 4,
      };
      if (kindOrder[left.kind] === kindOrder[right.kind]) {
        return compareOrdinal(left.name, right.name);
      }
      return kindOrder[left.kind] - kindOrder[right.kind];
    });

    if (items.length === 0) {
      lines.push("Not Found", "");
    }

    for (const item of items) {
      lines.push(`### ${itemKindLabel(item.kind)}: ${item.name}`, "");
      lines.push(`- Description: ${item.description}`, "");

      if (item.description === "Not Found") {
        notFoundItems.push(
          `${relativeFilePath} - ${itemKindLabel(item.kind)} ${item.name} description`
        );
      }

      if (item.kind === "module") {
        continue;
      }

      if (item.parameters.length === 0) {
        lines.push("- Parameters: Not Found", "");
      } else {
        lines.push("- Parameters:", "");
        for (const parameter of item.parameters) {
          lines.push(
            `  - ${parameter.name}: ${parameter.type}`,
            ""
          );
          if (parameter.type === "Not Found") {
            notFoundItems.push(
              `${relativeFilePath} - ${itemKindLabel(item.kind)} ${item.name} parameter ${parameter.name}`
            );
          }
        }
      }

      lines.push(`- Return type: ${item.returnType}`, "");

      if (item.returnType === "Not Found") {
        notFoundItems.push(
          `${relativeFilePath} - ${itemKindLabel(item.kind)} ${item.name} return type`
        );
      }
    }
  }

  lines.push("## Parse Errors", "");
  if (parseErrors.length === 0) {
    lines.push("None", "");
  } else {
    for (const parseError of parseErrors) {
      lines.push(`### ${parseError.filePath}`, "");
      for (const message of parseError.messages) {
        lines.push(`- ${message}`, "");
      }
    }
  }

  lines.push("## Not Found", "");
  const uniqueNotFoundItems = [...new Set(notFoundItems)].sort(compareOrdinal);
  if (uniqueNotFoundItems.length === 0) {
    lines.push("None", "");
  } else {
    for (const item of uniqueNotFoundItems) {
      lines.push(`- ${item}`, "");
    }
  }

  return `${lines.join("\n").trimEnd()}\n`;
}

function relativePath(filePath: string, projectRoot: string): string {
  const relative = path.relative(path.resolve(projectRoot), path.resolve(filePath));
  return relative.length === 0 ? path.basename(filePath) : relative.replaceAll(path.sep, "/");
}

function itemKindLabel(kind: ExportedItem["kind"]): string {
  switch (kind) {
    case "module":
      return "Module";
    case "function":
      return "Function";
    case "class":
      return "Class";
    case "interface":
      return "Interface";
    case "type":
      return "Type";
  }
}

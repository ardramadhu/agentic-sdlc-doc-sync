import path from "node:path";
import ts from "typescript";
import { compareOrdinal } from "./sort";

export type ParameterResult = {
  name: string;
  type: string;
};

export type ExportedFunction = {
  kind: "function";
  name: string;
  description: string;
  parameters: ParameterResult[];
  returnType: string;
};

export type ExportedClass = {
  kind: "class";
  name: string;
  description: string;
  parameters: ParameterResult[];
  returnType: string;
};

export type ExportedInterface = {
  kind: "interface";
  name: string;
  description: string;
  parameters: ParameterResult[];
  returnType: string;
};

export type ExportedType = {
  kind: "type";
  name: string;
  description: string;
  parameters: ParameterResult[];
  returnType: string;
};

export type ExportedItem =
  | ExportedFunction
  | ExportedClass
  | ExportedInterface
  | ExportedType;

export type ParseErrorDiagnostic = {
  line: number;
  message: string;
};

export type ParseOkResult = {
  status: "ok";
  filePath: string;
  exportedItems: ExportedItem[];
};

export type ParseErrorResult = {
  status: "parse-error";
  filePath: string;
  diagnostics: ParseErrorDiagnostic[];
};

export type ParserResult = ParseOkResult | ParseErrorResult;

function diagnosticMessage(diagnostic: ts.Diagnostic): string {
  return ts.flattenDiagnosticMessageText(diagnostic.messageText, " ");
}

function getLine(sourceFile: ts.SourceFile, diagnostic: ts.Diagnostic): number {
  if (diagnostic.start === undefined) {
    return 1;
  }
  return sourceFile.getLineAndCharacterOfPosition(diagnostic.start).line + 1;
}

function getDescription(declaration: ts.Node): string {
  const jsDocNodes = ts.getJSDocCommentsAndTags(declaration);
  for (const jsDocNode of jsDocNodes) {
    if (ts.isJSDoc(jsDocNode) && jsDocNode.comment !== undefined) {
      if (typeof jsDocNode.comment === "string") {
        const description = jsDocNode.comment.trim();
        if (description.length > 0) {
          return description;
        }
      } else {
        const description = jsDocNode.comment
          .map((part) => part.text)
          .join("")
          .trim();
        if (description.length > 0) {
          return description;
        }
      }
    }
  }
  return "Not Found";
}

function normalizeTypeAnnotation(typeNode: ts.TypeNode): string {
  return typeNode.getText().replace(/\s+/g, " ").trim();
}

function isExported(declaration: ts.Declaration): boolean {
  const modifiers = ts.canHaveModifiers(declaration)
    ? ts.getModifiers(declaration)
    : undefined;
  return (
    modifiers?.some(
      (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword
    ) === true
  );
}

function getParameters(
  declaration:
    | ts.FunctionDeclaration
    | ts.MethodDeclaration
    | ts.ConstructorDeclaration,
  sourceFile: ts.SourceFile
): ParameterResult[] {
  return declaration.parameters.map((parameter) => ({
    name: parameter.name.getText(sourceFile),
    type: parameter.type
      ? normalizeTypeAnnotation(parameter.type)
      : "Not Found",
  }));
}

function getReturnType(
  declaration: ts.FunctionDeclaration,
  sourceFile: ts.SourceFile
): string {
  if (declaration.type === undefined) {
    return "Not Found";
  }
  return normalizeTypeAnnotation(declaration.type);
}

export function parseTypeScriptFile(filePath: string): ParserResult {
  const absolutePath = path.resolve(filePath);
  const program = ts.createProgram({
    rootNames: [absolutePath],
    options: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.NodeNext,
      noResolve: true,
      noLib: true,
      skipLibCheck: true,
    },
  });
  const sourceFile = program.getSourceFile(absolutePath);

  if (sourceFile === undefined) {
    return {
      status: "parse-error",
      filePath: absolutePath,
      diagnostics: [
        {
          line: 1,
          message: "Unable to read or create source file",
        },
      ],
    };
  }

  const syntacticDiagnostics = program.getSyntacticDiagnostics(sourceFile);
  if (syntacticDiagnostics.length > 0) {
    return {
      status: "parse-error",
      filePath: absolutePath,
      diagnostics: syntacticDiagnostics
        .map((diagnostic) => ({
          line: getLine(sourceFile, diagnostic),
          message: diagnosticMessage(diagnostic),
        }))
        .sort((left, right) =>
          left.line === right.line
            ? compareOrdinal(left.message, right.message)
            : left.line - right.line
        ),
    };
  }

  program.getTypeChecker();
  const exportedItems: ExportedItem[] = [];

  sourceFile.forEachChild((node) => {
    if (!ts.isClassDeclaration(node) &&
        !ts.isFunctionDeclaration(node) &&
        !ts.isInterfaceDeclaration(node) &&
        !ts.isTypeAliasDeclaration(node)) {
      return;
    }
    if (!isExported(node)) {
      return;
    }
    const modifiers = ts.canHaveModifiers(node)
      ? ts.getModifiers(node)
      : undefined;
    const hasDefaultModifier =
      modifiers?.some(
        (modifier) => modifier.kind === ts.SyntaxKind.DefaultKeyword
      ) === true;
    const supportsUnnamedDefault =
      (ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node)) &&
      hasDefaultModifier;
    if (node.name === undefined && !supportsUnnamedDefault) {
      return;
    }

    const description = getDescription(node);
    const name = node.name === undefined ? "default" : node.name.text;

    if (ts.isFunctionDeclaration(node)) {
      exportedItems.push({
        kind: "function",
        name,
        description,
        parameters: getParameters(node, sourceFile),
        returnType: getReturnType(node, sourceFile),
      });
    } else if (ts.isClassDeclaration(node)) {
      exportedItems.push({
        kind: "class",
        name,
        description,
        parameters: [],
        returnType: "Not Found",
      });
    } else if (ts.isInterfaceDeclaration(node)) {
      exportedItems.push({
        kind: "interface",
        name,
        description,
        parameters: [],
        returnType: "Not Found",
      });
    } else {
      exportedItems.push({
        kind: "type",
        name,
        description,
        parameters: [],
        returnType: "Not Found",
      });
    }
  });

  const kindOrder: Record<ExportedItem["kind"], number> = {
    function: 0,
    class: 1,
    interface: 2,
    type: 3,
  };
  exportedItems.sort((left, right) =>
    kindOrder[left.kind] === kindOrder[right.kind]
      ? compareOrdinal(left.name, right.name)
      : kindOrder[left.kind] - kindOrder[right.kind]
  );

  return {
    status: "ok",
    filePath: absolutePath,
    exportedItems,
  };
}

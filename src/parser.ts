import path from "node:path";
import ts from "typescript";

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
  checker: ts.TypeChecker
): ParameterResult[] {
  return declaration.parameters.map((parameter) => ({
    name: parameter.name.getText(),
    type: parameter.type
      ? checker.typeToString(checker.getTypeFromTypeNode(parameter.type))
      : "Not Found",
  }));
}

function getReturnType(
  declaration: ts.FunctionDeclaration,
  checker: ts.TypeChecker
): string {
  if (declaration.type === undefined) {
    return "Not Found";
  }
  return checker.typeToString(checker.getTypeFromTypeNode(declaration.type));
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
            ? left.message.localeCompare(right.message)
            : left.line - right.line
        ),
    };
  }

  const checker = program.getTypeChecker();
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
    if (node.name === undefined) {
      return;
    }

    const description = getDescription(node);
    const name = node.name.text;

    if (ts.isFunctionDeclaration(node)) {
      exportedItems.push({
        kind: "function",
        name,
        description,
        parameters: getParameters(node, checker),
        returnType: getReturnType(node, checker),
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

  exportedItems.sort((left, right) =>
    left.kind === right.kind
      ? left.name.localeCompare(right.name)
      : left.kind.localeCompare(right.kind)
  );

  return {
    status: "ok",
    filePath: absolutePath,
    exportedItems,
  };
}

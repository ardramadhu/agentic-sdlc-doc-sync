# Specification only: the current Playwright configuration does not execute Gherkin files.
Feature: TypeScript API documentation synchronization
  The CLI scans TypeScript sources and creates deterministic Markdown documentation

  Scenario: Scan eligible TypeScript source files
    Given the source directory contains TypeScript files in nested folders
    And it also contains test files, declaration files, "__tests__", and "node_modules" entries
    When I run the documentation sync CLI
    Then eligible ".ts" files are scanned recursively
    And excluded files and directories are omitted from the generated documentation

  Scenario: Document exported functions
    Given a source file contains an exported function named "add"
    And the function has parameters, a return annotation, and a JSDoc description
    When I run the documentation sync CLI
    Then the Markdown documents "Function: add"
    And it includes the function description, parameter names and types, and return type

  Scenario: Document exported classes, interfaces, and types
    Given a source file contains an exported class, interface, and type alias
    When I run the documentation sync CLI
    Then the Markdown documents each declaration with its corresponding kind

  Scenario: Document exported nested and dotted namespaces
    Given a source file contains exported namespaces in nested and dotted forms
    And those namespaces contain exported and unexported declarations
    When I run the documentation sync CLI
    Then each exported namespace is documented with its qualified name
    And explicitly exported members are documented with qualified names
    And unexported namespace members are omitted

  Scenario: Preserve explicit source type annotations
    Given an exported function has a parameter type "Array<string | number>"
    And its return type is "Promise<{ id: number; name: string }>"
    When I run the documentation sync CLI
    Then the Markdown preserves those annotations with whitespace normalized

  Scenario: Mark missing annotations as Not Found
    Given an exported function has a parameter without a type annotation
    And the function has no explicit return type annotation
    When I run the documentation sync CLI
    Then the parameter type is documented as "Not Found"
    And the return type is documented as "Not Found"

  Scenario: Order generated documentation deterministically
    Given source files and exported names include mixed-case and non-ASCII values
    And exported declarations include modules, functions, classes, interfaces, and types
    When I run the documentation sync CLI repeatedly with unchanged sources
    Then file paths, item names, and Not Found summary entries use case-sensitive ordinal order
    And module items precede declarations while declaration kinds remain Function, Class, Interface, then Type
    And each run produces identical Markdown

  Scenario: Order syntax diagnostics deterministically
    Given a source file contains multiple syntax diagnostics on different lines
    And at least two diagnostics occur on the same line
    When the parser reports the diagnostics
    Then diagnostics are ordered by ascending line number
    And diagnostics on the same line are ordered by ordinal message text

  Scenario: Document named default-exported functions and classes
    Given a source file contains a named default-exported function and class
    When I run the documentation sync CLI
    Then each declaration is documented using its declared name
    And the function's explicit parameter and return annotations are preserved

  Scenario: Name unnamed default-exported functions and classes
    Given a source file contains an unnamed default-exported function and class
    When I run the documentation sync CLI
    Then each declaration is documented with the name "default"
    And the function's explicit parameter and return annotations are preserved

  Scenario: Exclude unsupported export expressions and re-exports
    Given a source file contains default values, a default arrow function, and export declarations
    When I run the documentation sync CLI
    Then those expressions, values, and re-exports do not appear as exported items

  Scenario: Generate the API Markdown report
    Given the source directory contains valid TypeScript files
    When I run the documentation sync CLI without an output path
    Then the report is written to "docs/api-docs.md"
    And it contains the API Documentation and Parse Errors sections
    And it contains a summary section with the exact heading "## Not Found"

  Scenario: Continue documenting valid files when another file has syntax errors
    Given the source directory contains a valid file and a file with syntax errors
    When I run the documentation sync CLI
    Then the valid file is documented
    And the invalid file is listed under Parse Errors with its diagnostics

  Scenario: Report a missing source directory
    Given the configured source directory does not exist
    When I run the documentation sync CLI
    Then a clear source-folder error is logged
    And the CLI exits with a non-zero status

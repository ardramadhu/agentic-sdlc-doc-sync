# CLI Interaction Mock-up

## UI Assessment

This application is a local command-line tool, not a graphical application. A CLI interaction mock-up is appropriate; no GUI wireframe is proposed.

The transcript below illustrates the current command and output shape. Angle-bracket values are placeholders, not captured test results.

## Default Run

```text
> npm run docs:sync

Summary: files scanned: <count>, files documented: <count>, parse errors: <count>, Not Found count: <count>
```

The report is generated at `docs/api-docs.md` by default.

## Custom Source and Output

```text
> npm run docs:sync -- src/custom docs/custom-api.md

Summary: files scanned: <count>, files documented: <count>, parse errors: <count>, Not Found count: <count>
```

The source folder and output path are optional command-line arguments. A relative output path is resolved from the project root.

## Missing Source Folder

```text
> npm run docs:sync -- missing-source

Source folder not found: <resolved-path-to-missing-source>
```

The command returns exit code `1` for the missing-source error. The path shown is a placeholder for the resolved local path.

## Generated Document Shape

```text
# API Documentation

## <relative-source-file>

### Module: Api

- Description: <description-or-Not-Found>

### Function: Api.getUser

- Description: <description-or-Not-Found>

- Parameters:
  - id: number

- Return type: User

### Function: <exported-function-name>

- Description: <description-or-Not-Found>

- Parameters:
  - <parameter-name>: <source-annotation-or-Not-Found>
  - message: "hello   world"
  - template: `Hello ${string}`

- Return type: <source-annotation-or-Not-Found>

## Parse Errors
...

## Not Found
...
```

The generated documentation preserves meaningful whitespace inside string and template
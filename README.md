# Excel to JSON Parser

A flexible Excel (.xlsx) to JSON converter that supports different reading modes and handles rich text formatting.

## Features

- ✅ **Multiple Reading Modes**: Vertical, Horizontal, and Raw
- ✅ **Rich Text Support**: Automatically extracts plain text from formatted cells
- ✅ **Password Protection**: Supports password-protected Excel files
- ✅ **Command Line Interface**: Easy to use from terminal
- ✅ **Programmatic API**: Import and use in your projects

## Installation

```bash
npm install xlsx-to-json-parser
```

## Usage

### Command Line Interface

```bash
# Vertical mode (first row as column headers)
node test2.js vertical

# Horizontal mode (first column as row keys)
node test2.js horizontal

# Raw mode (preserve original cell structure)
node test2.js raw
```

### Programmatic API

```javascript
import { parseExcel } from "./xlsx-parser.js";

// Vertical mapping example
const data = await parseExcel({
  path: "./your-file.xlsx",
  mode: "vertical",
  outputFile: "output.json", // optional
});
```

## Reading Modes

### 1. Vertical Mode (`"vertical"`)

First row becomes column headers, subsequent rows become data objects.

**Input Excel:**

```
| Name     | Age | City      |
|----------|-----|-----------|
| John     | 25  | New York  |
| Jane     | 30  | London    |
```

**Output JSON:**

```json
{
  "sheets": [
    {
      "name": "Sheet1",
      "data": [
        { "Name": "John", "Age": 25, "City": "New York" },
        { "Name": "Jane", "Age": 30, "City": "London" }
      ]
    }
  ]
}
```

### 2. Horizontal Mode (`"horizontal"`)

First column becomes keys, remaining columns become values.

**Input Excel:**

```
| Name     | John     | Jane     |
| Age      | 25       | 30       |
| City     | New York | London   |
```

**Output JSON:**

```json
{
  "sheets": [
    {
      "name": "Sheet1",
      "data": {
        "Name": ["John", "Jane"],
        "Age": [25, 30],
        "City": ["New York", "London"]
      }
    }
  ]
}
```

### 3. Raw Mode (`null` or `"raw"`)

Preserves the original cell structure with row and cell IDs.

**Output JSON:**

```json
{
  "sheets": [
    {
      "name": "Sheet1",
      "rows": [
        {
          "id": 1,
          "cells": [
            { "id": 1, "value": "Name" },
            { "id": 2, "value": "Age" }
          ]
        }
      ]
    }
  ]
}
```

## API Reference

### `parseExcel(options)`

**Parameters:**

- `options.path` (string, required): Path to the Excel file
- `options.password` (string, optional): Password for protected files
- `options.mode` (string, optional): Reading mode - `"vertical"`, `"horizontal"`, or `null`
- `options.outputFile` (string, optional): Path to save JSON output

**Returns:** Promise`<Object>` - Parsed JSON data

### Individual Functions

- `mapVertically(sheet)` - Convert sheet to vertical mapping
- `mapHorizontally(sheet)` - Convert sheet to horizontal mapping
- `cleanJsonDataRaw(data)` - Clean data while preserving structure
- `extractPlainText(value)` - Extract plain text from rich text objects

## Examples

See `example.js` for comprehensive usage examples.

## Rich Text Support

The parser automatically handles Excel rich text formatting and extracts plain text content, removing font styling, colors, and other formatting information.

## Error Handling

```javascript
try {
  const data = await parseExcel({ path: "./file.xlsx", mode: "vertical" });
  console.log(data);
} catch (error) {
  console.error("Parse error:", error.message);
}
```

## License

MIT

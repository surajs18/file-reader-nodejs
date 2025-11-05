# CSV Reader - TypeScript CSV Parser

A comprehensive, type-safe CSV parsing library for Node.js with TypeScript support. This library provides flexible CSV parsing with different output formats and advanced features.

## 🚀 Features

- **TypeScript Support**: Full type safety with comprehensive type definitions
- **Multiple Output Formats**: Vertical (row-based), Horizontal (column-based), and Raw formats
- **Data Type Detection**: Automatic conversion of strings to numbers, booleans, and null values
- **Flexible Configuration**: Custom delimiter, headers, and parsing options
- **Error Handling**: Comprehensive error handling with detailed error messages
- **Performance Optimized**: Efficient streaming-based parsing for large files
- **Metadata Support**: Additional information about processed data

## 📦 Installation

```bash
npm install csv-parser
npm install --save-dev typescript @types/node tsx
```

## 🏗️ Project Structure

```
csv-reader/
├── csv-parser.ts          # Main CSV parsing logic
├── types.ts               # TypeScript type definitions
├── index.ts               # Main export file
├── examples.ts            # Basic usage examples
├── examples-advanced.ts   # Advanced examples with all features
├── tsconfig.json          # TypeScript configuration
├── SampleVertical.csv     # Sample CSV file (vertical format)
├── SampleHorizontal.csv   # Sample CSV file (horizontal format)
└── README.md             # This file
```

## 🎯 Quick Start

### Basic Usage

```typescript
import { parseCSV } from "./csv-parser.js";

// Parse CSV with vertical mapping (most common)
const data = await parseCSV({
  path: "./data.csv",
  mode: "vertical",
  outputFile: "output.json", // Optional
});

console.log(data.data); // Parsed data
console.log(data.rowCount); // Number of rows
console.log(data.headers); // Column headers
```

### Import Types

```typescript
import type {
  ProcessedCSVData,
  VerticalProcessedData,
  ParseOptions,
} from "./types.js";
```

## 🔧 API Reference

### `parseCSV(options: ParseOptions): Promise<ProcessedCSVData>`

Main parsing function that processes CSV files according to specified options.

#### Parameters

```typescript
interface ParseOptions {
  path: string; // Path to CSV file
  mode?: "vertical" | "horizontal" | null; // Output format mode
  outputFile?: string; // Optional output file path
  delimiter?: string; // Custom delimiter (default: ",")
  headers?: string[] | boolean; // Custom headers or auto-detect
}
```

#### Return Value

```typescript
interface ProcessedCSVData {
  data: any[] | Record<string, any>; // Parsed data
  rowCount?: number; // Number of rows processed
  headers?: string[]; // Column headers
  metadata?: {
    // Additional metadata
    delimiter: string;
    hasHeaders: boolean;
    processedAt: Date;
  };
}
```

## 📊 Output Modes

### 1. Vertical Mode (Default)

Best for tabular data where each row represents a record.

**Input CSV:**

```csv
Name,Age,City
John,25,New York
Jane,30,London
```

**Output:**

```json
{
  "data": [
    { "Name": "John", "Age": 25, "City": "New York" },
    { "Name": "Jane", "Age": 30, "City": "London" }
  ],
  "rowCount": 2,
  "headers": ["Name", "Age", "City"]
}
```

### 2. Horizontal Mode

Best for key-value data where the first column contains keys.

**Input CSV:**

```csv
Name,John,Jane
Age,25,30
City,New York,London
```

**Output:**

```json
{
  "data": {
    "Age": { "John": 25, "Jane": 30 },
    "City": { "John": "New York", "Jane": "London" }
  },
  "rowCount": 2,
  "headers": ["Name", "John", "Jane"]
}
```

### 3. Raw Mode

Returns data as-is without special processing.

## 🛠️ Advanced Features

### Data Type Conversion

The parser automatically converts:

- Numeric strings to numbers (`"25"` → `25`)
- Boolean strings to booleans (`"true"` → `true`)
- Empty strings to null (`""` → `null`)

### Custom Headers

```typescript
const data = await parseCSV({
  path: "./data.csv",
  mode: "vertical",
  headers: ["Name", "Age", "Location"], // Custom column names
});
```

### Error Handling

```typescript
try {
  const data = await parseCSV({ path: "./data.csv", mode: "vertical" });
} catch (error) {
  console.error("Parsing failed:", error.message);
}
```

## 🏃‍♂️ Running Examples

### Basic Examples

```bash
npm run start:examples
```

### Advanced Examples

```bash
# All enhanced examples
npm run start:enhanced

# Performance testing
npm run start:performance

# Error handling examples
npm run start:errors

# Custom processing examples
npm run start:custom

# Run all examples
npm run start:all
```

### Development Scripts

```bash
# Type checking
npm run type-check

# Build TypeScript
npm run build

# Run development server
npm run dev
```

## 📝 Sample Files

The project includes sample CSV files:

**SampleVertical.csv** (Standard tabular format):

```csv
Name,Age,City
John,25,New York
Jane,30,London
```

**SampleHorizontal.csv** (Transposed format):

```csv
Name,John,Jane
Age,25,30
City,New York,London
```

## 🔍 Type Safety

Full TypeScript support with:

- Type guards for runtime type checking
- Comprehensive interface definitions
- Generic type parameters
- Strict null safety

```typescript
import type { VerticalProcessedData } from './types.js';

const data = await parseCSV({...}) as VerticalProcessedData;

// Type-safe access
if (data.data.length > 0) {
  const firstRow = data.data[0]; // TypeScript knows this is an object
}
```

## ⚡ Performance

- **Streaming**: Uses Node.js streams for memory-efficient processing
- **Type Conversion**: Optimized data type detection and conversion
- **Error Handling**: Fail-fast error detection with detailed messages

## 🧪 Testing

Run the examples to test functionality:

```bash
# Test all functionality
npm run start:all

# Test specific features
npm run start:performance
npm run start:errors
```

## 🤝 Usage Patterns

### 1. Simple Data Processing

```typescript
const data = await parseCSV({ path: "./data.csv", mode: "vertical" });
console.log(`Processed ${data.rowCount} rows`);
```

### 2. Data Transformation

```typescript
const result = (await parseCSV({
  path: "./data.csv",
  mode: "vertical",
})) as VerticalProcessedData;
const transformed = result.data.map((row) => ({
  ...row,
  fullName: `${row.firstName} ${row.lastName}`,
}));
```

### 3. Export to File

```typescript
await parseCSV({
  path: "./input.csv",
  mode: "vertical",
  outputFile: "./processed-data.json",
});
```

## 🚨 Error Handling

Common errors and solutions:

- **File not found**: Check file path and permissions
- **Invalid CSV format**: Verify delimiter and structure
- **Memory issues**: Use streaming for large files
- **Type conversion errors**: Check data consistency

## 📄 License

ISC License

## 👤 Author

suraj

---

## 🎯 Next Steps

1. Add support for Excel files (see xlsx-reader project)
2. Add streaming output for large datasets
3. Add data validation and schema support
4. Add CSV generation functionality

Enjoy using the CSV Reader! 🎉

import { parseExcel } from "./xlsx-parser.js";
import type {
  ProcessedExcelData,
  VerticalProcessedData,
  HorizontalProcessedData,
} from "./types.js";

// Example usage of the parseExcel function

async function examples(): Promise<void> {
  try {
    // Example 1: Vertical mapping (first row as headers)
    console.log("=== VERTICAL MAPPING EXAMPLE ===");
    const verticalData = (await parseExcel({
      path: "./Sample.xlsx",
      mode: "vertical",
      outputFile: "output-vertical.json",
    })) as VerticalProcessedData;

    if (
      verticalData.sheets &&
      verticalData.sheets[0] &&
      verticalData.sheets[0].data &&
      verticalData.sheets[0].data[0]
    ) {
      console.log("First item:", verticalData.sheets[0].data[0]);
    }

    // Example 2: Horizontal mapping (first column as keys)
    console.log("\n=== HORIZONTAL MAPPING EXAMPLE ===");
    const horizontalData = (await parseExcel({
      path: "./Sample.xlsx",
      mode: "horizontal",
      outputFile: "output-horizontal.json",
    })) as HorizontalProcessedData;

    if (
      horizontalData.sheets &&
      horizontalData.sheets[0] &&
      horizontalData.sheets[0].data
    ) {
      console.log(
        "Keys:",
        Object.keys(horizontalData.sheets[0].data).slice(0, 5)
      );
    }

    // Example 3: Raw format (no mapping)
    console.log("\n=== RAW FORMAT EXAMPLE ===");
    const rawData = (await parseExcel({
      path: "./Sample.xlsx",
      mode: null, // or "raw"
      outputFile: "output-raw.json",
    })) as ProcessedExcelData;

    if (
      rawData.sheets &&
      rawData.sheets[0] &&
      rawData.sheets[0].rows &&
      rawData.sheets[0].rows[0] &&
      rawData.sheets[0].rows[0].cells
    ) {
      console.log("First row cells:", rawData.sheets[0].rows[0].cells.length);
    }

    // Example 4: Just get data without writing to file
    console.log("\n=== GET DATA ONLY (NO FILE OUTPUT) ===");
    const dataOnly = (await parseExcel({
      path: "./Sample.xlsx",
      mode: "vertical",
      // No outputFile specified
    })) as VerticalProcessedData;

    if (dataOnly.sheets) {
      console.log(
        "Sheet names:",
        dataOnly.sheets.map((sheet) => sheet.name)
      );
    }
  } catch (error) {
    console.error("Error:", (error as Error).message);
  }
}

// Run examples
examples();

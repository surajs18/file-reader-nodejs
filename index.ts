import { parseCSV } from "./csv-parser.js";
import type {
  ProcessedCSVData,
  VerticalProcessedData,
  HorizontalProcessedData,
} from "./types.js";

// Example usage of the parseCSV function

async function examples(): Promise<void> {
  try {
    // Example 1: Vertical mapping (first row as headers - most common for CSV)
    console.log("=== VERTICAL MAPPING EXAMPLE ===");
    const verticalData = (await parseCSV({
      path: "./SampleVertical.csv",
      mode: "vertical",
      outputFile: "output-vertical.json",
    })) as VerticalProcessedData;

    if (verticalData.data && verticalData.data.length > 0) {
      console.log("✅ First item:", verticalData.data[0]);
      console.log("📊 Total rows:", verticalData.rowCount);
      console.log("📋 Headers:", verticalData.headers);
    }

    // Example 2: Horizontal mapping (first column as keys)
    console.log("\n=== HORIZONTAL MAPPING EXAMPLE ===");
    const horizontalData = (await parseCSV({
      path: "./SampleHorizontal.csv",
      mode: "horizontal",
      outputFile: "output-horizontal.json",
    })) as HorizontalProcessedData;

    if (horizontalData.data && typeof horizontalData.data === "object") {
      console.log("✅ Keys:", Object.keys(horizontalData.data).slice(0, 5));
      console.log("📊 Total keys:", Object.keys(horizontalData.data).length);
    }

    // Example 3: Raw format (no special processing)
    console.log("\n=== RAW FORMAT EXAMPLE ===");
    const rawData = (await parseCSV({
      path: "./SampleVertical.csv",
      mode: null,
      outputFile: "output-raw.json",
    })) as ProcessedCSVData;

    if (Array.isArray(rawData.data)) {
      console.log("✅ Raw data rows:", rawData.data.length);
      console.log("📋 Headers detected:", rawData.headers);
    }

    // Example 4: Just get data without writing to file
    console.log("\n=== GET DATA ONLY (NO FILE OUTPUT) ===");
    const dataOnly = (await parseCSV({
      path: "./SampleVertical.csv",
      mode: "vertical",
      // No outputFile specified
    })) as VerticalProcessedData;

    if (dataOnly.data) {
      console.log("✅ Data processed successfully");
      console.log("📊 Rows processed:", dataOnly.rowCount);
      console.log("🕒 Processed at:", dataOnly.metadata?.processedAt);
    }

    // Example 5: Custom delimiter and headers
    console.log("\n=== CUSTOM OPTIONS EXAMPLE ===");
    const customData = (await parseCSV({
      path: "./SampleVertical.csv",
      mode: "vertical",
      delimiter: ",", // Could be ";" or "|" etc.
      headers: true, // Auto-detect headers from first row
    })) as VerticalProcessedData;

    if (customData.data) {
      console.log("✅ Custom processing completed");
      console.log("⚙️ Delimiter used:", customData.metadata?.delimiter);
      console.log("📋 Has headers:", customData.metadata?.hasHeaders);
    }
  } catch (error) {
    console.error("❌ Error:", (error as Error).message);
  }
}

// Run examples
examples();

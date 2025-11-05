import { parseCSV } from "./csv-parser.js";
import type {
  ProcessedCSVData,
  VerticalProcessedData,
  HorizontalProcessedData,
  ParseOptions,
} from "./types.js";
import { existsSync } from "fs";

// Type guard functions for better type safety
function isVerticalData(data: ProcessedCSVData): data is VerticalProcessedData {
  return (
    Array.isArray(data.data) &&
    data.data.length > 0 &&
    typeof data.data[0] === "object"
  );
}

function isHorizontalData(
  data: ProcessedCSVData
): data is HorizontalProcessedData {
  return !Array.isArray(data.data) && typeof data.data === "object";
}

// Example configurations
const exampleConfigs: ParseOptions[] = [
  {
    path: "./SampleVertical.csv",
    mode: "vertical",
    outputFile: "output-vertical.json",
  },
  {
    path: "./SampleHorizontal.csv",
    mode: "horizontal",
    outputFile: "output-horizontal.json",
  },
  {
    path: "./SampleVertical.csv",
    mode: null,
    outputFile: "output-raw.json",
  },
  {
    path: "./SampleVertical.csv",
    mode: "vertical",
    delimiter: ",",
    headers: ["Name", "Age", "Location"], // Custom headers
  },
];

// Enhanced example with better type safety and error handling
async function enhancedExamples(): Promise<void> {
  console.log("🚀 Starting Enhanced CSV Parser Examples\n");

  for (const [index, config] of exampleConfigs.entries()) {
    console.log(
      `\n=== EXAMPLE ${index + 1}: ${
        config.mode?.toUpperCase() || "RAW"
      } MODE ===`
    );

    if (!existsSync(config.path)) {
      console.error(`❌ File not found: ${config.path}`);
      continue;
    }

    try {
      const result = await parseCSV(config);

      console.log(`✅ File processed: ${config.path}`);
      console.log(`📊 Mode: ${config.mode || "raw"}`);
      console.log(`🔢 Rows: ${result.rowCount}`);
      console.log(`📋 Headers: ${result.headers?.join(", ")}`);
      console.log(
        `🕒 Processed at: ${result.metadata?.processedAt?.toLocaleString()}`
      );

      if (isVerticalData(result)) {
        console.log(`📈 Sample data (first row):`, result.data[0]);
        console.log(
          `🔍 Column count: ${Object.keys(result.data[0] || {}).length}`
        );

        // Show data types detected
        if (result.data[0]) {
          const types = Object.entries(result.data[0]).map(
            ([key, value]) => `${key}: ${typeof value}`
          );
          console.log(`🏷️  Data types: ${types.join(", ")}`);
        }
      } else if (isHorizontalData(result)) {
        const keys = Object.keys(result.data);
        console.log(
          `🗝️  Keys found: ${keys.slice(0, 3).join(", ")}${
            keys.length > 3 ? "..." : ""
          }`
        );
        console.log(`📊 Total keys: ${keys.length}`);

        // Show sample horizontal data
        const firstKey = keys[0];
        if (firstKey) {
          console.log(`🔍 Sample entry (${firstKey}):`, result.data[firstKey]);
        }
      }

      if (config.outputFile) {
        console.log(`💾 Output written to: ${config.outputFile}`);
      }
    } catch (error) {
      console.error(
        `❌ Error processing ${config.path}:`,
        (error as Error).message
      );
    }
  }
}

// Performance testing example
async function performanceTest(): Promise<void> {
  console.log("\n🏃‍♂️ PERFORMANCE TEST");

  const startTime = performance.now();

  try {
    const result = await parseCSV({
      path: "./SampleVertical.csv",
      mode: "vertical",
    });

    const endTime = performance.now();
    const duration = endTime - startTime;

    console.log(`⚡ Parsing completed in: ${duration.toFixed(2)}ms`);
    console.log(`📊 Rows processed: ${result.rowCount}`);
    console.log(
      `⚡ Rate: ${((result.rowCount || 0) / (duration / 1000)).toFixed(
        0
      )} rows/second`
    );
  } catch (error) {
    console.error("❌ Performance test failed:", (error as Error).message);
  }
}

// Error handling examples
async function errorHandlingExamples(): Promise<void> {
  console.log("\n🛡️ ERROR HANDLING EXAMPLES");

  // Test 1: Non-existent file
  try {
    await parseCSV({ path: "./nonexistent.csv", mode: "vertical" });
  } catch (error) {
    console.log(
      "✅ Correctly caught non-existent file error:",
      (error as Error).message
    );
  }

  // Test 2: Invalid delimiter (this won't error but will show different results)
  try {
    const result = await parseCSV({
      path: "./SampleVertical.csv",
      mode: "vertical",
      delimiter: ";", // Wrong delimiter for comma-separated file
    });
    console.log("⚠️ Wrong delimiter used - Headers detected:", result.headers);
  } catch (error) {
    console.log("❌ Delimiter error:", (error as Error).message);
  }
}

// Custom data processing example
async function customProcessingExample(): Promise<void> {
  console.log("\n🔧 CUSTOM PROCESSING EXAMPLE");

  try {
    const result = (await parseCSV({
      path: "./SampleVertical.csv",
      mode: "vertical",
    })) as VerticalProcessedData;

    if (isVerticalData(result)) {
      // Custom processing: Add calculated fields
      const processedData = result.data.map((row) => ({
        ...row,
        ageGroup: (row.Age as number) >= 30 ? "Senior" : "Junior",
        fullInfo: `${row.Name} (${row.Age}) from ${row.City}`,
      }));

      console.log("✅ Custom processing completed");
      console.log("🔍 Sample processed row:", processedData[0]);
      console.log("📊 Added fields: ageGroup, fullInfo");
    }
  } catch (error) {
    console.error("❌ Custom processing failed:", (error as Error).message);
  }
}

// Main execution
async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const mode = args[0] || "basic";

  switch (mode) {
    case "enhanced":
      await enhancedExamples();
      break;
    case "performance":
      await performanceTest();
      break;
    case "errors":
      await errorHandlingExamples();
      break;
    case "custom":
      await customProcessingExample();
      break;
    case "all":
      await enhancedExamples();
      await performanceTest();
      await errorHandlingExamples();
      await customProcessingExample();
      break;
    default:
      console.log(
        "📋 Running basic examples... (use 'enhanced', 'performance', 'errors', 'custom', or 'all' for more examples)\n"
      );
      await enhancedExamples();
  }

  console.log("\n✅ All examples completed!");
  console.log(
    "\n💡 Usage: npx tsx examples-advanced.ts [enhanced|performance|errors|custom|all]"
  );
}

// Run main function
main().catch((error) => {
  console.error("💥 Fatal error:", error);
  process.exit(1);
});

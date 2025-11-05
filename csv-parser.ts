import csvParser from "csv-parser";
import { createReadStream, existsSync } from "fs";
import { writeFileSync } from "fs";
import type {
  ProcessedCSVData,
  VerticalProcessedData,
  HorizontalProcessedData,
  RawProcessedData,
  ParseOptions,
  CSVRow,
} from "./types.js";

// Function to validate file exists
const validateFile = (path: string): void => {
  if (!existsSync(path)) {
    throw new Error(`File not found: ${path}`);
  }
};

// Function to process data based on reading mode
const processData = (
  rawResults: CSVRow[],
  mode: "vertical" | "horizontal" | null,
  headers?: string[]
): ProcessedCSVData => {
  const metadata = {
    delimiter: ",", // Default, could be detected
    hasHeaders: headers ? headers.length > 0 : false,
    processedAt: new Date(),
  };

  switch (mode) {
    case "vertical":
      // Vertical mapping: Each row is an object with column headers as keys
      return {
        data: rawResults,
        rowCount: rawResults.length,
        headers:
          headers || (rawResults.length > 0 ? Object.keys(rawResults[0]) : []),
        metadata,
      } as VerticalProcessedData;

    case "horizontal":
      // Horizontal mapping: First column becomes keys, rest become values
      const horizontalData: Record<string, any> = {};
      rawResults.forEach((row) => {
        const keys = Object.keys(row);
        if (keys.length > 0) {
          const keyField = keys[0];
          const keyValue = row[keyField];

          // Create object without the key field
          const { [keyField]: _, ...restData } = row;
          horizontalData[keyValue] = restData;
        }
      });

      return {
        data: horizontalData,
        rowCount: rawResults.length,
        headers:
          headers || (rawResults.length > 0 ? Object.keys(rawResults[0]) : []),
        metadata,
      } as HorizontalProcessedData;

    default:
      // Raw format: Return data as-is
      return {
        data: rawResults,
        rowCount: rawResults.length,
        headers:
          headers || (rawResults.length > 0 ? Object.keys(rawResults[0]) : []),
        metadata,
      } as RawProcessedData;
  }
};

// Function to extract plain text and clean data
const cleanRowData = (row: CSVRow): CSVRow => {
  const cleanedRow: CSVRow = {};

  Object.entries(row).forEach(([key, value]) => {
    // Clean the key
    const cleanKey = key.trim();

    // Clean the value
    let cleanValue: any = value;
    if (typeof value === "string") {
      const trimmedValue = value.trim();

      // Try to convert numeric strings to numbers
      if (/^\d+$/.test(trimmedValue)) {
        cleanValue = parseInt(trimmedValue, 10);
      } else if (/^\d*\.\d+$/.test(trimmedValue)) {
        cleanValue = parseFloat(trimmedValue);
      } else {
        // Convert boolean strings
        const lowerValue = trimmedValue.toLowerCase();
        if (lowerValue === "true") {
          cleanValue = true;
        } else if (lowerValue === "false") {
          cleanValue = false;
        } else if (trimmedValue === "") {
          // Handle empty strings
          cleanValue = null;
        } else {
          cleanValue = trimmedValue;
        }
      }
    }

    cleanedRow[cleanKey] = cleanValue;
  });

  return cleanedRow;
};

/**
 * Parse a CSV file and convert it to JSON with different mapping modes
 * @param options - Configuration options
 * @param options.path - Path to the CSV file
 * @param options.mode - Reading mode: "vertical", "horizontal", or null for raw
 * @param options.outputFile - Output file path (optional)
 * @param options.delimiter - Custom delimiter (default: auto-detect)
 * @param options.headers - Custom headers or boolean to use first row as headers
 * @returns Promise with parsed CSV data
 */
export const parseCSV = async (
  options: ParseOptions
): Promise<ProcessedCSVData> => {
  const {
    path,
    mode = null,
    outputFile = null,
    delimiter = ",",
    headers = true,
  } = options;

  // Validate input
  validateFile(path);

  return new Promise<ProcessedCSVData>((resolve, reject) => {
    const results: CSVRow[] = [];
    let detectedHeaders: string[] = [];

    const stream = createReadStream(path)
      .pipe(
        csvParser({
          separator: delimiter,
          headers:
            headers === false ? false : headers === true ? undefined : headers,
        })
      )
      .on("headers", (headersList: string[]) => {
        detectedHeaders = headersList;
      })
      .on("data", (data: CSVRow) => {
        // Clean and process each row
        const cleanedData = cleanRowData(data);
        results.push(cleanedData);
      })
      .on("end", () => {
        try {
          // Process the data based on mode
          const processedData = processData(results, mode, detectedHeaders);

          // Write to file if outputFile is specified
          if (outputFile) {
            writeFileSync(
              outputFile,
              JSON.stringify(processedData, null, 2),
              "utf-8"
            );
            console.log(
              `✅ CSV data processed in "${
                mode || "raw"
              }" mode and written to ${outputFile}`
            );
          }

          resolve(processedData);
        } catch (error) {
          reject(error);
        }
      })
      .on("error", (error: Error) => {
        reject(new Error(`CSV parsing error: ${error.message}`));
      });

    // Handle stream errors
    stream.on("error", (error: Error) => {
      reject(new Error(`File reading error: ${error.message}`));
    });
  });
};

// Export utility functions for more granular control
export { processData, cleanRowData, validateFile };

// Export types
export type {
  ProcessedCSVData,
  VerticalProcessedData,
  HorizontalProcessedData,
  RawProcessedData,
  ParseOptions,
  CSVRow,
};

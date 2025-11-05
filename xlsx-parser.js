import xlsx from "xlsx-to-json-parser";
import fs from "fs";

// Function to extract text from RichTextFragment (fallback method)
const extractFromRichTextFragment = (fragment) => {
  if (!fragment || typeof fragment !== "object") return "";

  // Try various methods to get text from the fragment
  if (fragment._valueNode && fragment._valueNode.textContent) {
    return fragment._valueNode.textContent;
  }
  if (fragment._text) return fragment._text;
  if (fragment.text) return fragment.text;
  if (fragment.value) return fragment.value;

  return "";
};

// Function to extract plain text from complex cell values
const extractPlainText = (value) => {
  if (value === null || value === undefined) {
    return "";
  }

  // If it's already a simple string or number, return as is
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  // If it's a rich text object, try to extract the text
  if (typeof value === "object") {
    // Handle RichText objects - they have a text() method
    if (
      value._node &&
      Array.isArray(value._node) &&
      typeof value.text === "function"
    ) {
      return value.text();
    }

    // Handle RichText objects with _node arrays containing RichTextFragments (fallback)
    if (value._node && Array.isArray(value._node)) {
      return value._node
        .map((fragment) => extractFromRichTextFragment(fragment))
        .filter((text) => text.length > 0)
        .join("");
    }

    // Check for rich text fragments array
    if (value._richTextFragments && Array.isArray(value._richTextFragments)) {
      return value._richTextFragments
        .map((fragment) => extractFromRichTextFragment(fragment))
        .filter((text) => text.length > 0)
        .join("");
    }

    // Check if it has a text property
    if (value.text !== undefined) {
      return value.text;
    }

    // Check if it has _text property (internal property)
    if (value._text !== undefined) {
      return value._text;
    }

    // Check for value property
    if (value.value !== undefined) {
      return extractPlainText(value.value);
    }

    // Check for _value property
    if (value._value !== undefined) {
      return extractPlainText(value._value);
    }

    // If it's an array of rich text fragments, concatenate them
    if (Array.isArray(value)) {
      return value.map((item) => extractPlainText(item)).join("");
    }

    // Check all object properties for text content
    const textProps = [
      "text",
      "_text",
      "value",
      "_value",
      "content",
      "_content",
    ];
    for (const prop of textProps) {
      if (value[prop] !== undefined) {
        return extractPlainText(value[prop]);
      }
    }

    // Try to extract text from nested objects
    const keys = Object.keys(value);
    for (const key of keys) {
      if (typeof value[key] === "string" && value[key].length > 0) {
        return value[key];
      }
    }

    // If it has a toString method, use it
    if (
      typeof value.toString === "function" &&
      value.toString !== Object.prototype.toString
    ) {
      const stringified = value.toString();
      if (stringified !== "[object Object]") {
        return stringified;
      }
    }

    // For debugging unhandled cases, return a placeholder
    return "[Complex Object - Unable to extract text]";
  }

  return String(value);
};

// Function to map data vertically (first row as keys)
const mapVertically = (sheet) => {
  const cleanedRows = sheet.rows?.map((row) => ({
    id: row.id,
    cells: row.cells?.map((cell) => ({
      id: cell.id,
      value: extractPlainText(cell.value),
    })),
  }));

  if (!cleanedRows || cleanedRows.length === 0) return [];

  // Get the header row (first row)
  const headerRow = cleanedRows[0];
  const headers = headerRow.cells?.map((cell) => cell.value) || [];

  // Map remaining rows using headers as keys
  const mappedData = [];
  for (let i = 1; i < cleanedRows.length; i++) {
    const row = cleanedRows[i];
    const rowData = {};

    row.cells?.forEach((cell, index) => {
      const header = headers[index] || `Column_${cell.id}`;
      rowData[header] = cell.value;
    });

    mappedData.push(rowData);
  }

  return mappedData;
};

// Function to map data horizontally (first column as keys)
const mapHorizontally = (sheet) => {
  const cleanedRows = sheet.rows?.map((row) => ({
    id: row.id,
    cells: row.cells?.map((cell) => ({
      id: cell.id,
      value: extractPlainText(cell.value),
    })),
  }));

  if (!cleanedRows || cleanedRows.length === 0) return {};

  const mappedData = {};

  cleanedRows.forEach((row) => {
    if (row.cells && row.cells.length > 0) {
      // First cell is the key
      const key = row.cells[0].value || `Row_${row.id}`;

      // If there's only one other cell, use its value directly
      if (row.cells.length === 2) {
        mappedData[key] = row.cells[1].value;
      }
      // If there are multiple cells, create an array of values (excluding the first key cell)
      else if (row.cells.length > 2) {
        mappedData[key] = row.cells.slice(1).map((cell) => cell.value);
      }
      // If there's only the key cell, set value to empty string
      else {
        mappedData[key] = "";
      }
    }
  });

  return mappedData;
};

// Function to clean the JSON data to contain only plain text (raw format)
const cleanJsonDataRaw = (data) => {
  return {
    path: data.path,
    sheets: data.sheets?.map((sheet) => ({
      id: sheet.id,
      name: sheet.name,
      rows: sheet.rows?.map((row) => ({
        id: row.id,
        cells: row.cells?.map((cell) => ({
          id: cell.id,
          value: extractPlainText(cell.value),
        })),
      })),
    })),
  };
};

// Function to process data based on reading mode
const processData = (data, mode) => {
  switch (mode) {
    case "vertical":
      return {
        path: data.path,
        sheets: data.sheets?.map((sheet) => ({
          id: sheet.id,
          name: sheet.name,
          data: mapVertically(sheet),
        })),
      };

    case "horizontal":
      return {
        path: data.path,
        sheets: data.sheets?.map((sheet) => ({
          id: sheet.id,
          name: sheet.name,
          data: mapHorizontally(sheet),
        })),
      };

    default:
      return cleanJsonDataRaw(data);
  }
};

/**
 * Parse an Excel file and convert it to JSON
 * @param {Object} options - Configuration options
 * @param {string} options.path - Path to the Excel file
 * @param {string} [options.password] - Password for password-protected files
 * @param {string} [options.mode] - Reading mode: "vertical", "horizontal", or null for raw
 * @param {string} [options.outputFile] - Output file path (optional)
 * @returns {Object} Parsed JSON data
 */
export const parseExcel = async (options) => {
  const { path, password = "", mode = null, outputFile = null } = options;

  // Parse the Excel file
  const json = await xlsx.parse({ path, password });

  // Process the data based on mode
  const processedJson = processData(json, mode);

  // Write to file if outputFile is specified
  if (outputFile) {
    fs.writeFileSync(outputFile, JSON.stringify(processedJson, null, 2));
    console.log(
      `✅ Data processed in "${
        mode || "raw"
      }" mode and written to ${outputFile}`
    );
  }

  return processedJson;
};

// Export individual functions for more granular control
export {
  processData,
  mapVertically,
  mapHorizontally,
  cleanJsonDataRaw,
  extractPlainText,
};

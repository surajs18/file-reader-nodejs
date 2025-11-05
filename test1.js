import xlsx from "xlsx-to-json-parser";
import fs from "fs";

// const json = await xlsx.parse({
//   path: "./Rate_Sheet.xlsx",Tribal_Brew, items
//   password: "",
// });
const json = await xlsx.parse({
  path: "./items.xlsx",
  password: "",
});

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

// Function to clean the JSON data to contain only plain text
const cleanJsonData = (data) => {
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

// Extract text from rich objects before cleaning

// Clean the data to extract only plain text
const cleanedJson = cleanJsonData(json);

try {
  fs.writeFileSync("output.json", JSON.stringify(cleanedJson, null, 2));
  console.log("Clean JSON data (text-only) has been written to output.json");
} catch (error) {
  console.error("Error writing JSON:", error);
}

// Types for CSV parser

export interface ParseOptions {
  path: string;
  mode?: "vertical" | "horizontal" | null;
  outputFile?: string;
  delimiter?: string;
  headers?: string[] | boolean;
}

export interface ProcessedCSVData {
  data: any[] | Record<string, any>;
  rowCount?: number;
  headers?: string[];
  metadata?: {
    delimiter: string;
    hasHeaders: boolean;
    processedAt: Date;
  };
}

export interface VerticalProcessedData extends ProcessedCSVData {
  data: Record<string, any>[];
}

export interface HorizontalProcessedData extends ProcessedCSVData {
  data: Record<string, any>;
}

export interface RawProcessedData extends ProcessedCSVData {
  data: any[];
}

export interface CSVRow {
  [key: string]: any;
}

export interface CSVParserOptions {
  separator?: string;
  quote?: string;
  escape?: string;
  headers?: string[] | boolean;
  skipEmptyLines?: boolean;
  skipLinesWithError?: boolean;
}

// Re-export types from the library
export interface CellNode {
  id: number;
  value: any;
}

export interface RowNode {
  id: number;
  cells: CellNode[];
}

export interface SheetNode {
  id: number;
  name: string;
  rows: RowNode[];
}

export interface ParseResult {
  path: string;
  sheets: SheetNode[];
}

// Our processed types
export interface ProcessedCell {
  id: number;
  value: string | number | boolean;
}

export interface ProcessedRow {
  id: number;
  cells?: ProcessedCell[];
}

export interface ProcessedSheet {
  id: number;
  name: string;
  rows?: ProcessedRow[];
}

export interface ProcessedExcelData {
  path: string;
  sheets?: ProcessedSheet[];
}

export interface VerticalSheet {
  id: number;
  name: string;
  data: Record<string, any>[];
}

export interface HorizontalSheet {
  id: number;
  name: string;
  data: Record<string, any>;
}

export interface VerticalProcessedData {
  path: string;
  sheets?: VerticalSheet[];
}

export interface HorizontalProcessedData {
  path: string;
  sheets?: HorizontalSheet[];
}

export interface RichTextFragment {
  _valueNode?: { textContent?: string };
  _text?: string;
  text?: string;
  value?: any;
  toString?: () => string;
}

export interface RichTextValue {
  _node?: RichTextFragment[];
  _richTextFragments?: RichTextFragment[];
  text?: string | (() => string);
  _text?: string;
  value?: any;
  _value?: any;
  content?: any;
  _content?: any;
  toString?: () => string;
}

export interface ParseOptions {
  path: string;
  password?: string;
  mode?: "vertical" | "horizontal" | null;
  outputFile?: string;
}

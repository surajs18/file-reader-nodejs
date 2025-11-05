declare module "xlsx-to-json-parser" {
  interface CellNode {
    id: number;
    value: any;
  }

  interface RowNode {
    id: number;
    cells: CellNode[];
  }

  interface SheetNode {
    id: number;
    name: string;
    rows: RowNode[];
  }

  interface ParseResult {
    path: string;
    sheets: SheetNode[];
  }

  interface ParseOptions {
    path: string;
    password?: string;
  }

  interface XlsxToJsonParser {
    parse(options: ParseOptions): Promise<ParseResult>;
  }

  const xlsxToJsonParser: XlsxToJsonParser;
  export = xlsxToJsonParser;
}

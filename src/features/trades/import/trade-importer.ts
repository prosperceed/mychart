import Papa from "papaparse";
import type { Trade } from "../types/trade";
import { rowsToTrades, type ImportContext, type RowError } from "./build-trades";
import type { ColumnMapping, ImportMode } from "./mapping";

export interface ImportOutcome {
  trades: Trade[];
  errors: RowError[];
}

export interface TradeImporter<Input> {
  readonly source: Trade["source"];
  readonly label: string;
  load(input: Input, context: ImportContext): Promise<ImportOutcome>;
}

export interface ParsedCsv {
  headers: string[];
  rows: Array<Record<string, string>>;
  problems: string[];
}

export function parseCsv(text: string): ParsedCsv {
  const result = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (header) => header.trim(),
  });
  return {
    headers: (result.meta.fields ?? []).filter(Boolean),
    rows: result.data,
    problems: result.errors.slice(0, 5).map((error) => `Row ${(error.row ?? 0) + 2}: ${error.message}`),
  };
}

export interface CsvInput {
  csv: ParsedCsv;
  mode: ImportMode;
  mapping: ColumnMapping;
}

export const csvImporter: TradeImporter<CsvInput> = {
  source: "csv",
  label: "CSV file",
  load: async ({ csv, mode, mapping }, context) => rowsToTrades(mode, csv.rows, mapping, context),
};

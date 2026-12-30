"use client";

import { ArrowUpTrayIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { Segmented } from "@/features/chart/components/settings/setting-row";
import type { ImportMode } from "../../import/mapping";
import { parseCsv, type ParsedCsv } from "../../import/trade-importer";
import { Field } from "../field";

export interface UploadOptions {
  mode: ImportMode;
  timezone: "utc" | "local";
  defaultCurrency: string;
}

interface UploadStepProps {
  options: UploadOptions;
  onOptions: (options: UploadOptions) => void;
  onParsed: (csv: ParsedCsv, fileName: string) => void;
}

const MAX_BYTES = 5 * 1024 * 1024;

export function ImportUploadStep({ options, onOptions, onParsed }: UploadStepProps) {
  const [error, setError] = useState<string | null>(null);

  const read = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_BYTES) return setError("This file is over 5 MB. Split it into smaller files.");
    const csv = parseCsv(await file.text());
    if (csv.headers.length === 0 || csv.rows.length === 0) return setError("We could not find a header row and data in this file.");
    setError(null);
    onParsed(csv, file.name);
  };

  return (
    <div className="space-y-5 px-5 py-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Each row is">
          <Segmented<ImportMode>
            label="Row format"
            value={options.mode}
            onChange={(mode) => onOptions({ ...options, mode })}
            options={[
              { value: "trades", label: "A trade" },
              { value: "fills", label: "A fill" },
            ]}
          />
        </Field>
        <Field label="Times without a zone are">
          <Segmented<"utc" | "local">
            label="Time zone"
            value={options.timezone}
            onChange={(timezone) => onOptions({ ...options, timezone })}
            options={[
              { value: "utc", label: "UTC" },
              { value: "local", label: "Local" },
            ]}
          />
        </Field>
        <Field
          label="Quote currency"
          value={options.defaultCurrency}
          placeholder="From symbol"
          hint="Used when the file has no currency column"
          onChange={(event) => onOptions({ ...options, defaultCurrency: event.target.value.toUpperCase() })}
        />
      </div>
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border-strong px-6 py-10 text-center transition-colors hover:border-accent hover:bg-accent-tint/40">
        <ArrowUpTrayIcon className="h-6 w-6 text-fg-subtle" aria-hidden="true" />
        <span className="text-[0.875rem] font-medium">Choose a CSV file</span>
        <span className="text-[0.75rem] text-fg-muted">
          {options.mode === "trades"
            ? "One row per trade, with entry and optional exit."
            : "One row per fill. Fills are grouped into trades by symbol."}
        </span>
        <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(event) => void read(event.target.files?.[0])} />
      </label>
      {error ? <p role="alert" className="text-[0.75rem] text-danger">{error}</p> : null}
    </div>
  );
}

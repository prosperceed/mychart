"use client";

import { IMPORT_FIELDS, type ColumnMapping, type ImportMode } from "../../import/mapping";
import type { ParsedCsv } from "../../import/trade-importer";
import { inputClass } from "../field";

interface MappingStepProps {
  csv: ParsedCsv;
  mode: ImportMode;
  mapping: ColumnMapping;
  onChange: (mapping: ColumnMapping) => void;
}

export function ImportMappingStep({ csv, mode, mapping, onChange }: MappingStepProps) {
  const sample = csv.rows[0] ?? {};

  return (
    <div className="space-y-3 px-5 py-4">
      <p className="text-[0.8125rem] text-fg-muted">
        Match each field to a column in your file. We guessed from the headers. Fields marked with * are required.
      </p>
      {csv.problems.length > 0 ? (
        <ul className="rounded-xl bg-danger-tint px-3 py-2 text-[0.75rem] text-danger">
          {csv.problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      ) : null}
      <div className="divide-y divide-border rounded-xl border border-border">
        {IMPORT_FIELDS[mode].map((field) => {
          const column = mapping[field.key];
          return (
            <div key={field.key} className="grid grid-cols-[9rem_1fr_9rem] items-center gap-3 px-3 py-2">
              <span className="text-[0.8125rem]">
                {field.label}
                {field.required ? <span className="text-danger"> *</span> : null}
              </span>
              <select
                aria-label={`Column for ${field.label}`}
                aria-invalid={field.required && !column}
                value={column ?? ""}
                onChange={(event) => onChange({ ...mapping, [field.key]: event.target.value || null })}
                className={`${inputClass} h-8`}
              >
                <option value="">Not in this file</option>
                {csv.headers.map((header) => (
                  <option key={header} value={header}>
                    {header}
                  </option>
                ))}
              </select>
              <span className="truncate font-mono text-[0.6875rem] text-fg-subtle" title={column ? sample[column] : undefined}>
                {column ? sample[column] || "empty" : ""}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

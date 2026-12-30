"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DialogContent } from "@/components/ui/dialog";
import { useWorkspaceStore } from "@/features/chart/store/workspace-store";
import type { RowError } from "../../import/build-trades";
import { splitDuplicates } from "../../import/duplicates";
import { guessMapping, missingRequired, type ColumnMapping } from "../../import/mapping";
import { csvImporter, type ParsedCsv } from "../../import/trade-importer";
import { useTradeMutations, useTrades } from "../../hooks/use-trades";
import type { Trade } from "../../types/trade";
import { ImportMappingStep } from "./import-mapping-step";
import { ImportPreviewStep } from "./import-preview-step";
import { ImportUploadStep, type UploadOptions } from "./import-upload-step";

type Step =
  | { kind: "upload" }
  | { kind: "map"; csv: ParsedCsv; fileName: string; mapping: ColumnMapping }
  | { kind: "preview"; fresh: Trade[]; duplicates: Trade[]; errors: RowError[] }
  | { kind: "done"; imported: number };

export function ImportDialog({ accountId }: { accountId: string }) {
  const [step, setStep] = useState<Step>({ kind: "upload" });
  const [options, setOptions] = useState<UploadOptions>({ mode: "trades", timezone: "utc", defaultCurrency: "" });
  const existing = useTrades().data ?? [];
  const { saveTrades } = useTradeMutations();
  const openDialog = useWorkspaceStore((state) => state.openDialog);

  const buildPreview = async (csv: ParsedCsv, mapping: ColumnMapping) => {
    const outcome = await csvImporter.load(
      { csv, mode: options.mode, mapping },
      { accountId, timezone: options.timezone, defaultCurrency: options.defaultCurrency || null },
    );
    const { fresh, duplicates } = splitDuplicates(outcome.trades, existing);
    setStep({ kind: "preview", fresh, duplicates, errors: outcome.errors });
  };

  const missing = step.kind === "map" ? missingRequired(step.mapping, options.mode) : [];

  return (
    <DialogContent title="Import trades" description="Bring trades in from a broker or exchange CSV export." className="max-w-2xl">
      <div className="min-h-0 flex-1 overflow-y-auto">
        {step.kind === "upload" ? (
          <ImportUploadStep
            options={options}
            onOptions={setOptions}
            onParsed={(csv, fileName) => setStep({ kind: "map", csv, fileName, mapping: guessMapping(csv.headers, options.mode) })}
          />
        ) : null}
        {step.kind === "map" ? (
          <ImportMappingStep csv={step.csv} mode={options.mode} mapping={step.mapping} onChange={(mapping) => setStep({ ...step, mapping })} />
        ) : null}
        {step.kind === "preview" ? <ImportPreviewStep fresh={step.fresh} duplicates={step.duplicates} errors={step.errors} /> : null}
        {step.kind === "done" ? (
          <p className="px-5 py-10 text-center text-[0.875rem]">
            Imported {step.imported} {step.imported === 1 ? "trade" : "trades"}. They now appear in your trades and performance.
          </p>
        ) : null}
      </div>
      <div className="flex items-center gap-2 border-t border-border px-5 py-3">
        {step.kind === "map" ? (
          <span className="truncate text-[0.75rem] text-fg-subtle">
            {step.fileName} · {step.csv.rows.length} rows
            {missing.length ? ` · Still needed: ${missing.map((item) => item.label).join(", ")}` : ""}
          </span>
        ) : null}
        <span className="flex-1" />
        {step.kind === "map" || step.kind === "preview" ? (
          <Button variant="ghost" size="sm" onClick={() => setStep({ kind: "upload" })}>
            Start again
          </Button>
        ) : null}
        {step.kind === "map" ? (
          <Button size="sm" disabled={missing.length > 0} onClick={() => void buildPreview(step.csv, step.mapping)}>
            Check rows
          </Button>
        ) : null}
        {step.kind === "preview" ? (
          <Button
            size="sm"
            disabled={step.fresh.length === 0 || saveTrades.isPending}
            onClick={() => saveTrades.mutate(step.fresh, { onSuccess: () => setStep({ kind: "done", imported: step.fresh.length }) })}
          >
            Import {step.fresh.length} {step.fresh.length === 1 ? "trade" : "trades"}
          </Button>
        ) : null}
        {step.kind === "done" || step.kind === "upload" ? (
          <Button size="sm" variant={step.kind === "done" ? "primary" : "ghost"} onClick={() => openDialog(null)}>
            {step.kind === "done" ? "Done" : "Cancel"}
          </Button>
        ) : null}
      </div>
      {saveTrades.error ? <p className="px-5 pb-3 text-[0.75rem] text-danger">{saveTrades.error.message}</p> : null}
    </DialogContent>
  );
}

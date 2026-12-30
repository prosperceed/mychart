"use client";

import { useMutation } from "@tanstack/react-query";
import type { ReportRequest } from "../schemas/evidence.schema";
import { requestReport } from "./assistant-api";

export function useReport() {
  return useMutation({ mutationFn: (request: ReportRequest) => requestReport(request) });
}

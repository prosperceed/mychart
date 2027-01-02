"use client";

import { createContext, useContext, type ReactNode } from "react";

interface Viewer {
  displayName: string;
}

const ViewerContext = createContext<Viewer>({ displayName: "" });

export function ViewerProvider({ displayName, children }: Viewer & { children: ReactNode }) {
  return <ViewerContext.Provider value={{ displayName }}>{children}</ViewerContext.Provider>;
}

export function useViewer(): Viewer {
  return useContext(ViewerContext);
}

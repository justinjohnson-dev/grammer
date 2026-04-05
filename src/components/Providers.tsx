"use client";

import { ReactNode } from "react";
import { CostProvider } from "./CostTracker";

export default function Providers({ children }: { children: ReactNode }) {
  return <CostProvider>{children}</CostProvider>;
}

"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { startHomeMotion } from "@/lib/studio-home/motion";

/** Wraps the server-rendered home page and runs its animations while it is mounted. */
export function HomeMotion({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => startHomeMotion(ref.current!), []);
  return (
    // The engine adds "js", "still" and "flat" to this element after hydration.
    <div ref={ref} className={className} suppressHydrationWarning>
      {children}
    </div>
  );
}

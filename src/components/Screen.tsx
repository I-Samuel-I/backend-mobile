import type { ReactNode } from "react";

export default function Screen({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <main id="main-content" className={`screen ${className}`}>{children}</main>;
}

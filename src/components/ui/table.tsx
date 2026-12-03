import type { ComponentProps, ReactNode } from "react";

export function Table({ className = "", ...props }: ComponentProps<"table">) { return <table className={`goalstats-table ${className}`.trim()} {...props} />; }
export function TableScroll({ label, children, numeric = true }: { label: string; children: ReactNode; numeric?: boolean }) {
  return <div className="evaluation-table-scroll" role="region" aria-label={label} tabIndex={0} data-numeric={numeric}>{children}</div>;
}

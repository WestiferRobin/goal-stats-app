import type { ReactNode } from "react";

/** Presentation only. Controllers remain feature-owned; this never supplies a main landmark. */
export function FeatureWorkspace({ children, sidebar, label }: { children: ReactNode; sidebar?: ReactNode; label: string }) {
  return <section aria-label={label} className={`feature-workspace${sidebar ? " feature-workspace-with-sidebar" : ""}`}>
    <div className="workspace-content">{children}</div>
    {sidebar && <aside aria-label={`${label} context`} className="workspace-sidebar">{sidebar}</aside>}
  </section>;
}

/** Opt-in bounded desktop reader. At tablet/mobile it returns to natural page scrolling. */
export function WorkspacePanel({ children, label, scroll = false }: { children: ReactNode; label: string; scroll?: boolean }) {
  return <section aria-label={label} tabIndex={scroll ? 0 : undefined} className={`workspace-panel${scroll ? " workspace-scroll" : ""}`}>{children}</section>;
}

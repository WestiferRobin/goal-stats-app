"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

export type WorkspaceSection = { id: string; label: string; content: ReactNode; decoration?: ReactNode; description?: string; hashes?: readonly string[] };
type Props = {
  label: string;
  sections: readonly WorkspaceSection[];
  defaultSection?: string;
  orientation?: "horizontal" | "vertical";
  navigationTitle?: string;
  navigationNote?: string;
  navigationFooter?: ReactNode;
  contentFooter?: ReactNode;
  nextLabel?: string;
  syncHash?: boolean;
};
function subscribeHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}
const emptyHash = () => "";
const browserHash = () => window.location.hash;

/** Panels remain mounted. Server-rendered content stays in ReactNode slots;
 * selection, optional fragment navigation and reading controls never fetch or mutate.
 */
export function SectionNavigation({ label, sections, defaultSection, orientation = "horizontal", navigationTitle, navigationNote, navigationFooter, contentFooter, nextLabel, syncHash = false }: Props) {
  const prefix = useId();
  const hash = useSyncExternalStore(subscribeHash, syncHash ? browserHash : emptyHash, emptyHash);
  const [selection, setSelection] = useState({ id: defaultSection ?? sections[0]?.id, hash: "" });
  const hashSection = sections.find(section => `#${section.id}` === hash || section.hashes?.some(alias => `#${alias}` === hash));
  const selected = selection.hash !== hash && hashSection ? hashSection.id : selection.id;
  const active = sections.some(section => section.id === selected) ? selected : sections[0]?.id;
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const reveal = (fragment: string) => {
    const target = document.getElementById(fragment.slice(1)) ?? root.current?.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])');
    if (target) { target.tabIndex = -1; target.focus({ preventScroll: true }); target.scrollIntoView({ block: "nearest" }); }
  };
  useEffect(() => {
    if (!syncHash || !hashSection || hashSection.id !== active) return;
    const frame = requestAnimationFrame(() => reveal(hash));
    return () => cancelAnimationFrame(frame);
  }, [hash, active, hashSection, syncHash]);
  useEffect(() => {
    if (!syncHash) return;
    function followFragment(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest?.('a[href^="#"]');
      const fragment = link?.getAttribute("href");
      const section = sections.find(item => `#${item.id}` === fragment || item.hashes?.some(alias => `#${alias}` === fragment));
      if (!section || !fragment) return;
      event.preventDefault();
      if (window.location.hash !== fragment) { window.history.pushState(null, "", fragment); window.dispatchEvent(new HashChangeEvent("hashchange")); }
      setSelection({ id: section.id, hash: fragment });
      requestAnimationFrame(() => reveal(fragment));
    }
    document.addEventListener("click", followFragment);
    return () => document.removeEventListener("click", followFragment);
  }, [sections, syncHash]);
  function select(index: number, focus = false) {
    setSelection({ id: sections[index].id, hash });
    if (focus) tabs.current[index]?.focus();
  }
  return <div ref={root} className="section-workspace" data-orientation={orientation}>
    <noscript><style>{`.section-navigation{display:none!important}.section-panel[hidden]{display:block!important}.section-panels{display:block!important}.section-workspace{display:block!important}`}</style></noscript>
    <div className="section-navigation-container">
      {navigationTitle && <p className="information-eyebrow">{navigationTitle}</p>}
      <div role="tablist" aria-label={label} aria-orientation={orientation} className="section-navigation">
        {sections.map((section, index) => <button key={section.id} type="button" role="tab" ref={node => { tabs.current[index] = node; }}
          id={`${prefix}-tab-${section.id}`} aria-controls={`${prefix}-panel-${section.id}`} aria-label={section.label}
          aria-selected={active === section.id} tabIndex={active === section.id ? 0 : -1}
          onClick={() => select(index)} onKeyDown={event => {
            const previous = orientation === "vertical" ? "ArrowUp" : "ArrowLeft", next = orientation === "vertical" ? "ArrowDown" : "ArrowRight";
            let target: number;
            if (event.key === "Home") target = 0;
            else if (event.key === "End") target = sections.length - 1;
            else if (event.key === previous) target = (index + sections.length - 1) % sections.length;
            else if (event.key === next) target = (index + 1) % sections.length;
            else return;
            event.preventDefault(); select(target, true);
          }}>{section.decoration}<span>{section.label}{section.description && <small>{section.description}</small>}</span></button>)}
      </div>
      {navigationNote && <p className="navigation-note">{navigationNote}</p>}
      {navigationFooter}
    </div>
    <div className="section-panels">{sections.map((section, index) => <div key={section.id} role="tabpanel"
      id={`${prefix}-panel-${section.id}`} aria-labelledby={`${prefix}-tab-${section.id}`} hidden={active !== section.id} tabIndex={0} className="section-panel">
      {section.content}
      {nextLabel && <div className="section-reading-controls"><button type="button" onClick={() => select((index + 1) % sections.length, true)}>{nextLabel}: {sections[(index + 1) % sections.length].label} →</button></div>}
    </div>)}{contentFooter}</div>
  </div>;
}

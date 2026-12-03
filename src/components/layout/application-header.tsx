"use client";

import Image from "next/image";
import Link from "next/link";
import ViewNavigation from "@/components/view-navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";

/** Gold Team can compose verified account controls here without changing football state. */
export function ApplicationHeader({ currentPath, accountControls }: { currentPath: string; accountControls?: ReactNode }) {
  const header = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const element = header.current;
    if (!element) return;
    const style = document.documentElement.style;
    const property = "--application-header-height";
    const previous = style.getPropertyValue(property);
    const measure = () => style.setProperty(property, `${element.getBoundingClientRect().height}px`);
    measure();
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    observer?.observe(element);
    return () => {
      observer?.disconnect();
      if (previous) style.setProperty(property, previous);
      else style.removeProperty(property);
    };
  }, []);
  return <header ref={header} className="application-header"><a className="skip-link" href="#main-content">Skip to content</a><Link href="/" className="brand-link" aria-label="Goal Stats"><Image src="/images/goalstats-flaming-ball.svg" width={44} height={48} alt="" priority />GoalStats</Link><ViewNavigation currentPath={currentPath} />{accountControls && <div className="account-controls">{accountControls}</div>}</header>;
}

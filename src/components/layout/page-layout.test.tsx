import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { PageLayout } from "./page-layout";

beforeEach(() => { vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} }); });

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it("composes one main landmark, current navigation and shared footer without identity requests", () => {
  const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
  render(<PageLayout currentPath="/matches" variant="matches"><h1>Match scenario</h1></PageLayout>);
  expect(screen.getAllByRole("main")).toHaveLength(1);
  expect(screen.getAllByRole("banner")).toHaveLength(1);
  const nav = within(screen.getByRole("navigation", { name: "Product views" }));
  expect(nav.getAllByRole("link")).toHaveLength(8);
  expect(nav.getByRole("link", { name: "Matches" }).getAttribute("aria-current")).toBe("page");
  expect(within(screen.getByRole("contentinfo")).getAllByRole("link").map(a=>a.getAttribute("href"))).toEqual(["/about", "/blog", "/project"]);
  expect(fetch).not.toHaveBeenCalled();
  expect(screen.queryByText("Sign in")).toBeNull();
});
it("accepts externally owned account controls without changing feature children", () => {
  render(<PageLayout currentPath="/teams" accountControls={<button>Gold-owned account control</button>}><h1>Teams</h1></PageLayout>);
  expect(within(screen.getByRole("banner")).getByRole("button")).toBeTruthy();
  expect(within(screen.getByRole("main")).getByRole("heading", {name:"Teams"})).toBeTruthy();
});

it("measures wrapped header height, observes resizing and restores clearance on cleanup", () => {
  let resize: (() => void) | undefined;
  const disconnect = vi.fn(), observe = vi.fn();
  vi.stubGlobal("ResizeObserver", class { constructor(callback: () => void) { resize = callback; } observe = observe; disconnect = disconnect; });
  let height = 82;
  const geometry = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(() => ({height}) as DOMRect);
  document.documentElement.style.setProperty("--application-header-height", "91px");
  const { unmount } = render(<PageLayout currentPath="/teams" accountControls={<button>Representative wrapped account control</button>}><h1>Teams</h1></PageLayout>);
  expect(observe).toHaveBeenCalledWith(screen.getByRole("banner"));
  expect(document.documentElement.style.getPropertyValue("--application-header-height")).toBe("82px");
  height = 180; resize!();
  expect(document.documentElement.style.getPropertyValue("--application-header-height")).toBe("180px");
  expect(within(screen.getByRole("banner")).getByRole("button")).toBeTruthy();
  unmount(); expect(disconnect).toHaveBeenCalledOnce();
  expect(document.documentElement.style.getPropertyValue("--application-header-height")).toBe("91px");
  document.documentElement.style.removeProperty("--application-header-height"); geometry.mockRestore();
});

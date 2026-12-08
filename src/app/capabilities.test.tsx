import React from "react";
import { createHash } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import About from "./about/page";
import Blog from "./blog/page";
import Project from "./project/page";
import historicalDeliverables from "@/features/project/phase-one-deliverables.json";
import deliverables from "@/features/project/phase-two-deliverables.json";
vi.mock("@/features/auth/components/account-controls", () => ({ AccountControls: () => null }));
afterEach(cleanup);
const approvedReflectionHashes: Record<string, string> = {
  "Esteban Naranjo": "aa56f4778d6aee1b337926cc215c4398c2782ccb420cb4b642054b60d9c83591",
  "Nikita Bordbar": "b140c1a9bbbaea8d2abd52f76da0d1c5b45aace0d29e16c8740613984e96e72a",
  "Wesley Webb": "8202a39dc0a7293bb3ba49245019b2dd7b058fbcd5d7b145bec256af06d80528",
  "Mehla Abebe": "62510c9cba6f83dd5338b0df9870d80899e51bd0d8c7133588e1d51133994a29"
};

it("Blog preserves all four approved final reflections verbatim and their authors", () => {
 render(<Blog />);
 expect(screen.getAllByRole("article", {hidden:true})).toHaveLength(4);
 for (const [name, hash] of Object.entries(approvedReflectionHashes)) {
  fireEvent.click(screen.getByRole("tab", {name}));
  const article=screen.getByRole("article");
  expect(within(article).getByRole("heading",{name})).toBeTruthy();
  const text=Array.from(article.querySelectorAll("p")).slice(1).map(p=>p.textContent).join("\n");
  expect(createHash("sha256").update(text).digest("hex")).toBe(hash);
 }
});
it("About preserves the same complete reflections and Phase 2 account scope", () => {
 render(<About />);
 for(const [name,hash] of Object.entries(approvedReflectionHashes)) {
  expect(screen.getByRole("img",{name})).toBeTruthy();
  const region=screen.getByRole("region",{name:`${name} in their own words`,hidden:true});
  const text=Array.from(region.querySelectorAll("p")).slice(1).map(p=>p.textContent).join("\n");
  expect(createHash("sha256").update(text).digest("hex")).toBe(hash);
 }
 fireEvent.click(screen.getByRole("tab",{name:"Mission & value"}));
 expect(screen.getByRole("heading",{name:"Our Mission"})).toBeTruthy();
 fireEvent.click(screen.getByRole("tab",{name:"Phase 2 & future direction"}));
 expect(screen.getByRole("tabpanel").textContent).toContain("Phase 2 introduces user authentication and account-specific saved scenarios and predictions.");
});
it("Project links twelve PDFs in separate historical and current archives", () => {
 const {container}=render(<Project/>);
 fireEvent.click(screen.getByRole("tab",{name:"Deliverables & credits"}));
 const region=screen.getByRole("region",{name:"Phase 2 Deliverables"});
 expect(region.id).toBe("phase-2-deliverables");
 expect(deliverables).toHaveLength(6);
 for(const item of deliverables){
  expect(within(region).getByRole("link",{name:`${item.title} — PDF`}).getAttribute("href")).toBe(item.pdf);

 }
 const historical=screen.getByRole("region",{name:"Phase 1 Deliverables"});
 expect(historicalDeliverables).toHaveLength(6);
 for(const item of historicalDeliverables) expect(within(historical).getByRole("link",{name:`${item.title} — PDF`}).getAttribute("href")).toBe(item.pdf);
 expect(container.querySelector('a[href*="drive.google.com"],a[href*="docs.google.com"]')).toBeNull();
 fireEvent.click(screen.getByRole("tab",{name:"Data model & ER diagram"}));
 expect(screen.getByRole("img",{name:/all 13 application tables/})).toBeTruthy();
 fireEvent.click(screen.getByRole("tab",{name:"Status & goals"}));
 expect(screen.getByRole("tabpanel").textContent).toContain("Production registration, login, session persistence, authenticated workspaces, saving and reopening records through a separate login, and logout were verified on December 7, 2026.");
});
it("Blog next-author controls retain keyboard focus",()=>{
 render(<Blog/>);
 for(const name of ["Nikita Bordbar","Wesley Webb","Mehla Abebe","Esteban Naranjo"]){
  fireEvent.click(screen.getByRole("button",{name:`Next author: ${name} →`}));
  expect(document.activeElement).toBe(screen.getByRole("tab",{name}));
 }
});

import React from "react";
import { createHash } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import About from "./about/page";
import Blog from "./blog/page";
import Project from "./project/page";
vi.mock("@/features/auth/components/account-controls", () => ({
  AccountControls: () => null,
}));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
for (const [name, Component] of [["About",About],["Project",Project]] as const) {
 it(`${name} describes implemented features and research limitations`, () => {
  const {container}=render(<Component/>);const text=container.textContent!;
  for(const feature of ["FIFA rankings","O/D/F","Monte Carlo","retrospective","Backtesting","hypothetical"]) expect(text).toContain(feature);
  expect(text).toContain("not validated prospective forecasts");expect(text).toContain("does not currently produce validated accuracy");
  expect(text).not.toContain("are not available");expect(text).not.toContain("execution are future work");
  expect(screen.getAllByRole("link").length).toBeGreaterThan(0);
  expect(text).toContain("Phase 1");
 });
}

it("Blog preserves all four author reflections and static shared navigation", () => {
  const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
  render(<Blog />);
  expect(screen.getByRole("heading", { level: 1, name: "Behind the build" })).toBeTruthy();
  expect(screen.getAllByRole("article", { hidden: true })).toHaveLength(4);
  for (const author of ["Esteban Naranjo", "Wesley Webb", "Nikita Bordbar", "Mehla Abebe"]) {
    fireEvent.click(screen.getByRole("tab", { name: author }));
    const article = screen.getByRole("heading", { name: author }).closest("article")!;
    const paragraphs = article.querySelectorAll("p");
    const completeText=Array.from(paragraphs).map(p=>p.textContent!.replace(/\s+/g," ").trim()).join("\n");
    expect(createHash("sha256").update(completeText).digest("hex")).toBe(reflectionHashes[author]);
    expect(paragraphs.length).toBeGreaterThanOrEqual(2);
    expect(paragraphs[0].textContent?.trim()).toBeTruthy();
    expect(Array.from(paragraphs).slice(1).map(p => p.textContent).join(" ").trim()).toBeTruthy();
  }
  expect(screen.getAllByRole("main")).toHaveLength(1);
  const nav = within(screen.getByRole("navigation", { name: "Product views" }));
  expect(nav.getAllByRole("link")).toHaveLength(8);
  expect(nav.getByRole("link", { name: "Blog" }).getAttribute("aria-current")).toBe("page");
  expect(within(screen.getByRole("contentinfo")).getByRole("link", { name: "Project" }).getAttribute("href")).toBe("/project");
  expect(fetch).not.toHaveBeenCalled();
});

it("Project preserves its documentation sections, usage steps and database explanation", () => {
  const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
  render(<Project />);
  fireEvent.click(screen.getByText("Project background and production architecture"));
  for (const name of [
    "Project Overview", "Production Architecture & Historical Catalog", "How Goal Stats Works",
    "How to Use Goal Stats", "Database Design", "ER Diagram & Normalization",
    "Database Relationships & Normalization", "Technology Stack & Implementation",
    "Phase 1 Deliverables", "Original Development & AI Assistance",
    "Current Progress & Next Steps", "Project Goals & Expected Outcomes",
  ]) {
    selectProjectHeading(name);
    expect(screen.getByRole("heading", { name })).toBeTruthy();
  }
  selectProjectHeading("How to Use Goal Stats");
  const guide = screen.getByRole("heading", { name: "How to Use Goal Stats" }).closest("section")!;
  expect(within(guide).getAllByRole("listitem")).toHaveLength(10);
  for (const step of within(guide).getAllByRole("listitem")) expect(step.textContent?.trim()).toBeTruthy();
  selectProjectHeading("Database Design");
  for (const name of ["Teams", "Competitions", "Matches", "Scenarios", "Predictions"]) {
    expect(screen.getByRole("heading", { level: 4, name })).toBeTruthy();
  }
  expect(screen.getByText(/Browser → Next.js API proxy → Flask → SQLAlchemy → PostgreSQL/)).toBeTruthy();
  selectProjectHeading("Technology Stack & Implementation");
  const technology = screen.getByRole("heading", { name: "Technology Stack & Implementation" }).closest("section")!;
  for (const name of ["Next.js", "React", "TypeScript", "Tailwind CSS", "Flask", "SQLAlchemy", "PostgreSQL"]) {
    expect(technology.textContent).toContain(name);
  }
  selectProjectHeading("Original Development & AI Assistance");
  const credits = screen.getByRole("heading", { name: "Original Development & AI Assistance" }).closest("section")!;
  for (const name of ["Team Squared", "RoadToTheFinal", "ChatGPT", "Codex"]) expect(credits.textContent).toContain(name);
  expect(fetch).not.toHaveBeenCalled();
});

it("Project preserves diagram, deliverable, internal navigation and external credit destinations", () => {
  render(<Project />);
  selectProjectHeading("Database Design");
  expect(screen.getByRole("img", { name: "Goal Stats Phase 1 Entity Relationship Diagram" })).toBeTruthy();
  for (const [name, href] of [
    ["Open full-size ER diagram", "/images/goal-stats-er-diagram.png"],
    ["View Phase 1 Deliverables", "#phase-1-deliverables"],
    ["Presentation", "/deliverables/goal-stats-phase1-presentation.pptx"],
    ["Database Product Overview & Instructions", "/deliverables/product-overview-instructions.pdf"],
    ["Source Code & Executable", "/deliverables/source-code-executable.pdf"],
    ["Database Product Document", "/deliverables/database-product-document.pdf"],
    ["About Page", "/about"], ["Launch Goal Stats", "/"],
    ["https://github.com/Estebansito1/RoadToTheFinal", "https://github.com/Estebansito1/RoadToTheFinal"],
  ]) {
    if (name === "Open full-size ER diagram") selectProjectHeading("Database Design");
    else selectProjectHeading("Phase 1 Deliverables");
    expect(screen.getByRole("link", { name }).getAttribute("href")).toBe(href);
  }
  const deliverables = screen.getByRole("region", { name: "Phase 1 Deliverables" });
  expect(deliverables.id).toBe("phase-1-deliverables");
  expect(within(deliverables).getByRole("link", { name: "Blog" }).getAttribute("href")).toBe("/blog");
  expect(screen.getByRole("link", { name: "Presentation" }).getAttribute("download")).toBe("goal-stats-phase1-presentation.pptx");
});

const projectGroups = [
 ["Overview", "Project Overview", "Production Architecture & Historical Catalog"],
 ["Usage guide", "How Goal Stats Works", "How to Use Goal Stats"],
 ["Data model & ER diagram", "Database Design", "ER Diagram & Normalization", "Database Relationships & Normalization"],
 ["Technology", "Technology Stack & Implementation"],
 ["Deliverables & credits", "Phase 1 Deliverables", "Original Development & AI Assistance"],
 ["Status & goals", "Current Progress & Next Steps", "Project Goals & Expected Outcomes"],
];
function selectProjectHeading(heading: string) {
 const group = projectGroups.find(group => group.slice(1).includes(heading))!;
 fireEvent.click(screen.getByRole("tab", {name: group[0]}));
}

it("About exposes all portraits, complete author reflections and keyboard-selected information without fetching", () => {
 const fetch=vi.fn();vi.stubGlobal("fetch",fetch);render(<About/>);
 for(const author of ["Esteban Naranjo","Nikita Bordbar","Wesley Webb","Mehla Abebe"]){
  expect(screen.getByRole("img",{name:author}).getAttribute("src")).toContain("team");
  const disclosure=screen.getByText(`: ${author}`).closest("details")!;
  fireEvent.click(disclosure.querySelector("summary")!);
  expect(disclosure.open).toBe(true);
  const completeReflection=Array.from(disclosure.querySelectorAll(".biography-copy p")).slice(1).map(p=>p.textContent!.replace(/\s+/g," ").trim()).join("\n");
  expect(createHash("sha256").update(completeReflection).digest("hex")).toBe(reflectionBodyHashes[author]);
  expect(within(disclosure).getByRole("region",{name:`${author} in their own words`}).textContent!.length).toBeGreaterThan(400);
 }
 const first=screen.getByRole("tab",{name:"Our team"});first.focus();fireEvent.keyDown(first,{key:"ArrowRight"});
 expect(document.activeElement).toBe(screen.getByRole("tab",{name:"Mission & value"}));
 for(const name of ["Our Mission","The Problem We Are Solving","Value to Users"])expect(screen.getByRole("heading",{name})).toBeTruthy();
 fireEvent.keyDown(document.activeElement!,{key:"End"});
 for(const name of ["Phase 1 Workflow","Future Direction"])expect(screen.getByRole("heading",{name})).toBeTruthy();
 expect(screen.getAllByRole("main")).toHaveLength(1);expect(fetch).not.toHaveBeenCalled();
});

it("Blog reading controls select the next complete reflection and return focus to its author tab",()=>{
 render(<Blog/>);
 for(const next of ["Nikita Bordbar","Wesley Webb","Mehla Abebe","Esteban Naranjo"]){
  fireEvent.click(screen.getByRole("button",{name:`Next author: ${next} →`}));
  expect(document.activeElement).toBe(screen.getByRole("tab",{name:next}));
  expect(screen.getByRole("article").textContent!.length).toBeGreaterThan(400);
  expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
 }
});

// Baseline complete reflections and attribution, captured before the workspace change.
const reflectionHashes: Record<string,string> = {
  "Esteban Naranjo": "3c7cc962eff055aeb7ce3977dae73eff43c0cde3a0b61f381152c1c22aeb6678",
  "Wesley Webb": "c6c6a869b81bf6fbb033602b5a08d962c02e4761a92b0d0ce2fa4a8065414a4d",
  "Nikita Bordbar": "a8ddfab63847bc661e80afdf360f9ab806a100d64160fd14e1017e325b65e09d",
  "Mehla Abebe": "5c2147d913ef0dd690e03246bc0fc48b2ee46292f073e972ee2d6bbf1e9c52e4"
};

const reflectionBodyHashes: Record<string,string> = {
  "Esteban Naranjo": "c9f77c1deea158610795047ceded0057e80c3b90191babf66ac14d79ad8b035d",
  "Wesley Webb": "6fd73d7fb2429cda3242fbff0d7bcf73338c3e2b3e88ea9c535b5e07cf5fef70",
  "Nikita Bordbar": "383b207e291e222878f1b197ff465d81c045568a6e8c4e2af52d0e1e66ffa53a",
  "Mehla Abebe": "2298e00c6a63a24fb2ce65fa4d3d3c5f19dfbff74d631f960846091c546439f8"
};

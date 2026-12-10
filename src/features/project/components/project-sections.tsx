import Image from "next/image";
import architectureDiagram from "../../../../public/images/phase-2/system-architecture.png";
import { WorkspacePanel } from "@/components/layout/feature-workspace";
import { ApprovedCopy } from "./approved-copy";
import content from "../phase-two-content.json";
import deliverables from "../phase-two-deliverables.json";
import historicalDeliverables from "../phase-one-deliverables.json";

const domains = [
  ["Catalog", "teams; competitions; matches", "Reusable identities, observed results and source provenance"],
  ["Saved work", "scenarios; predictions", "Account-scoped hypothetical state and generated history"],
  ["Accounts/security", "users; user_sessions; auth_attempts", "Credentials, expiring sessions and bounded attempt counters"],
  ["Enrichment", "ranking_releases; ranking_observations; fifa_team_mappings; rating_runs; team_ratings", "Official release provenance and reproducible experimental cohorts"],
];
export function projectSections() {
  const guide = content.overview.findIndex(p => p.text === "How to Use GoalStats");
  const improvements = content.overview.findIndex(p => p.text === "Phase 2 Improvements");
  return [
    {id: "overview", label: "Overview", content: <WorkspacePanel label="Overview documentation" scroll>
      <ApprovedCopy paragraphs={content.overview.slice(0, guide)} />
      <p><a href="#phase-2-deliverables">Open Phase 2 deliverables →</a></p>
    </WorkspacePanel>},
    {id: "usage", label: "Usage guide", content: <WorkspacePanel label="Usage guide documentation" scroll>
      <ApprovedCopy paragraphs={content.overview.slice(guide, improvements)} />
    </WorkspacePanel>},
    {id: "data-model", label: "Data model & ER diagram", content: <WorkspacePanel label="Data model documentation" scroll>
      <h2>Database Design</h2><p>{content.databaseIntro}</p>
      <div className="space-y-5">{domains.map(([domain, tables, responsibility]) => <section key={domain} className="editorial-panel rounded-xl p-5">
        <h3>{domain}</h3><p className="break-words">{tables}</p><p>{responsibility}</p>
      </section>)}</div>
      <h2>Entity-Relationship Diagram</h2>
      <a href="/images/phase-2/entity-relationship.png" aria-label="Open full-size Phase 2 ER diagram"><Image src="/images/phase-2/entity-relationship.png" alt="GoalStats Phase 2 entity-relationship diagram showing all 13 application tables" width={1710} height={2115} sizes="(max-width: 767px) 100vw, 1100px" className="h-auto w-full bg-white" /></a>
      <h2>Normalization and Integrity</h2><ApprovedCopy paragraphs={content.normalization} />
      <a href="/deliverables/phase-2/database-product-document.pdf">Read the final technical PDF</a>
    </WorkspacePanel>},
    {id: "technology", label: "Technology", content: <WorkspacePanel label="Technology documentation" scroll>
      <h2>System Architecture</h2><ApprovedCopy paragraphs={content.architecture} />
      <Image src={architectureDiagram} alt="GoalStats logical architecture: browser, Next.js gateway, Flask API, services, calculation engine and PostgreSQL" width={1710} height={1075} sizes="(max-width: 767px) 100vw, 1100px" className="h-auto w-full bg-white" />
    </WorkspacePanel>},
    {id: "deliverables", label: "Deliverables & credits", hashes: ["phase-1-deliverables", "phase-2-deliverables"], content: <WorkspacePanel label="Deliverables and credits documentation" scroll>
      <section id="phase-1-deliverables" aria-labelledby="historical-deliverables-heading">
        <h2 id="historical-deliverables-heading">Phase 1 Deliverables</h2>
        <p>Historical submission archive. These documents preserve the original Phase 1 scope and deployment statements.</p>
        <ul className="list-disc space-y-5 pl-5">{historicalDeliverables.map(item => <li key={item.title}>
          <a className="text-pink-400 underline" href={item.pdf}>{item.title} — PDF</a>
        </li>)}</ul>
      </section>
      <section id="phase-2-deliverables" aria-labelledby="deliverables-heading">
        <h2 id="deliverables-heading">Phase 2 Deliverables</h2>
        <p>Approved Phase 2 documents, available directly as PDFs without an external account.</p>
        <ul className="list-disc space-y-5 pl-5">{deliverables.map(item => <li key={item.title}>
          <a className="text-pink-400 underline" href={item.pdf}>{item.title} — PDF</a>
          {item.title === "Database Product Document" && <span> · Final technical document</span>}
        </li>)}</ul>
      </section>
      <ApprovedCopy paragraphs={content.source} />
    </WorkspacePanel>},
    {id: "status", label: "Status & goals", content: <WorkspacePanel label="Status and goals documentation" scroll>
      <ApprovedCopy paragraphs={content.overview.slice(improvements)} />
      <h2>Limitations and Future Development</h2><ApprovedCopy paragraphs={content.limitations} />
    </WorkspacePanel>},
  ];
}

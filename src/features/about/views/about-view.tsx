import type { ReactNode } from "react";
import Image from "next/image";
import { PageLayout } from "@/components/layout/page-layout";
import { FeatureWorkspace, WorkspacePanel } from "@/components/layout/feature-workspace";
import { SectionNavigation } from "@/components/ui/section-navigation";
import { ApprovedCopy } from "@/features/project/components/approved-copy";
import content from "@/features/project/phase-two-content.json";

export default function AboutView({ accountControls }: { accountControls?: ReactNode } = {}) {
  const mission = content.about.findIndex(p => p.text === "Our Mission");
  const future = content.about.findIndex(p => p.text === "Future Direction");
  const roles = content.about.findIndex(p => p.text === "Team Roles");
  return <PageLayout currentPath="/about" variant="content" accountControls={accountControls}>
    <div className="information-view about-workspace">
      <header className="information-heading"><p className="information-eyebrow">The people behind GoalStats</p><h1>A shared curiosity. A clearer game.</h1><p>Team Squared brings football data, thoughtful design and practical research together.</p></header>
      <FeatureWorkspace label="About Team Squared"><SectionNavigation label="About sections" syncHash sections={[
        {id: "team", label: "Our team", content: <><h2 className="sr-only">Team Roles</h2><div className="people-grid">
          {content.authors.map(author => <WorkspacePanel key={author.id} label={author.name}>
            <Image src={`/team/${author.name.split(" ")[0]}.png`} alt={author.name} width={273} height={185} sizes="(max-width: 600px) 85vw, (max-width: 1023px) 40vw, 20vw" className="person-portrait" />
            <h3>{author.attribution}</h3><p className="person-role">{author.role}</p>
            <details className="biography"><summary>Read biography<span className="sr-only">: {author.name}</span> →</summary>
              <div className="biography-copy" role="region" aria-label={`${author.name} in their own words`} tabIndex={0}>
                <p className="information-eyebrow">In their own words · final project reflection</p>
                {author.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
              </div>
            </details>
          </WorkspacePanel>)}
        </div><WorkspacePanel label="Introduction"><ApprovedCopy paragraphs={content.about.slice(0, mission)} /></WorkspacePanel></>},
        {id: "mission", label: "Mission & value", content: <WorkspacePanel label="Mission and value" scroll><ApprovedCopy paragraphs={content.about.slice(mission, future)} /></WorkspacePanel>},
        {id: "scope", label: "Phase 2 & future direction", content: <WorkspacePanel label="Phase 2 and future direction" scroll><ApprovedCopy paragraphs={content.about.slice(future, roles)} /></WorkspacePanel>},
      ]} /></FeatureWorkspace>
    </div>
  </PageLayout>;
}

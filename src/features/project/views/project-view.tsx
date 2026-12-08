import type { ReactNode } from "react";
import Link from "next/link";
import { PageLayout } from "@/components/layout/page-layout";
import { FeatureWorkspace } from "@/components/layout/feature-workspace";
import { SectionNavigation } from "@/components/ui/section-navigation";
import { projectSections } from "../components/project-sections";
export default function ProjectView({
    accountControls,
  }: {
    accountControls?: ReactNode;
  } = {}) {
 return <PageLayout
 currentPath="/project"
 variant="project"
 accountControls={accountControls}
><div className="information-view project-workspace">
  <header className="information-heading"><p className="information-eyebrow">Project guide</p><h1>Inside GoalStats</h1><p>The application, its architecture and the work that brought it together.</p></header>
  <FeatureWorkspace label="Project guide"><SectionNavigation label="Project contents" navigationTitle="Project contents" navigationNote="Built by Team Squared · Women's football, explored through data." orientation="vertical" syncHash sections={projectSections()}/></FeatureWorkspace>
  <div className="information-context"><span>Goal Stats Project · TEAM SQUARED | CS 514 DATABASE PROJECT</span><Link href="/">Launch Goal Stats</Link><a href="#phase-1-deliverables">View Phase 1 Deliverables</a><a href="#phase-2-deliverables">View Phase 2 Deliverables</a></div>
 </div></PageLayout>;
}

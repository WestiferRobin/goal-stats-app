import type { ReactNode } from "react";
import { PageLayout } from "@/components/layout/page-layout";
import { FeatureWorkspace } from "@/components/layout/feature-workspace";
import { SectionNavigation } from "@/components/ui/section-navigation";
import { reflectionSections } from "../components/reflections";

export default function BlogView({
  accountControls,
}: {
  accountControls?: ReactNode;
} = {}) {
 return <PageLayout
 currentPath="/blog"
 variant="content"
 accountControls={accountControls}
><div className="information-view blog-workspace">
  <header className="information-heading"><p className="information-eyebrow">Developer reflections</p><h1>Behind the build</h1><p>Four perspectives on bringing GoalStats from an idea to a shared application.</p></header>
  <FeatureWorkspace label="Developer reflections"><SectionNavigation label="The authors" orientation="vertical" navigationTitle="The authors" navigationNote="Every reflection, in the author's own words." nextLabel="Next author" sections={reflectionSections()} /></FeatureWorkspace>
  <div className="information-context"><p>GoalStats – Final Project Blog · Team Squared</p><a href="/project#phase-2-deliverables">View Phase 2 Deliverables</a></div>
 </div></PageLayout>;
}

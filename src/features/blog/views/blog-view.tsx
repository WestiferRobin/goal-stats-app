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
  <details className="information-context"><summary>About the Goal Stats Blog</summary><p>TEAM SQUARED</p><h2>Goal Stats Blog</h2><p className="text-xl text-gray-300">
          Welcome to the Goal Stats development blog!
          Here, our team shares our journey creating a
          database-driven application for the 2027 FIFA
          Women&apos;s World Cup.
        </p><h3>Meet Team Squared</h3><p className="text-gray-300">
            Our mission is to combine soccer, technology,
            and data analytics while bringing more
            recognition to women&apos;s football.
          </p><p>Meet Our Developers</p></details>
 </div></PageLayout>;
}

import { FeatureAccess } from "@/features/auth/components/feature-access";
import type { ReactNode } from "react";
import { ApplicationFooter } from "./application-footer";
import { ApplicationHeader } from "./application-header";

const layouts = {
  home: { outer: "min-h-screen text-white", background: "var(--background-home)" },
  matches: { outer: "min-h-screen text-white", background: "var(--background-matches)" },
  analysis: { outer: "min-h-screen text-white", background: "var(--background-analysis)" },
  "prediction-empty": { outer: "min-h-screen text-white", background: "var(--background-prediction-empty)" },
  content: { outer: "min-h-screen text-white", background: "var(--background-content)" },
  project: { outer: "min-h-screen text-white", background: "var(--background-project)" },
} as const;

type PageLayoutProps = {
  currentPath: string;
  children: ReactNode;
  heading?: ReactNode;
  variant?: keyof typeof layouts;
  accountControls?: ReactNode;
};

/** Shared shell keeps route backgrounds while standardizing responsive page geometry. */
export function PageLayout({ currentPath, children, heading, variant = "analysis", accountControls }: PageLayoutProps) {
  const layout = layouts[variant];
  return <div data-page={currentPath.slice(1) || "home"} className={`application-shell ${layout.outer}`} style={{ backgroundImage: layout.background }}>
    <div className="application-container">
    <ApplicationHeader currentPath={currentPath} accountControls={accountControls}/>
      <main id="main-content" tabIndex={-1} className={`application-main ${currentPath === "/" ? "" : ["/about", "/blog", "/project"].includes(currentPath) ? "content-view" : "feature-view"}`}>{heading}{["/matches", "/teams", "/predictions", "/analytics"].includes(currentPath) ? <FeatureAccess>{children}</FeatureAccess> : children}</main>
      <ApplicationFooter />
    </div>
  </div>;
}

import Link from "next/link";

const views = [["/", "Home"], ["/matches", "Matches"], ["/teams", "Teams"], ["/predictions", "Predictions"], ["/analytics", "Analytics"], ["/about", "About"], ["/blog", "Blog"], ["/project", "Project"]] as const;
export default function ViewNavigation({ currentPath }: { currentPath: string }) {
  return <nav aria-label="Product views" className="product-navigation">{views.map(([href, label]) =>
    <Link key={href} href={href} aria-current={href === currentPath ? "page" : undefined}>{label}</Link>
  )}</nav>;
}

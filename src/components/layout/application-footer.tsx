import Link from "next/link";

export function ApplicationFooter() {
  return <footer className="application-footer">
    <p>GoalStats / Team Squared · Women&apos;s football, explored.</p>
    <div className="application-footer-links">{[["/about", "About"], ["/blog", "Blog"], ["/project", "Project"]].map(([href, label]) => <Link key={href} href={href} className="hover:text-white">{label}</Link>)}</div>
  </footer>;
}

import type { ReactNode } from "react";
import { PageLayout } from "@/components/layout/page-layout";
import Link from "next/link";
import styles from "./home-view.module.css";

type HomeViewProps = {
  selectedId?: string;
  invalidSelection?: boolean;
  accountControls?: ReactNode;
};
const cards = [
  ["Match Analysis", "Select teams, enter match states, and analyze the current scenario.", "/matches", "Explore Matches"],
  ["Team Exploration", "Compare teams, rankings, ratings, and available team data.", "/teams", "Compare teams →"],
  ["Match Predictions", "View win probabilities, likely scores, and prediction insights.", "/predictions", "View Predictions"],
  ["Analytics", "Explore model-estimated momentum and saved hypothetical prediction history.", "/analytics", "Explore Analytics"],
];
export default function HomeView(props: HomeViewProps = {}) {
  return <PageLayout
    currentPath="/"
    variant="home"
    accountControls={props.accountControls}
  ><div className={styles.home}>
  <div className={styles.introduction}><span>Women&apos;s football. A clearer perspective.</span><span>Historical records · Hypothetical scenarios · Model insights</span></div>
  <section className={styles.hero} aria-labelledby="home-title">
   <p className={styles.eyebrow}>Explore the game behind the score</p>
   <h1 id="home-title">Every match has a story.<span>Make sense of yours.</span></h1>
   <p>Explore women&apos;s football, build your own match scenarios and turn the numbers into a clearer picture.</p>
   <div className={styles.actions}><Link href="/matches" className={`goalstats-primary ${styles.action}`}>Build Match Scenario →</Link><Link href="/teams" className={`${styles.action} ${styles.secondary}`}>Explore teams</Link></div>
  </section>
  <section className={styles.features} aria-label="Explore Goal Stats">{cards.map(([title, text, href, action], i)=><div key={href} className={styles.card}><h2><span aria-hidden="true">0{i+1}</span>{title}</h2><p>{text}</p><Link href={href}>{action}</Link></div>)}</section>
  <div className={styles.bottom}><section className={styles.card} aria-labelledby="workflow-title"><h2 id="workflow-title">From a scenario to a clearer picture</h2><ol className={styles.steps}>
   <li><b>1</b><div><h3>Choose Teams</h3><p>Select two teams from the Goal Stats dataset.</p></div></li>
   <li><b>2</b><div><h3>Enter Match Data</h3><p>Add the score, minute, possession, shots, cards, and other match statistics.</p></div></li>
   <li><b>3</b><div><h3>Analyze</h3><p>View model predictions and continue into deeper analytics.</p></div></li>
  </ol></section><section className={styles.card}><h2>Built by Team Squared</h2><p>Football data, thoughtful tools and a shared curiosity about the women&apos;s game.</p><div className={styles.links}><Link href="/about">Learn More</Link><Link href="/project">Explore the project ↗</Link></div></section></div>
  <details className={styles.context}><summary>About Goal Stats · Women&apos;s World Cup</summary><h2>Goal Stats Women&apos;s World Cup</h2><p>Women&apos;s World Cup Predictions &amp; Analysis</p><p>Data. Predictions. Insights. Built for the road to 2027.</p><p>Explore matches, compare teams, and view football predictions built around the women&apos;s game.</p><p>2027 Direction · Built around the FIFA Women&apos;s World Cup.</p><p>Start a Match Analysis</p><h3>Build Your Own Match Scenario</h3><p>Choose two teams, enter the current match state, and let Goal Stats calculate win probabilities, likely scorelines, momentum, expected goals, and other prediction insights.</p><h3>More Than a Tournament</h3><p>Explore the women&apos;s game through match data, team comparisons, predictions, and analytics.</p></details>
 </div></PageLayout>;
}

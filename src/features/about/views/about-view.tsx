import type { ReactNode } from "react";
import Image from "next/image";
import { PageLayout } from "@/components/layout/page-layout";
import { FeatureWorkspace, WorkspacePanel } from "@/components/layout/feature-workspace";
import { SectionNavigation } from "@/components/ui/section-navigation";

export default function AboutView({
  accountControls,
}: {
  accountControls?: ReactNode;
} = {}) {
 return <PageLayout
 currentPath="/about"
 variant="content"
 accountControls={accountControls}
><div className="information-view about-workspace">
 <header className="information-heading"><p className="information-eyebrow">The people behind GoalStats</p><h1>A shared curiosity. A clearer game.</h1><p>Team Squared brings football data, thoughtful design and practical research together.</p></header>
 <FeatureWorkspace label="About Team Squared"><SectionNavigation label="About sections" syncHash sections={[
 {id:"team",label:"Our team",content:<><h2 className="sr-only">Team Roles</h2><div className="people-grid">
<WorkspacePanel label="Esteban Naranjo"><Image src="/team/Esteban.png" alt="Esteban Naranjo" width={273} height={185} sizes="(max-width: 600px) 85vw, (max-width: 1023px) 40vw, 20vw" className="person-portrait"/><h3>Esteban Naranjo</h3><p className="person-role">Frontend / Product & Application Integration</p><details className="biography"><summary>Read biography<span className="sr-only">: Esteban Naranjo</span> →</summary><div className="biography-copy" role="region" aria-label="Esteban Naranjo in their own words" tabIndex={0}><p className="information-eyebrow">In their own words · developer reflection</p><p>
                I think Goal Stats is unique because it brings football
                data, match analysis, predictions, and deeper analytics
                together in one application. My role has focused on designing
                and developing the website while helping connect the frontend
                to the Flask backend so the system is easy to use and understand.
                I worked on features such as match scenarios, win probabilities,
                expected goals, momentum, team comparisons, saved prediction
                snapshots, model backtesting, and Monte Carlo tournament
                simulations. What interests me most about Goal Stats is its
                potential to keep growing beyond this class and eventually
                support analysis for the 2027 FIFA Women’s World Cup.
              </p></div></details></WorkspacePanel>
<WorkspacePanel label="Nikita Bordbar"><Image src="/team/Nikita.png" alt="Nikita Bordbar" width={273} height={185} sizes="(max-width: 600px) 85vw, (max-width: 1023px) 40vw, 20vw" className="person-portrait"/><h3>Nikita Bordbar</h3><p className="person-role">Frontend / Backend & Database Integration</p><details className="biography"><summary>Read biography<span className="sr-only">: Nikita Bordbar</span> →</summary><div className="biography-copy" role="region" aria-label="Nikita Bordbar in their own words" tabIndex={0}><p className="information-eyebrow">In their own words · developer reflection</p><p>
                For our Goal Stats project, our team, Team Squared,
                is developing a database application focused on the
                Women’s World Cup that allows users to explore teams,
                players, match statistics, and performance analytics
                in one place. I think Goal Stats is unique because we
                wanted to create something that not only uses data in
                an interesting way, but also brings more attention to
                women’s football. Men’s sports often receive significantly
                more attention and coverage, so our team wanted to build
                a platform that highlights women athletes, their teams,
                and their accomplishments while making their statistics
                easy and interesting to explore. My role focuses on
                helping design the website and backend while integrating
                our database with the application so users can easily
                access and interact with the data. I am excited to be
                part of a project that combines my interest in sports
                and technology while also helping give more visibility
                and recognition to women’s football.
              </p></div></details></WorkspacePanel>
<WorkspacePanel label="Wesley Webb"><Image src="/team/Wesley.png" alt="Wesley Webb" width={273} height={185} sizes="(max-width: 600px) 85vw, (max-width: 1023px) 40vw, 20vw" className="person-portrait"/><h3>Wesley Webb</h3><p className="person-role">Backend / Architecture & Database Integration</p><details className="biography"><summary>Read biography<span className="sr-only">: Wesley Webb</span> →</summary><div className="biography-copy" role="region" aria-label="Wesley Webb in their own words" tabIndex={0}><p className="information-eyebrow">In their own words · developer reflection</p><p>
                For our project Goal Stats, we are developing a database
                driven football prediction and analytics application
                focused on the Women’s World Cup. I think the project is
                unique because it combines team and match data with prediction
                models to give users match predictions and deeper statistical
                insights in one application. My role has focused on the
                technical direction of the project, including defining the
                application architecture, organizing the product scope,
                planning the database integration, and helping coordinate
                how the existing prototype will evolve into the final
                database driven application.
              </p></div></details></WorkspacePanel>
<WorkspacePanel label="Mehla Abebe"><Image src="/team/Mehla.png" alt="Mehla Abebe" width={273} height={185} sizes="(max-width: 600px) 85vw, (max-width: 1023px) 40vw, 20vw" className="person-portrait"/><h3>Mehla Abebe</h3><p className="person-role">Data / Frontend & UI Integration</p><details className="biography"><summary>Read biography<span className="sr-only">: Mehla Abebe</span> →</summary><div className="biography-copy" role="region" aria-label="Mehla Abebe in their own words" tabIndex={0}><p className="information-eyebrow">In their own words · developer reflection</p><p>
                The Goal Stats project is designed to provide predictive
                analytics for women’s football teams. What I find most
                interesting about it is that it serves a dual purpose and
                involves multiple stakeholders. Its most obvious purpose
                is to allow countries to gain a better understanding of
                who they are drafting for their teams in the 2027 FIFA
                Women’s World Cup. A hidden purpose may be its power to
                change how fans approach sports betting by using statistics
                versus emotional judgments. My role in this project focuses
                on discovering data that needs to be used for predictive
                analytics. This data will be seeded into the system to find
                patterns in wins and losses among players and teams. The
                overall software will be accessible to end users through
                an easy to navigate web application built with React.
              </p></div></details></WorkspacePanel>
</div><div className="about-introduction"><WorkspacePanel label="Introduction"><h2>Football insights, brought together<span className="sr-only"> · About Us</span></h2><p className="mb-10 text-lg text-gray-300">
          Team Squared is developing Goal Stats, a women’s football analytics application focused on historical FIFA Women’s World Cup results, team comparisons, and hypothetical match predictions. It brings football data, database technology, and model-generated estimates into one easy-to-use application. The 2027 FIFA Women’s World Cup informs our future direction.
        </p><a href="#mission">Explore our mission →</a></WorkspacePanel><WorkspacePanel label="Scope"><h2>Grounded in what the data can tell us</h2><p>Historical records and user-defined scenarios form the current experience. Research diagnostics are not validated prospective forecasts.</p><a href="#scope">Current scope &amp; future direction →</a></WorkspacePanel></div></>},
 {id:"mission",label:"Mission & value",content:<WorkspacePanel label="Mission and value" scroll><section className="editorial-panel rounded-2xl border border-white/10 bg-about-surface/95 p-8">
            <div className="mb-4 h-1 w-16 rounded-full bg-pink-500" />
            <h2 className="mb-4 text-2xl font-bold">Our Mission</h2>
            <p className="leading-relaxed text-gray-300">
              Our mission is to make football data easier to explore and understand by giving users access to team information, match scenarios, predictions, expected goals, momentum, and other analytics in one place.
            </p>
          </section><section className="editorial-panel rounded-2xl border border-white/10 bg-about-surface/95 p-8">
            <div className="mb-4 h-1 w-16 rounded-full bg-pink-500" />
            <h2 className="mb-4 text-2xl font-bold">
              The Problem We Are Solving
            </h2>
            <p className="leading-relaxed text-gray-300">
              Football information is often spread across different websites, statistics pages, and data sources. Goal Stats brings important match and team information together and uses that data to generate predictions and analytics that are easier for users to understand.
            </p>
          </section><section className="editorial-panel rounded-2xl border border-white/10 bg-about-surface/95 p-8">
            <div className="mb-4 h-1 w-16 rounded-full bg-pink-500" />
            <h2 className="mb-4 text-2xl font-bold">
              Value to Users
            </h2>
            <p className="leading-relaxed text-gray-300">
              Users can compare available team information and historical Women’s World Cup results, create hypothetical match scenarios, view predicted win/draw/loss probabilities and model-generated expected goals remaining and momentum estimates, and explicitly save predictions with their input snapshots for later review. The current application also provides FIFA rankings, experimental offense/defense/form (O/D/F) ratings, Monte Carlo tournament simulations, and retrospective model Backtesting. These research diagnostics are not validated prospective forecasts; strict historical evaluation does not currently produce validated accuracy.
            </p>
          </section></WorkspacePanel>},
 {id:"scope",label:"Phase 1 & future direction",content:<WorkspacePanel label="Phase 1 and future direction" scroll><section className="editorial-panel rounded-2xl border border-white/10 bg-about-surface/95 p-8">
            <div className="mb-4 h-1 w-16 rounded-full bg-pink-500" />
            <h2 className="mb-4 text-2xl font-bold">
              Phase 1 Workflow
            </h2>
            <p className="leading-relaxed text-gray-300">
              Prediction previews are temporary and do not save database records. Users can explicitly save predictions and their input snapshots, then reopen them in Analytics. Phase 1 does not provide live match feeds or player-level features.
            </p>
          </section><section className="editorial-panel rounded-2xl border border-white/10 bg-about-surface/95 p-8 md:col-span-2">
            <div className="mb-4 h-1 w-16 rounded-full bg-pink-500" />
            <h2 className="mb-4 text-2xl font-bold">
              Future Direction
            </h2>
            <p className="leading-relaxed text-gray-300">
              The 2027 FIFA Women’s World Cup is a future direction for Goal Stats. Phase 1 focuses on historical tournament results and user-defined scenarios. Future development may include additional leagues, tournaments, larger datasets, and independent prospective validation. Monte Carlo simulation and retrospective Backtesting are already available in Analytics.
            </p>
          </section></WorkspacePanel>}
 ]}/></FeatureWorkspace></div></PageLayout>;
}

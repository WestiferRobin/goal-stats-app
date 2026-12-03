import Image from "next/image";
import { WorkspacePanel } from "@/components/layout/feature-workspace";

export function reflectionSections() { return [
{id:"esteban",label:"Esteban Naranjo",decoration:<Image src="/team/Esteban.png" alt="" width={46} height={46} />,description:"Frontend",content:<WorkspacePanel label="Esteban Naranjo reflection" scroll><div className="reflection-number">Developer reflection · 01 / 04</div><article >
              
              <h2 >
                Esteban Naranjo
              </h2>
              <p >
                Web Designer & Application Developer
              </p>
              <p >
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
              </p>
            </article></WorkspacePanel>},
{id:"nikita",label:"Nikita Bordbar",decoration:<Image src="/team/Nikita.png" alt="" width={46} height={46} />,description:"Frontend",content:<WorkspacePanel label="Nikita Bordbar reflection" scroll><div className="reflection-number">Developer reflection · 02 / 04</div><article >
              
              <h2 >
                Nikita Bordbar
              </h2>
              <p >
                Web/Backend Designer & Database Integration
              </p>
              <p >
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
              </p>
            </article></WorkspacePanel>},
{id:"wesley",label:"Wesley Webb",decoration:<Image src="/team/Wesley.png" alt="" width={46} height={46} />,description:"Backend",content:<WorkspacePanel label="Wesley Webb reflection" scroll><div className="reflection-number">Developer reflection · 03 / 04</div><article >
              
              <h2 >
                Wesley Webb
              </h2>
              <p >
                Database Designer & Integration Developer
              </p>
              <p >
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
              </p>
            </article></WorkspacePanel>},
{id:"mehla",label:"Mehla Abebe",decoration:<Image src="/team/Mehla.png" alt="" width={46} height={46} />,description:"Data",content:<WorkspacePanel label="Mehla Abebe reflection" scroll><div className="reflection-number">Developer reflection · 04 / 04</div><article >
              
              <h2 >
                Mehla Abebe
              </h2>
              <p >
                Data / Frontend & UI Integration
              </p>
              <p >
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
              </p>
            </article></WorkspacePanel>},
]; }

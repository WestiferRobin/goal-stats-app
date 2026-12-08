import Image from "next/image";
import { WorkspacePanel } from "@/components/layout/feature-workspace";
import content from "@/features/project/phase-two-content.json";

export function reflectionSections() {
  return content.authors.map((author, index) => ({
    id: author.id,
    label: author.name,
    decoration: <Image src={`/team/${author.name.split(" ")[0]}.png`} alt="" width={46} height={46} />,
    description: author.role,
    content: <WorkspacePanel label={`${author.name} reflection`} scroll>
      <div className="reflection-number">Developer reflection · {String(index + 1).padStart(2, "0")} / 04</div>
      <article><h2>{author.name}</h2><p>{author.role}</p>
        {author.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
      </article>
    </WorkspacePanel>,
  }));
}

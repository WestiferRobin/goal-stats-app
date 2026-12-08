import type { ReactNode } from "react";

type Paragraph = { text: string; style: string; list: boolean };
function linkedText(text: string) {
  return text.replaceAll("\u000b", "\n").split(/(https?:\/\/[^\s]+)/g).map((part, index) => {
    if (!part.startsWith("https://") && !part.startsWith("http://")) return part;
    const url = part.replace(/[.,;]+$/, "");
    return <span key={index}><a className="underline break-words" href={url}>{url}</a>{part.slice(url.length)}</span>;
  });
}
/** Render approved Drive wording without paraphrasing or changing its punctuation. */
export function ApprovedCopy({ paragraphs }: { paragraphs: readonly Paragraph[] }) {
  const content: ReactNode[] = [];
  let heading = "";
  for (let i = 0; i < paragraphs.length; i++) {
    const paragraph = paragraphs[i];
    if (paragraph.style.startsWith("HEADING")) {
      heading = paragraph.text;
      content.push(<h2 key={i}>{paragraph.text}</h2>);
    } else if (paragraph.list) {
      const start = i, items: ReactNode[] = [];
      while (i < paragraphs.length && paragraphs[i].list) {
        items.push(<li key={i} className="whitespace-pre-line">{linkedText(paragraphs[i].text)}</li>); i++;
      }
      i--;
      content.push(heading === "How to Use GoalStats"
        ? <ol key={start} className="list-decimal space-y-3 pl-5">{items}</ol>
        : <ul key={start} className="list-disc space-y-3 pl-5">{items}</ul>);
    } else {
      content.push(<p key={i} className="whitespace-pre-line">{linkedText(paragraph.text)}</p>);
    }
  }
  return <div className="space-y-5">{content}</div>;
}

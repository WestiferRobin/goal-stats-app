import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useEffect, useState } from "react";
import { renderToString } from "react-dom/server";
import { SectionNavigation } from "./section-navigation";
import { FeatureWorkspace, WorkspacePanel } from "../layout/feature-workspace";
afterEach(cleanup);
it.each(["horizontal", "vertical"] as const)("supports %s keyboard navigation without remounting state", orientation => {
  const request = vi.fn(), dispose = vi.fn();
  function Draft() {
    const [draft, setDraft] = useState("");
    useEffect(() => { request(); return dispose; }, []);
    return <label>Draft<input value={draft} onChange={event => setDraft(event.target.value)} /></label>;
  }
  render(<SectionNavigation label="Workflow" orientation={orientation} sections={[
    { id: "draft", label: "Draft", content: <Draft /> },
    { id: "results", label: "Results", content: <p>Retained result</p> },
  ]} />);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "Unsubmitted inputs" } });
  const first = screen.getByRole("tab", { name: "Draft" });
  first.focus();
  fireEvent.keyDown(first, { key: orientation === "vertical" ? "ArrowDown" : "ArrowRight" });
  expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Results" }));
  expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
  expect(screen.getByText("Retained result")).toBeTruthy();
  fireEvent.keyDown(document.activeElement!, { key: "Home" });
  expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe("Unsubmitted inputs");
  expect(request).toHaveBeenCalledTimes(1); expect(dispose).not.toHaveBeenCalled();
  fireEvent.keyDown(first, { key: "End" });
  expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Results" }));
  fireEvent.click(first); expect(first.getAttribute("aria-selected")).toBe("true");
});
it("composes server content, contextual aside and named scroll region without another main", () => {
 const content=<FeatureWorkspace label="Analysis" sidebar={<p>Context</p>}><WorkspacePanel label="Long evidence" scroll><p>Server content</p></WorkspacePanel></FeatureWorkspace>;
 expect(renderToString(content)).toContain("Server content");render(content);
 expect(screen.queryByRole("main")).toBeNull();expect(screen.getByRole("complementary").getAttribute("aria-label")).toBe("Analysis context");
 expect(screen.getByRole("region",{name:"Long evidence"}).tabIndex).toBe(0);
});
it("keeps pending requests, results, pagination and recovery state while a panel is hidden", async () => {
 const { act, waitFor } = await import('@testing-library/react');
 let finish!: (value:string)=>void;const pending=new Promise<string>(resolve=>{finish=resolve});const request=vi.fn(()=>pending),mutation=vi.fn();
 function Workflow(){const [result,setResult]=useState('Pending');const [page,setPage]=useState(1);useEffect(()=>{void request().then(setResult);},[]);return <><p>{result}</p><p>Page {page}</p><p>Review uncertain save before retrying</p><button onClick={()=>setPage(p=>p+1)}>Next</button><button onClick={mutation}>Explicit write</button></>;}
 render(<SectionNavigation label="Sections" sections={[{id:'workflow',label:'Workflow',content:<Workflow/>},{id:'other',label:'Other',content:<p>Other section</p>}]}/>);
 fireEvent.click(screen.getByRole('button',{name:'Next'}));fireEvent.click(screen.getByRole('tab',{name:'Other'}));await act(async()=>{finish('Loaded result');await pending;});
 fireEvent.click(screen.getByRole('tab',{name:'Workflow'}));await waitFor(()=>expect(screen.getByText('Loaded result')).toBeTruthy());expect(screen.getByText('Page 2')).toBeTruthy();expect(screen.getByText('Review uncertain save before retrying')).toBeTruthy();expect(request).toHaveBeenCalledTimes(1);expect(mutation).not.toHaveBeenCalled();
});

"use client";
import Link from "next/link";
import { useState } from "react";
import type { IdeaSummary, StudioNeed } from "@/lib/ideas/types";
import { StudioDrawing } from "./StudioDrawing";

const filters: { id: StudioNeed | "all"; label: string }[] = [
  { id: "all", label: "All concepts" },
  { id: "message", label: "An important message" },
  { id: "coordination", label: "A team handover" },
  { id: "encounter", label: "A group experience" },
  { id: "evaluation", label: "Advice or decisions" },
];
export function StudioCards({ ideas }: { ideas: IdeaSummary[] }) {
  const [filter, setFilter] = useState<StudioNeed | "all">("all");
  const visible = ideas.filter(idea => filter === "all" || idea.commission.needs.includes(filter));
  return <section className="studio-collection" aria-label="The ideas collection">
    <h2 className="studio-fit-heading t-head">What brings you here?</h2>
    <div className="studio-collection-bar"><div className="studio-filters" role="group" aria-label="Find a format for your question">
      {filters.map(item => <button key={item.id} type="button" className={filter === item.id ? "is-active" : ""} aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>{item.label}</button>)}
    </div><span className="studio-label" aria-live="polite">{String(visible.length).padStart(2, "0")} concepts</span></div>
    <div className="studio-card-grid">{visible.map(idea => <Link key={idea.slug} href={`/ideas/${idea.slug}`} className="studio-card" prefetch={false}>
      <div className="studio-card-top"><span className="studio-label">{idea.number}</span><span className="studio-label">{idea.commission.service}</span></div>
      <div className="studio-card-art"><span className="studio-card-drawing-wrap"><StudioDrawing kind={idea.number} /></span></div>
      <h3 className="t-head">{idea.title}</h3><p>{idea.commission.chooseWhen}</p>
      <p className="studio-card-deliverable"><span>You leave with</span>{idea.commission.output}</p>
      <div className="studio-card-bottom"><span className="studio-label">See the scope and try it</span><span aria-hidden="true">↗</span></div>
    </Link>)}</div>
  </section>;
}

"use client";
import Link from "next/link";
import { useState } from "react";
import type { IdeaSummary } from "@/lib/ideas/types";
import { StudioDrawing } from "./StudioDrawing";

const filters = ["All six ideas", "Practical beginnings", "Creative explorations"] as const;
export function StudioCards({ ideas }: { ideas: IdeaSummary[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All six ideas");
  const visible = ideas.filter(idea => filter === "All six ideas" || idea.category === filter);
  return <section className="studio-collection" aria-label="The ideas collection">
    <div className="studio-collection-bar"><div className="studio-filters" role="group" aria-label="Choose a collection view">
      {filters.map(label => <button key={label} type="button" className={filter === label ? "is-active" : ""} aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}</button>)}
    </div><span className="studio-label" aria-live="polite">{String(visible.length).padStart(2, "0")} ideas</span></div>
    <div className="studio-card-grid">{visible.map(idea => <Link key={idea.slug} href={`/ideas/${idea.slug}`} className="studio-card" prefetch={false}>
      <div className="studio-card-top"><span className="studio-label">{idea.number}</span><span className="studio-label">{idea.format}</span></div>
      <div className="studio-card-art"><span className="studio-card-drawing-wrap"><StudioDrawing kind={idea.number} /></span></div>
      <h2 className="t-head">{idea.title}</h2><p>{idea.promise}</p>
      <div className="studio-card-bottom"><span className="studio-label">Try the working model</span><span aria-hidden="true">↗</span></div>
    </Link>)}</div>
  </section>;
}

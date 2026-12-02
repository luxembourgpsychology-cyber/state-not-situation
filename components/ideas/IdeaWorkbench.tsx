"use client";
import { useRef, useState } from "react";
import type { BranchId, Idea } from "@/lib/ideas/types";

const positions: Record<BranchId, { x: number; y: number; path: string }> = {
  experience: { x: 135, y: 145, path: "M380 300C290 300 290 145 135 145" },
  people: { x: 380, y: 75, path: "M380 300V75" },
  business: { x: 625, y: 145, path: "M380 300C470 300 470 145 625 145" },
  prototype: { x: 625, y: 440, path: "M380 300C470 300 470 440 625 440" },
  together: { x: 380, y: 510, path: "M380 300V510" },
  purpose: { x: 135, y: 440, path: "M380 300C290 300 290 440 135 440" },
};

export function IdeaWorkbench({ idea }: { idea: Idea }) {
  const [selected, setSelected] = useState<BranchId>("experience");
  const [copied, setCopied] = useState(false);
  const detail = useRef<HTMLElement>(null);
  const active = idea.branches.find(branch => branch.id === selected)!;
  function choose(id: BranchId, fromJourney = false) {
    setSelected(id);
    if (fromJourney || matchMedia("(max-width: 900px)").matches) detail.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
  }
  async function share() {
    try { await navigator.clipboard.writeText(location.href); setCopied(true); setTimeout(() => setCopied(false), 3500); }
    catch { setCopied(false); }
  }
  return <>
    <div id="thinking-map" className="studio-map-toolbar"><p><span className="studio-red-dot" />The thinking map <span className="studio-toolbar-hint">Choose a branch to look closer.</span></p><button className="studio-text-button" onClick={share} type="button">{copied ? "Link copied" : "Copy private link"}<span aria-hidden="true">↗</span></button><span className="sr-only" role="status">{copied ? "Link copied. The shared password is still required." : ""}</span></div>
    <div className="studio-workbench">
      <div className="studio-brain" role="group" aria-label={`Interactive mind map for ${idea.title}`}>
        <svg viewBox="0 0 760 590" preserveAspectRatio="none" aria-hidden="true" className="studio-map-lines"><g fill="none">{idea.branches.map(branch => <path key={branch.id} d={positions[branch.id].path} className={selected === branch.id ? "is-active" : ""} />)}</g><circle cx="380" cy="300" r="115" className="studio-map-orbit" /></svg>
        <div className="studio-map-center"><span className="studio-label">The central idea</span><span>{idea.shortTitle}</span><small>Explore the six branches</small></div>
        {idea.branches.map((branch, index) => <button type="button" key={branch.id} className={`studio-map-node studio-map-node-${branch.id} ${selected === branch.id ? "is-active" : ""}`} style={{ left: `${positions[branch.id].x / 7.6}%`, top: `${positions[branch.id].y / 5.9}%` }} aria-pressed={selected === branch.id} aria-controls="branch-detail" onClick={() => choose(branch.id)}>
          <span className="studio-node-dot" /><span className="studio-label">0{index + 1}</span><span className="studio-node-title">{branch.label}</span>
        </button>)}
        <p className="studio-map-note">A thought becomes clearer when you follow its connections.</p>
      </div>
      <section id="branch-detail" className="studio-branch-detail" ref={detail} aria-label="Selected branch details" aria-live="polite" aria-atomic="true">
        <a href="#thinking-map" className="studio-map-return studio-text-button">↑ Back to the map</a>
        <p className="studio-eyebrow">{active.label}</p><h2 className="t-head">{active.title}</h2><p>{active.description}</p>
        <ul>{active.points.map((point, index) => <li key={point}><span className="studio-label">0{index + 1}</span><span>{point}</span></li>)}</ul>
        <div className="studio-branch-foot"><span className="studio-label">Keep in mind</span><p>{idea.invitation}</p></div>
      </section>
    </div>
    <section className="studio-journey"><div className="studio-section-heading"><p className="studio-eyebrow">Imagine it happening</p><h2 className="t-head">One small journey through the idea.</h2><p>A possible scene, so we can picture what someone would actually do.</p></div>
      <ol className="studio-journey-steps">{idea.journey.map((step, index) => <li key={step.title}><span className="studio-journey-number">0{index + 1}</span><h3 className="t-lead">{step.title}</h3><p>{step.text}</p><button type="button" onClick={() => choose(step.branch, true)} className="studio-text-button">Explore this branch <span aria-hidden="true">↗</span></button></li>)}</ol>
    </section>
    <div className="studio-groundwork"><section><p className="studio-eyebrow">A small beginning</p><h2 className="t-head">The first seven days.</h2><ol className="studio-week">{idea.week.map((item, index) => <li key={item}><span className="studio-label">0{index + 1}</span><span>{item}</span></li>)}</ol></section>
      <section><p className="studio-eyebrow">For our conversation</p><h2 className="t-head">Questions worth keeping open.</h2><ul className="studio-questions">{idea.questions.map(question => <li key={question}>{question}</li>)}</ul><p className="studio-share-note">Share this page with a collaborator using its link and the shared password.</p></section></div>
  </>;
}

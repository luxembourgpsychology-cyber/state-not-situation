"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import type { StudioExperiment } from "@/lib/ideas/types";
import { EverydayScene } from "./EverydayScenes";
import { SystemsScene } from "./SystemsScenes";

export function IdeaExperience({ experiment }: { experiment: StudioExperiment }) {
  const [motion, setMotion] = useState(true);
  const stage = useRef<HTMLElement>(null);
  const lastMagnet = useRef<HTMLElement | null>(null);
  const titleId = useId();

  function releaseMagnet() {
    lastMagnet.current?.style.removeProperty("--pull-x");
    lastMagnet.current?.style.removeProperty("--pull-y");
    lastMagnet.current = null;
  }

  function followPointer(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || !motion || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const surface = stage.current;
    if (!surface) return;
    const bounds = surface.getBoundingClientRect();
    surface.style.setProperty("--cursor-x", `${event.clientX - bounds.left}px`);
    surface.style.setProperty("--cursor-y", `${event.clientY - bounds.top}px`);
    surface.style.setProperty("--cursor-opacity", "1");
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>(".ex-magnetic") : null;
    if (target !== lastMagnet.current) releaseMagnet();
    if (!target) return;
    lastMagnet.current = target;
    const button = target.getBoundingClientRect();
    target.style.setProperty("--pull-x", `${Math.max(-5, Math.min(5, (event.clientX - button.left - button.width / 2) * 0.12))}px`);
    target.style.setProperty("--pull-y", `${Math.max(-4, Math.min(4, (event.clientY - button.top - button.height / 2) * 0.12))}px`);
  }

  function saveBrief() {
    const brief = [experiment.title, "Psychology Studio · Workshop development", "", "WHO IT IS FOR", experiment.application.audience, "", "THE WORKING QUESTION", experiment.application.question, "", "WHAT WE DO TOGETHER", experiment.application.experience, "", "WHAT YOU LEAVE WITH", experiment.application.takeaway, "", "ABOUT THIS MODEL", experiment.limit, "", "A working proposal for discussion with Ivana Budišin. Scope and delivery are agreed together."].join("\n");
    const url = URL.createObjectURL(new Blob([brief], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `psychology-studio-${experiment.kind}-brief.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const scene = experiment.kind === "message" || experiment.kind === "perspectives" || experiment.kind === "walk"
    ? <EverydayScene experiment={experiment} />
    : <SystemsScene experiment={experiment} />;

  return <section id="try-the-idea" className="studio-experience" ref={stage} data-motion={motion ? "running" : "paused"} aria-labelledby={titleId}
    onPointerMove={followPointer} onPointerLeave={() => { releaseMagnet(); stage.current?.style.setProperty("--cursor-opacity", "0"); }}>
    <div className="ex-cursor-light" aria-hidden="true" />
    <div className="ex-heading">
      <div><p className="studio-eyebrow">{experiment.eyebrow}</p><h2 id={titleId} className="t-head">{experiment.title}</h2><p>{experiment.introduction}</p></div>
      <button type="button" className="ex-motion-button" aria-pressed={!motion} onClick={() => { setMotion(value => !value); releaseMagnet(); }}> {motion ? "Pause ambient motion" : "Resume ambient motion"}<span aria-hidden="true">{motion ? "Ⅱ" : "▷"}</span></button>
    </div>
    <div className="ex-instruction"><span className="ex-control-symbol" aria-hidden="true">⊙</span><p>{experiment.instruction}</p><span className="ex-input-note">Mouse, touch or keyboard</span></div>
    <div className="ex-stage">{scene}</div>
    <section className="ex-application" aria-label="What an organisation can do with this idea">
      <div className="ex-application-intro"><span className="studio-eyebrow">Inside an organisation</span><h3 className="t-head">From this small model<br />to a useful piece of work.</h3></div>
      <dl className="ex-application-grid">
        <div><dt>Who brings it in</dt><dd>{experiment.application.audience}</dd></div>
        <div><dt>The working question</dt><dd>{experiment.application.question}</dd></div>
        <div><dt>What we do together</dt><dd>{experiment.application.experience}</dd></div>
        <div><dt>What you leave with</dt><dd>{experiment.application.takeaway}</dd></div>
      </dl>
      <div className="ex-application-actions"><button type="button" className="ex-brief-button ex-magnetic" onClick={saveBrief}><span>Save a project brief</span><span aria-hidden="true">↓</span></button><a href="/en/enquire">Discuss a version for your organisation</a></div>
    </section>
    <div className="ex-model-note"><span className="studio-label">About this model</span><p>{experiment.limit}</p></div>
    {experiment.sources.length ? <details className="ex-research"><summary>Research behind the design <span aria-hidden="true">＋</span></summary><p className="ex-research-intro">These sources inform the design. Outcomes for this studio format would need to be studied in use.</p><ul>{experiment.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a><p>{source.relevance}</p></li>)}</ul></details> : null}
  </section>;
}

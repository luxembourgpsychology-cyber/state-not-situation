"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import type { StudioExperiment } from "@/lib/ideas/types";
import type { ExperimentSnapshot } from "@/lib/ideas/experiment";
import { projectDraft, projectOutline, workedExample, type StudioProject } from "@/lib/ideas/brief";
import { EverydayScene } from "./EverydayScenes";
import { SystemsScene } from "./SystemsScenes";
import { HandoverScene } from "./HandoverScene";

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function IdeaExperience({ experiment, project }: { experiment: StudioExperiment; project: StudioProject }) {
  const [motion, setMotion] = useState(true);
  const [snapshot, setSnapshot] = useState<ExperimentSnapshot | null>(null);
  const [question, setQuestion] = useState("");
  const [draftShown, setDraftShown] = useState(false);
  const [status, setStatus] = useState("");
  const stage = useRef<HTMLElement>(null);
  const lastMagnet = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const questionId = useId();
  const draft = projectDraft(project, question);
  const mailto = `mailto:${project.recipient}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}`;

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

  function save(kind: "example" | "outline") {
    if (kind === "example" && !snapshot) return;
    const text = kind === "example" ? workedExample(project, experiment, snapshot!, location.origin) : projectOutline(project, location.origin);
    download(new Blob([text], { type: "text/plain;charset=utf-8" }), `${project.slug}-${kind}.txt`);
    setStatus("Your download is ready to save in your browser.");
  }

  function savePrintProof() {
    if (!experiment.printProof) return;
    const bytes = Uint8Array.from(atob(experiment.printProof.base64), character => character.charCodeAt(0));
    download(new Blob([bytes], { type: "application/pdf" }), experiment.printProof.filename);
    setStatus("The print proof is ready to save in your browser.");
  }

  async function copyDraft() {
    setDraftShown(true);
    try { await navigator.clipboard.writeText(`To: ${project.recipient}\nSubject: ${draft.subject}\n\n${draft.body}`); setStatus("Project enquiry copied. Nothing has been sent."); }
    catch { setStatus("Your draft is shown below. Select the text to copy it."); }
  }

  const props = { onSnapshot: setSnapshot, motionEnabled: motion };
  const scene = experiment.kind === "handover" ? <HandoverScene experiment={experiment} {...props} />
    : experiment.kind === "message" || experiment.kind === "perspectives" || experiment.kind === "walk" ? <EverydayScene experiment={experiment} {...props} />
      : <SystemsScene experiment={experiment} {...props} />;

  return <section id="try-the-idea" className="studio-experience" ref={stage} data-motion={motion ? "running" : "paused"} aria-labelledby={titleId}
    onPointerMove={followPointer} onPointerLeave={() => { releaseMagnet(); stage.current?.style.setProperty("--cursor-opacity", "0"); }}>
    <div className="ex-cursor-light" aria-hidden="true" />
    <div className="ex-heading">
      <div><p className="studio-eyebrow">Try the example</p><h2 id={titleId} className="t-head">{experiment.title}</h2><p>{experiment.introduction}</p></div>
      <button type="button" className="ex-motion-button" aria-pressed={!motion} onClick={() => { setMotion(value => !value); releaseMagnet(); }}>{motion ? "Pause ambient motion" : "Resume ambient motion"}<span aria-hidden="true">{motion ? "Ⅱ" : "▷"}</span></button>
    </div>
    <div className="ex-instruction"><span className="ex-control-symbol" aria-hidden="true">⊙</span><p>{experiment.instruction}</p><span className="ex-input-note">Mouse, touch or keyboard</span></div>
    <div className="ex-stage">{scene}</div>
    <section className="studio-keep-work" aria-label="Keep your worked example">
      <div><h3 className="t-lead">Keep the work.</h3><p>Your example records the current choices and result. The project outline describes a proposed commission.</p></div>
      <div className="ex-application-actions"><button type="button" className="ex-brief-button ex-magnetic" onClick={() => save("example")} disabled={!snapshot}><span>Save my worked example</span></button><button type="button" className="ex-brief-button ex-magnetic" onClick={() => save("outline")}><span>Save the project outline</span></button></div>
      {snapshot ? <details className="studio-snapshot"><summary>Preview my worked example</summary><pre>{workedExample(project, experiment, snapshot, "https://statenotsituation.com")}</pre></details> : null}
      {experiment.printProof ? <div className="studio-print-proof"><button type="button" onClick={savePrintProof} className="ex-brief-button">Download the print-and-fold proof</button><p>{experiment.printProof.instructions}</p></div> : null}
      <p className="studio-download-status" role="status">{status}</p>
    </section>
    <section id="project-discussion" className="studio-project-discussion" aria-labelledby={`${titleId}-discussion`}>
      <div><p className="studio-eyebrow">A version for your organisation</p><h3 id={`${titleId}-discussion`} className="t-head">What would we work on?</h3><p>{project.commission.ivanaRole}</p><ul>{project.commission.questions.map(item => <li key={item}>{item}</li>)}</ul></div>
      <div className="studio-discussion-form"><p className="studio-discussion-project">{project.title}</p><label htmlFor={questionId}>Your working question <span>(optional)</span></label><p className="studio-discussion-hint">{project.commission.enquiryPrompt} Leave out names and private personal details.</p><textarea id={questionId} value={question} onChange={event => setQuestion(event.target.value)} maxLength={700} rows={4} placeholder="Still exploring is a useful starting point." />
        <div className="studio-draft-actions"><a href={mailto} className="studio-start-model" onClick={() => setDraftShown(true)}>Open an email draft</a><button type="button" onClick={copyDraft} className="studio-text-button">Copy the enquiry</button></div>
        <p className="studio-discussion-hint">This keeps the selected project in your draft. Review and send it in your email app; nothing is sent or stored by this page.</p>
        {draftShown ? <div className="studio-draft-preview"><label htmlFor={`${questionId}-draft`}>Your draft</label><textarea id={`${questionId}-draft`} readOnly rows={9} value={`To: ${project.recipient}\nSubject: ${draft.subject}\n\n${draft.body}`} onFocus={event => event.currentTarget.select()} /></div> : null}
      </div>
    </section>
    <div className="ex-model-note"><span className="studio-label">About this model</span><p>{experiment.limit}</p></div>
    {experiment.sources.length ? <details className="ex-research"><summary>Research behind the design <span aria-hidden="true">＋</span></summary><p className="ex-research-intro">These sources inform the question and method. They do not establish outcomes for this studio format.</p><ul>{experiment.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a><p>{source.relevance}</p></li>)}</ul></details> : null}
  </section>;
}

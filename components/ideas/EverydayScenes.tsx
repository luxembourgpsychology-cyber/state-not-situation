"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ExperimentSnapshot, SceneInteractionProps } from "@/lib/ideas/experiment";
import type { EverydayExperiment, MessageExperiment, PerspectivesExperiment, WalkExperiment } from "@/lib/ideas/experiments-everyday";

type SceneProps<T> = { experiment: T } & SceneInteractionProps;

function useSnapshot(snapshot: ExperimentSnapshot, onSnapshot: SceneInteractionProps["onSnapshot"]) {
  const serialized = JSON.stringify(snapshot);
  useEffect(() => { onSnapshot?.(JSON.parse(serialized) as ExperimentSnapshot); }, [serialized, onSnapshot]);
}

function Reset({ onClick }: { onClick: () => void }) {
  return <button type="button" className="ex-everyday-reset ex-magnetic" onClick={onClick}><span>Reset <span aria-hidden="true">↺</span></span></button>;
}

function MessageScene({ experiment: e, onSnapshot }: SceneProps<MessageExperiment>) {
  const [enabled, setEnabled] = useState<string[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const [checked, setChecked] = useState(false);
  const [decisionId, setDecisionId] = useState("");
  const [resetCount, setResetCount] = useState(0);
  const processChoice = useRef<HTMLInputElement>(null);
  const uid = useId();
  useEffect(() => { if (checked) processChoice.current?.focus(); }, [checked]);
  const status = enabled.length === 0 ? e.status.none : enabled.length === e.clauses.length ? e.status.all : e.status.some;
  const decision = e.process.decisions.find(item => item.id === decisionId);
  const revision = e.clauses.map(clause => enabled.includes(clause.id) ? clause.after : clause.before);
  useSnapshot({
    summary: `${e.labels.revision}: ${enabled.length} / ${e.clauses.length}`,
    details: [e.subject, e.greeting, ...revision, e.closing,
      ...e.clauses.filter(clause => enabled.includes(clause.id)).map(clause => `${clause.label}: ${clause.explanation}`),
      checked ? e.process.obstacle : e.process.unchecked,
      ...(decision ? [decision.label, decision.result, decision.owner] : [])],
    nextQuestion: decision?.nextQuestion ?? e.process.question,
  }, onSnapshot);

  function toggle(id: string) {
    const clause = e.clauses.find(item => item.id === id)!;
    const wasEnabled = enabled.includes(id);
    setEnabled(current => wasEnabled ? current.filter(value => value !== id) : [...current, id]);
    setAnnouncement(`${clause.label}. ${wasEnabled ? e.labels.restored : e.labels.current}: ${wasEnabled ? clause.before : clause.after}`);
  }
  function reset() { setEnabled([]); setChecked(false); setDecisionId(""); setResetCount(value => value + 1); setAnnouncement(e.status.none); }

  return <div className="ex-everyday ex-message">
    <div className="ex-everyday-toolbar"><p className="ex-everyday-status">{status}</p><Reset onClick={reset} /></div>
    <section className="ex-message-editor" aria-labelledby={`${uid}-controls`}>
      <div className="ex-everyday-section-head"><h3 id={`${uid}-controls`}>{e.labels.controls}</h3><span className="ex-everyday-kicker">{e.labels.diagram}</span></div>
      {e.clauses.map((clause, index) => {
        const active = enabled.includes(clause.id);
        const clauseId = `${uid}-${clause.id}`;
        return <article className={`ex-clause-editor ${active ? "is-on" : ""}`} key={clause.id}>
          <div className="ex-clause-editor-heading"><span className="ex-clause-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><div><h4>{clause.label}</h4><p id={`${clauseId}-question`}>{clause.question}</p></div>
            <button type="button" role="switch" aria-label={clause.label} aria-checked={active} aria-describedby={`${clauseId}-question`} aria-controls={`${clauseId}-result`} className="ex-lever-button ex-magnetic" onClick={() => toggle(clause.id)}><span className="ex-lever-content"><span className="ex-switch" aria-hidden="true"><span /></span></span></button>
          </div>
          <div className="ex-clause-comparison"><div><span className="ex-everyday-kicker">{e.labels.original}</span><p>{clause.before}</p></div><div className={active ? "is-revised" : ""} id={`${clauseId}-result`}><span className="ex-everyday-kicker">{e.labels.current}</span><p>{active ? clause.after : clause.before}</p></div></div>
          <p className="ex-clause-rationale">{active ? clause.explanation : clause.signalBefore}</p>
        </article>;
      })}
    </section>
    <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{announcement}</p>
    <details className="ex-full-message" key={resetCount}><summary>{e.labels.fullMessage}</summary><article className="ex-letter ex-letter-revision"><p className="ex-letter-subject"><span>{e.labels.subject}</span> {e.subject}</p><p>{e.greeting}</p>{revision.map((text, index) => <p className="ex-letter-clause" key={e.clauses[index].id}>{text}</p>)}<p className="ex-letter-closing">{e.closing}</p></article></details>
    <section className="ex-decision-board" aria-labelledby={`${uid}-process`}>
      <div className="ex-everyday-section-head"><h3 id={`${uid}-process`}>{e.process.title}</h3>{!checked && <button type="button" className="ex-context-next ex-magnetic" aria-expanded={checked} aria-controls={`${uid}-obstacle`} onClick={() => setChecked(true)}><span>{e.process.check} <span aria-hidden="true">→</span></span></button>}</div>
      <div id={`${uid}-obstacle`}>{!checked ? <p>{e.process.unchecked}</p> : <><p className="ex-unresolved-constraint">{e.process.obstacle}</p><fieldset className="ex-decision-options"><legend>{e.process.question}</legend>{e.process.decisions.map((item, index) => <label key={item.id} className={decisionId === item.id ? "is-selected" : ""}><input ref={index === 0 ? processChoice : undefined} type="radio" name={`${uid}-decision`} value={item.id} checked={decisionId === item.id} onChange={() => setDecisionId(item.id)} /><span>{item.label}</span></label>)}</fieldset>{decision && <div className="ex-decision-result" role="status"><p>{decision.result}</p><p className="ex-decision-owner">{decision.owner}</p></div>}</>}</div>
    </section>
    <section className="ex-everyday-facts ex-message-facts"><h3>{e.labels.constants}</h3><ul>{e.facts.map(fact => <li key={fact}>{fact}</li>)}</ul></section>
  </div>;
}

function PerspectivesScene({ experiment: e, onSnapshot }: SceneProps<PerspectivesExperiment>) {
  const [personIndex, setPersonIndex] = useState(0);
  const [draft, setDraft] = useState("");
  const [initial, setInitial] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [current, setCurrent] = useState("");
  const [actionId, setActionId] = useState("");
  const revealButton = useRef<HTMLButtonElement>(null);
  const currentChoices = useRef<HTMLFieldSetElement>(null);
  const uid = useId();
  const person = e.people[personIndex];
  const other = e.people[personIndex === 0 ? 1 : 0];
  const firstReading = person.interpretations.find(item => item.id === initial);
  const draftReading = person.interpretations.find(item => item.id === draft);
  const currentReading = person.interpretations.find(item => item.id === current);
  const action = e.decisionBoard.actions.find(item => item.id === actionId);
  const stage = e.stages[revealed ? e.stages.length - 1 : 0];
  useEffect(() => { if (initial && !revealed) revealButton.current?.focus(); }, [initial, revealed]);
  useEffect(() => { if (revealed) currentChoices.current?.focus(); }, [revealed]);
  useSnapshot({
    summary: `${person.name} · ${revealed ? e.labels.revised : e.labels.initial}`,
    details: [person.received, person.knows,
      `${initial ? e.labels.initial : e.labels.draft}: ${firstReading?.label ?? draftReading?.label ?? e.labels.pending}`,
      ...(revealed ? [other.knows, ...stage.sharedFacts, `${e.labels.revised}: ${currentReading?.label ?? e.labels.pending}`, e.labels.noVerdict, e.decisionBoard.constraint] : []),
      ...(action ? [action.label, action.status, action.result, `${e.labels.authority}: ${action.authority}`] : [])],
    nextQuestion: action?.nextQuestion ?? (revealed ? e.decisionBoard.question : e.labels.interpretation),
  }, onSnapshot);

  function restart(index = 0) { setPersonIndex(index); setDraft(""); setInitial(null); setRevealed(false); setCurrent(""); setActionId(""); }
  function readings(value: string, change: (id: string) => void, group: string) {
    return person.interpretations.map(item => <label className={value === item.id ? "is-selected" : ""} key={item.id}><input type="radio" name={`${uid}-${group}`} value={item.id} checked={value === item.id} onChange={() => change(item.id)} /><span>{item.label}</span></label>);
  }

  return <div className={`ex-everyday ex-perspectives ex-context-stage-${revealed ? 2 : 0}`}>
    <div className="ex-everyday-toolbar"><p className="ex-everyday-status" role="status">{stage.status}</p><Reset onClick={() => restart()} /></div>
    <section className="ex-role-briefing" aria-labelledby={`${uid}-role`}>
      <h3 id={`${uid}-role`}>{e.labels.chooseRole}</h3><div className="ex-role-buttons" role="group" aria-labelledby={`${uid}-role`}>{e.people.map((item, index) => <button type="button" className="ex-context-next ex-magnetic" key={item.id} aria-pressed={personIndex === index} onClick={() => restart(index)}><span>{item.name}<small>{item.role}</small></span></button>)}</div>
      <article className="ex-person-card"><div className="ex-person-heading"><span className="ex-person-monogram" aria-hidden="true">{person.name.charAt(0)}</span><div><h3>{person.name}</h3><p>{person.role}</p></div></div><p className="ex-everyday-kicker">{e.labels.received}</p><blockquote>{person.received}</blockquote><p className="ex-everyday-kicker">{e.labels.knows}</p><p className="ex-person-fact">{person.knows}</p></article>
      {!initial ? <div className="ex-reading-commit"><fieldset className="ex-interpretations"><legend>{e.labels.interpretation}</legend>{readings(draft, setDraft, "initial")}</fieldset><button type="button" className="ex-context-next ex-magnetic" disabled={!draft} onClick={() => { setInitial(draft); setCurrent(draft); }}><span>{e.labels.commit} <span aria-hidden="true">→</span></span></button></div> : <p className="ex-reading-checkpoint"><span className="ex-everyday-kicker">{e.labels.initial}</span>{firstReading?.label}</p>}
      {initial && !revealed && <button type="button" ref={revealButton} className="ex-context-next ex-reveal-button ex-magnetic" aria-expanded={revealed} aria-controls={`${uid}-reveal`} onClick={() => setRevealed(true)}><span>{e.labels.reveal} <span aria-hidden="true">→</span></span></button>}
    </section>
    <div id={`${uid}-reveal`} className="ex-context-reveal">{revealed && <>
      <section className="ex-missing-briefing"><span className="ex-everyday-kicker">{e.labels.context} · {other.name}</span><p>{other.knows}</p></section>
      <fieldset className="ex-interpretations ex-revised-readings" ref={currentChoices} tabIndex={-1}><legend>{e.labels.revised}</legend>{readings(current, setCurrent, "current")}</fieldset>
      <div className="ex-reading-comparison"><p><span className="ex-everyday-kicker">{e.labels.initial}</span>{firstReading?.label}</p><p><span className="ex-everyday-kicker">{e.labels.revised}</span>{currentReading?.label}</p></div>
      <p className="ex-reading-detail">{currentReading?.detail}</p><p className="ex-reading-verdict">{e.labels.noVerdict}</p>
      <section className="ex-decision-board" aria-labelledby={`${uid}-action`}><h3 id={`${uid}-action`}>{e.decisionBoard.title}</h3><p className="ex-unresolved-constraint">{e.decisionBoard.constraint}</p><fieldset className="ex-decision-options"><legend>{e.decisionBoard.question}</legend>{e.decisionBoard.actions.map(item => <label key={item.id} className={actionId === item.id ? "is-selected" : ""}><input type="radio" name={`${uid}-action`} value={item.id} checked={actionId === item.id} onChange={() => setActionId(item.id)} /><span>{item.label}</span></label>)}</fieldset>{action && <div className="ex-decision-result" role="status"><strong>{action.status}</strong><p>{action.result}</p><p className="ex-decision-owner">{e.labels.authority}: {action.authority}</p><p>{action.nextQuestion}</p></div>}</section>
      <section className="ex-everyday-facts ex-context-shared"><h3>{e.labels.shared}</h3><ul>{stage.sharedFacts.map(fact => <li key={fact}>{fact}</li>)}</ul></section>
    </>}</div>
  </div>;
}

const landmarks = { phone: { x: 405, y: 205 }, clock: { x: 570, y: 93 }, door: { x: 575, y: 238 } };

function WalkDrawing({ experiment: e, index }: { experiment: WalkExperiment; index: number }) {
  const perspective = e.perspectives[index];
  const target = landmarks[perspective.attention];
  return <div className="ex-walk-drawing" data-attention={perspective.attention}>
    <svg viewBox="0 0 720 380" fill="none" role="img" aria-label={`${e.labels.scene}: ${perspective.attentionLabel}`}>
      <path className="ex-walk-ground" d="M30 304 C175 294 245 314 363 301 S586 297 693 305 M80 324 L175 321 M250 330 L405 327 M489 322 L626 325"/>
      <path className="ex-walk-architecture" d="M496 282 V52 H670 V287 M510 59 L653 47 M511 61 V82 M528 126 H651 M527 137 H651 M528 148 H651 M650 168 V286 M539 283 V177 H612 V285 M544 181 H607 V283 M601 231 V243"/>
      <circle className="ex-walk-clock" cx="570" cy="93" r="25"/><path className="ex-walk-clock" d="M570 75 V93 L584 102 M567 71 H573 M590 90 V96 M567 115 H573 M546 90 V96"/>
      <path className="ex-walk-tree" d="M130 299 L138 144 M138 216 L110 186 M137 186 L164 156 M136 167 L122 133 M137 247 L160 222"/>
      <path className="ex-walk-tree" d="M91 170 C57 151 68 117 85 109 C62 79 90 51 115 65 C128 29 174 38 179 69 C213 66 221 103 199 122 C216 150 189 180 167 167 C142 192 115 182 91 170Z"/>
      <path className="ex-bench" d="M232 227 H454 V245 H232 Z M238 192 H448 V207 H238 Z M246 210 V226 M434 210 V226 M249 246 L240 293 M435 246 L444 293 M257 252 H428 M240 293 H257 M429 293 H447"/>
      <path className="ex-bench-detail" d="M243 198 H437 M242 234 H442 M249 246 L252 277 M435 246 L432 277"/>
      <circle className="ex-walk-person" cx="350" cy="146" r="20"/>
      <path className="ex-walk-person" d="M337 165 C326 181 323 206 328 227 L374 229 L383 268 L371 291 M359 167 C377 171 376 186 389 200 L403 199 M337 181 L350 208 L389 207 M333 229 L351 257 L341 291 M337 292 H353 M366 293 H382"/>
      <path className="ex-walk-phone" d="M397 187 L413 191 L407 215 L391 211 Z M400 190 L409 193"/>
      <path className="ex-walk-attention-base" d={`M360 158 Q${target.x - 60} ${target.y - 80} ${target.x} ${target.y}`}/>
      <path className="ex-walk-attention-flow" d={`M360 158 Q${target.x - 60} ${target.y - 80} ${target.x} ${target.y}`}/>
      {(Object.entries(landmarks) as [keyof typeof landmarks, { x: number; y: number }][]).map(([id, point]) => <g className={`ex-walk-landmark ${id === perspective.attention ? "is-focused" : ""}`} key={id}><circle cx={point.x} cy={point.y} r="34"/><circle className="ex-walk-landmark-dot" cx={point.x} cy={point.y} r="4"/></g>)}
      <path className="ex-walk-cloud" d="M237 79 C244 56 270 55 281 72 C298 65 317 74 319 91 H224 C224 83 230 79 237 79Z"/>
    </svg>
    <div className="ex-walk-landmark-labels" aria-hidden="true"><span className={perspective.attention === "phone" ? "is-focused" : ""}>{e.landmarks.phone}</span><span className={perspective.attention === "clock" ? "is-focused" : ""}>{e.landmarks.clock}</span><span className={perspective.attention === "door" ? "is-focused" : ""}>{e.landmarks.door}</span></div>
    <p className="ex-walk-attention-caption"><span className="ex-everyday-kicker">{e.labels.attention}</span>{perspective.attentionLabel}</p>
  </div>;
}

function WalkScene({ experiment: e, onSnapshot }: SceneProps<WalkExperiment>) {
  const [index, setIndex] = useState(0);
  const [replyIndex, setReplyIndex] = useState(0);
  const [question, setQuestion] = useState("");
  const perspective = e.perspectives[index];
  const reply = e.replies[replyIndex];
  const uid = useId();
  useSnapshot({
    summary: `${perspective.label} · ${reply.label}`,
    details: [e.sharedMessage, e.sharedPurpose, perspective.context, ...perspective.transcript,
      `${e.labels.information}: ${reply.message ?? reply.label}`,
      ...reply.observed.map(item => `${e.labels.evidence}: ${item}`),
      ...reply.supports.map(item => `${e.labels.supports}: ${item}`),
      ...reply.unknown.map(item => `${e.labels.unknown}: ${item}`)],
    nextQuestion: question.trim() || reply.nextQuestion,
  }, onSnapshot);
  function reset() { setIndex(0); setReplyIndex(0); setQuestion(""); }

  return <div className="ex-everyday ex-walk">
    <div className="ex-everyday-toolbar"><p className="ex-everyday-status" role="status">{perspective.status}</p><Reset onClick={reset} /></div>
    <div className="ex-walk-fixed-task"><p className="ex-everyday-kicker">{e.labels.message}</p><blockquote>{e.sharedMessage}</blockquote><p><span className="ex-everyday-kicker">{e.labels.purpose}</span>{e.sharedPurpose}</p></div>
    <div className="ex-walk-console"><div className="ex-everyday-section-head"><h3 id={`${uid}-perspectives`}>{e.labels.perspective}</h3><button type="button" className="ex-walk-play ex-magnetic" aria-controls={`${uid}-story`} onClick={() => setIndex(value => (value + 1) % e.perspectives.length)}><span>{e.labels.next} <span aria-hidden="true">→</span></span></button></div><div className="ex-walk-perspective-buttons" role="group" aria-labelledby={`${uid}-perspectives`}>{e.perspectives.map((item, itemIndex) => <button type="button" className={`ex-walk-perspective ex-magnetic ${index === itemIndex ? "is-selected" : ""}`} aria-pressed={index === itemIndex} aria-controls={`${uid}-story`} onClick={() => setIndex(itemIndex)} key={item.id}><span><span className="ex-walk-option-number" aria-hidden="true">{String(itemIndex + 1).padStart(2, "0")}</span><span>{item.label}<small>{item.name}</small></span><span className="ex-walk-option-dot" aria-hidden="true" /></span></button>)}</div><p className="ex-walk-silent-note">{e.labels.silent}</p></div>
    <div className="ex-walk-active" id={`${uid}-story`}><WalkDrawing experiment={e} index={index} /><section className="ex-walk-transcript" aria-labelledby={`${uid}-transcript`}><p className="ex-everyday-kicker">{e.labels.transcript}</p><h3 id={`${uid}-transcript`}>{perspective.name}</h3><p className="ex-walk-context">{perspective.context}</p><div className="ex-walk-transcript-text">{perspective.transcript.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div><div className="ex-walk-reflection"><span className="ex-everyday-kicker">{e.labels.reflection}</span><p>{perspective.reflection}</p></div></section></div>
    <section className="ex-walk-evidence" aria-labelledby={`${uid}-information`}><h3 id={`${uid}-information`}>{e.labels.information}</h3><div className="ex-reply-buttons" role="group" aria-labelledby={`${uid}-information`}>{e.replies.map((item, itemIndex) => <button type="button" className="ex-context-next ex-magnetic" aria-pressed={replyIndex === itemIndex} aria-controls={`${uid}-evidence`} key={item.id} onClick={() => { setReplyIndex(itemIndex); setQuestion(""); }}><span>{item.label}</span></button>)}</div>
      <div id={`${uid}-evidence`} className="ex-evidence-result"><p className="ex-evidence-message" role="status">{reply.message ?? e.sharedEvent}</p><div className="ex-evidence-columns">{([{ label: e.labels.evidence, items: reply.observed }, { label: e.labels.supports, items: reply.supports }, { label: e.labels.unknown, items: reply.unknown }]).map(group => <section key={group.label}><h4>{group.label}</h4><ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul></section>)}</div></div>
      <label className="ex-next-question" htmlFor={`${uid}-question`}>{e.labels.yourQuestion}<textarea id={`${uid}-question`} value={question} maxLength={240} placeholder={reply.nextQuestion} onChange={event => setQuestion(event.target.value)} /></label>
    </section>
  </div>;
}

export function EverydayScene({ experiment, onSnapshot, motionEnabled }: SceneProps<EverydayExperiment>) {
  const interaction = { onSnapshot, motionEnabled };
  switch (experiment.kind) {
    case "message": return <MessageScene key={experiment.title} experiment={experiment} {...interaction} />;
    case "perspectives": return <PerspectivesScene key={experiment.title} experiment={experiment} {...interaction} />;
    case "walk": return <WalkScene key={experiment.title} experiment={experiment} {...interaction} />;
  }
}

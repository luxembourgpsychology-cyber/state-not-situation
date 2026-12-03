"use client";

import { useEffect, useId, useState } from "react";
import type {
  EverydayExperiment,
  MessageExperiment,
  PerspectivesExperiment,
  WalkExperiment,
} from "@/lib/ideas/experiments-everyday";

function Reset({ onClick }: { onClick: () => void }) {
  return <button type="button" className="ex-everyday-reset ex-magnetic" onClick={onClick}><span>Reset <span aria-hidden="true">↺</span></span></button>;
}

function MessageScene({ experiment: e }: { experiment: MessageExperiment }) {
  const [enabled, setEnabled] = useState<string[]>([]);
  const [last, setLast] = useState<string | null>(null);
  const uid = useId();
  const count = enabled.length;
  const status = count === 0 ? e.status.none : count === e.clauses.length ? e.status.all : e.status.some;
  const insight = e.clauses.find((clause) => clause.id === last && enabled.includes(clause.id))?.explanation ?? e.initialInsight;

  function toggle(id: string) {
    setEnabled((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
    setLast(id);
  }

  return <div className="ex-everyday ex-message">
    <div className="ex-everyday-toolbar">
      <p className="ex-everyday-status" role="status" aria-live="polite">{status}</p>
      <Reset onClick={() => { setEnabled([]); setLast(null); }} />
    </div>

    <div className="ex-message-papers">
      <article className="ex-letter ex-letter-original" aria-label={e.labels.original}>
        <div className="ex-letter-heading"><span className="ex-everyday-kicker">{e.labels.original}</span><span className="ex-paper-mark" aria-hidden="true">↗</span></div>
        <p className="ex-letter-subject"><span>{e.labels.subject}</span> {e.subject}</p>
        <p>{e.greeting}</p>
        {e.clauses.map((clause, index) => <p className="ex-letter-clause" key={clause.id}><span className="ex-clause-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{clause.before}</p>)}
        <p className="ex-letter-closing">{e.closing}</p>
      </article>
      <article className="ex-letter ex-letter-revision" aria-label={e.labels.revision}>
        <div className="ex-letter-heading"><span className="ex-everyday-kicker">{e.labels.revision}</span><span className="ex-paper-mark" aria-hidden="true">↗</span></div>
        <p className="ex-letter-subject"><span>{e.labels.subject}</span> {e.subject}</p>
        <p>{e.greeting}</p>
        {e.clauses.map((clause, index) => <p className={`ex-letter-clause ${enabled.includes(clause.id) ? "is-revised" : ""}`} key={clause.id}><span className="ex-clause-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{enabled.includes(clause.id) ? clause.after : clause.before}</p>)}
        <p className="ex-letter-closing">{e.closing}</p>
      </article>
    </div>

    <section className="ex-message-switchboard" aria-labelledby={`${uid}-controls`}>
      <div className="ex-everyday-section-head"><h3 id={`${uid}-controls`}>{e.labels.controls}</h3><span className="ex-everyday-kicker">{e.labels.diagram}</span></div>
      <div className="ex-message-levers">
        {e.clauses.map((clause, index) => {
          const active = enabled.includes(clause.id);
          return <div className={`ex-message-lever ${active ? "is-on" : ""}`} key={clause.id}>
            <div className="ex-signal-track" aria-hidden="true"><span>{String(index + 1).padStart(2, "0")}</span><svg viewBox="0 0 280 56" fill="none"><path className="ex-signal-base" d="M8 28 H80 C110 28 110 12 140 12 S170 28 200 28 H272"/><path className="ex-signal-flow" d="M8 28 H80 C110 28 110 12 140 12 S170 28 200 28 H272"/><circle cx="8" cy="28" r="4"/><circle cx="272" cy="28" r="4"/></svg></div>
            <button type="button" role="switch" aria-checked={active} aria-describedby={`${uid}-${clause.id}`} className="ex-lever-button ex-magnetic" onClick={() => toggle(clause.id)}>
              <span className="ex-lever-content"><span>{clause.label}</span><span className="ex-switch" aria-hidden="true"><span /></span></span>
            </button>
            <p className="ex-lever-question" id={`${uid}-${clause.id}`}>{clause.question}</p>
            <p className="ex-signal-label">{active ? clause.signalAfter : clause.signalBefore}</p>
          </div>;
        })}
      </div>
    </section>

    <div className="ex-everyday-findings">
      <section className="ex-everyday-insight"><h3>{e.labels.insight}</h3><p>{insight}</p></section>
      <section className="ex-everyday-facts"><h3>{e.labels.constants}</h3><ul>{e.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul></section>
    </div>
  </div>;
}

function PerspectivesScene({ experiment: e }: { experiment: PerspectivesExperiment }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [readings, setReadings] = useState<Record<string, string>>({});
  const uid = useId();
  const stage = e.stages[stageIndex];

  return <div className={`ex-everyday ex-perspectives ex-context-stage-${stageIndex}`}>
    <div className="ex-everyday-toolbar"><p className="ex-everyday-status" role="status" aria-live="polite">{stage.status}</p><Reset onClick={() => { setStageIndex(0); setReadings({}); }} /></div>

    <div className="ex-context-diagram" role="img" aria-label={`${e.labels.bridge}: ${stage.bridgeLabel}`}>
      <div className="ex-context-person-label"><span className="ex-everyday-kicker">{e.people[0].name}</span><span>{e.people[0].role}</span></div>
      <svg viewBox="0 0 800 200" fill="none" aria-hidden="true">
        <circle className="ex-context-orbit" cx="100" cy="95" r="68"/><circle className="ex-context-orbit" cx="700" cy="95" r="68"/>
        <circle className="ex-context-head" cx="100" cy="72" r="17"/><path className="ex-context-body" d="M64 133 C66 92 134 92 136 133 M81 85 L76 110 M119 85 L124 110"/>
        <circle className="ex-context-head" cx="700" cy="72" r="17"/><path className="ex-context-body" d="M664 133 C666 92 734 92 736 133 M681 85 L676 110 M719 85 L724 110"/>
        <path className="ex-bridge-ghost" d="M168 95 C245 95 270 40 400 40 S555 95 632 95"/>
        <path className="ex-bridge-half ex-bridge-left" d="M168 95 C245 95 270 40 400 40"/>
        <path className="ex-bridge-half ex-bridge-right" d="M400 40 C530 40 555 95 632 95"/>
        <path className="ex-context-ground" d="M168 125 H632" strokeDasharray="2 9"/>
        <circle className="ex-bridge-joint" cx="400" cy="40" r="7"/>
        <path className="ex-context-pulse" d="M339 122 H375 L386 100 L399 147 L412 109 L424 122 H461"/>
      </svg>
      <div className="ex-context-person-label"><span className="ex-everyday-kicker">{e.people[1].name}</span><span>{e.people[1].role}</span></div>
      <p className="ex-bridge-caption">{stage.bridgeLabel}</p>
    </div>

    <div className="ex-perspective-people">
      {e.people.map((person, index) => {
        const selected = person.interpretations.find((reading) => reading.id === readings[person.id]);
        return <article className="ex-person-card" key={person.id}>
          <div className="ex-person-heading"><span className="ex-person-monogram" aria-hidden="true">{person.name.charAt(0)}</span><div><h3>{person.name}</h3><p>{person.role}</p></div></div>
          <p className="ex-everyday-kicker">{e.labels.received}</p><blockquote>{person.received}</blockquote>
          <p className="ex-everyday-kicker">{e.labels.knows}</p><p className="ex-person-fact">{person.knows}</p>
          <fieldset className="ex-interpretations"><legend>{e.labels.interpretation}</legend>{person.interpretations.map((reading) => <label className={readings[person.id] === reading.id ? "is-selected" : ""} key={reading.id}><input type="radio" name={`${uid}-${person.id}`} value={reading.id} checked={readings[person.id] === reading.id} onChange={() => setReadings((current) => ({ ...current, [person.id]: reading.id }))}/><span>{reading.label}</span></label>)}</fieldset>
          {selected && <p className="ex-reading-detail"><span className="ex-everyday-kicker">{e.labels.selection}</span>{selected.detail}</p>}
          <p className={`ex-person-reveal ${stageIndex > 0 ? "is-revealed" : ""}`}>{index === 0 ? stage.left : stage.right}</p>
        </article>;
      })}
    </div>

    <section className="ex-context-console" aria-labelledby={`${uid}-context`}>
      <div className="ex-everyday-section-head"><h3 id={`${uid}-context`}>{e.labels.context}</h3><span className="ex-everyday-kicker">{stage.label}</span></div>
      <div className="ex-context-range"><input aria-label={e.labels.context} aria-valuetext={stage.label} type="range" min="0" max={e.stages.length - 1} step="1" value={stageIndex} onChange={(event) => setStageIndex(Number(event.target.value))}/><button type="button" className="ex-context-next ex-magnetic" onClick={() => setStageIndex((value) => Math.min(value + 1, e.stages.length - 1))} disabled={stageIndex === e.stages.length - 1}><span>{e.labels.next} <span aria-hidden="true">→</span></span></button></div>
      <div className="ex-context-ticks" aria-hidden="true">{e.stages.map((item, index) => <span className={index === stageIndex ? "is-current" : ""} key={item.id}>{item.label}</span>)}</div>
      <div className="ex-everyday-findings"><section className="ex-everyday-facts"><h3>{e.labels.shared}</h3><ul>{stage.sharedFacts.map((fact) => <li key={fact}>{fact}</li>)}</ul></section><section className="ex-everyday-insight"><h3>{e.labels.remains}</h3><p>{stage.remains}</p></section></div>
    </section>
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

function WalkScene({ experiment: e }: { experiment: WalkExperiment }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const perspective = e.perspectives[index];
  const uid = useId();

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (index >= e.perspectives.length - 1) setPlaying(false);
      else setIndex((value) => value + 1);
    }, 8500);
    return () => window.clearTimeout(timer);
  }, [playing, index, e.perspectives.length]);

  function togglePlay() {
    if (playing) setPlaying(false);
    else {
      if (index === e.perspectives.length - 1) setIndex(0);
      setPlaying(true);
    }
  }

  return <div className="ex-everyday ex-walk">
    <div className="ex-everyday-toolbar"><p className="ex-everyday-status" role="status" aria-live="polite">{perspective.status}</p><Reset onClick={() => { setIndex(0); setPlaying(false); }} /></div>
    <div className="ex-walk-place"><span className="ex-everyday-kicker">{e.labels.location}</span><p>{e.location}</p><span className="ex-walk-coordinate" aria-hidden="true">+ ───── +</span></div>
    <WalkDrawing experiment={e} index={index} />
    <div className="ex-walk-console">
      <div className="ex-everyday-section-head"><h3 id={`${uid}-perspectives`}>{e.labels.perspective}</h3><button type="button" className="ex-walk-play ex-magnetic" onClick={togglePlay} aria-pressed={playing}><span><span aria-hidden="true">{playing ? "Ⅱ" : "▷"}</span> {playing ? e.labels.pause : e.labels.play}</span></button></div>
      <div className="ex-walk-perspective-buttons" role="group" aria-labelledby={`${uid}-perspectives`}>{e.perspectives.map((item, itemIndex) => <button type="button" className={`ex-walk-perspective ex-magnetic ${index === itemIndex ? "is-selected" : ""}`} aria-pressed={index === itemIndex} onClick={() => { setIndex(itemIndex); setPlaying(false); }} key={item.id}><span><span className="ex-walk-option-number" aria-hidden="true">{String(itemIndex + 1).padStart(2, "0")}</span><span>{item.label}<small>{item.name}</small></span><span className="ex-walk-option-dot" aria-hidden="true"/></span></button>)}</div>
      <p className="ex-walk-silent-note">{e.labels.silent}</p>
    </div>
    <div className="ex-walk-story">
      <section className="ex-walk-transcript" aria-labelledby={`${uid}-transcript`}><p className="ex-everyday-kicker">{e.labels.transcript}</p><h3 id={`${uid}-transcript`}>{perspective.name}</h3><p className="ex-walk-context">{perspective.context}</p><div className="ex-walk-transcript-text">{perspective.transcript.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div><div className="ex-walk-reflection"><span className="ex-everyday-kicker">{e.labels.reflection}</span><p>{perspective.reflection}</p></div></section>
      <section className="ex-everyday-facts"><h3>{e.labels.constants}</h3><p className="ex-walk-shared-event">{e.sharedEvent}</p><ul>{e.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul></section>
    </div>
  </div>;
}

export function EverydayScene({ experiment }: { experiment: EverydayExperiment }) {
  switch (experiment.kind) {
    case "message": return <MessageScene key={experiment.title} experiment={experiment} />;
    case "perspectives": return <PerspectivesScene key={experiment.title} experiment={experiment} />;
    case "walk": return <WalkScene key={experiment.title} experiment={experiment} />;
  }
}

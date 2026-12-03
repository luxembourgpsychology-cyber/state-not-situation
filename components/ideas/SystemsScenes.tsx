"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import type { SceneInteractionProps } from "@/lib/ideas/experiment";
import {
  chooseStakesAction,
  scoreStakesAction,
  type EditionExperiment,
  type ReviewExperiment,
  type StakesExperiment,
  type StakesWeights,
  type SystemsExperiment,
} from "@/lib/ideas/experiments-systems";

function ResetButton({ onClick }: { onClick: () => void }) {
  return <button type="button" className="ex-sys-button ex-sys-reset ex-magnetic" onClick={onClick}><span>Reset <i aria-hidden="true">↺</i></span></button>;
}

function EditionScene({ experiment, onSnapshot, motionEnabled }: { experiment: EditionExperiment } & SceneInteractionProps) {
  const [side, setSide] = useState(0);
  const [opened, setOpened] = useState(false);
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [evidenceIndex, setEvidenceIndex] = useState<number | null>(null);
  const id = useId();
  const reading = experiment.readings[side];
  const other = experiment.readings[side === 0 ? 1 : 0];
  const evidence = evidenceIndex === null ? undefined : experiment.evidence.records[evidenceIndex];
  const reset = () => { setSide(0); setOpened(false); setEvidenceOpen(false); setEvidenceIndex(null); };

  useEffect(() => {
    onSnapshot?.({
      summary: opened ? experiment.shared.title : `${reading.byline}: ${reading.title}`,
      details: [
        `${reading.byline}: ${reading.title}`,
        ...reading.body,
        reading.claim,
        ...experiment.shared.facts.map(fact => `${fact.label}: ${fact.text}`),
        evidence ? `${evidence.label}. ${evidence.source} ${evidence.record}` : experiment.evidence.unread,
        ...(evidence ? [evidence.finding, evidence.correction] : []),
      ],
      nextQuestion: evidence?.question ?? experiment.shared.question,
    });
  }, [experiment, reading, opened, evidence, onSnapshot]);

  return <section className="ex-systems ex-edition" aria-label={experiment.title} data-motion={motionEnabled === false ? "paused" : undefined}>
    <div className="ex-sys-toolbar">
      <div className="ex-sys-views" role="group" aria-label="View">
        {experiment.readings.map((item, index) => <button key={item.id} type="button" className="ex-sys-button ex-magnetic" aria-pressed={!opened && side === index} aria-controls={id} onClick={() => { setSide(index); setOpened(false); }}><span>{item.label}</span></button>)}
        <button type="button" className="ex-sys-button ex-magnetic" aria-pressed={opened} aria-controls={id} onClick={() => setOpened(true)}><span>{experiment.shared.label}</span></button>
      </div>
      <ResetButton onClick={reset} />
    </div>

    <div id={id} className={`ex-edition-stage ${opened ? "is-open" : ""}`} data-side={side}>
      <svg className="ex-edition-rig" viewBox="0 0 1000 640" preserveAspectRatio="none" aria-hidden="true">
        <path d="M35 105H180M820 535H965M130 75V125M870 515V565" />
        <circle cx="35" cy="105" r="5" /><circle cx="965" cy="535" r="5" />
        <path d="M45 115C45 470 110 570 280 570M955 525C955 170 890 70 720 70" strokeDasharray="3 7" />
        <path d="m270 564 10 6-10 6m460-512-10 6 10 6" />
      </svg>
      {opened ? <div className="ex-edition-spread">
        <div className="ex-edition-margin"><span className="ex-sys-index">01</span><p>{experiment.readings[0].claim}</p><span className="ex-sys-meta">{experiment.readings[0].byline}</span></div>
        <article className="ex-edition-facts">
          <span className="ex-sys-meta">{experiment.shared.label}</span>
          <h3>{experiment.shared.title}</h3>
          <ol>{experiment.shared.facts.map((fact, index) => <li key={fact.label}><span className="ex-sys-index">{String(index + 1).padStart(2, "0")}</span><div><strong>{fact.label}</strong><p>{fact.text}</p></div></li>)}</ol>
          <p className="ex-edition-unresolved">{experiment.shared.unresolved}</p>
          <p className="ex-edition-question">{experiment.shared.question}</p>
        </article>
        <div className="ex-edition-margin"><span className="ex-sys-index">02</span><p>{experiment.readings[1].claim}</p><span className="ex-sys-meta">{experiment.readings[1].byline}</span></div>
      </div> : <article className="ex-edition-sheet" key={reading.id}>
        <div className="ex-edition-binding" aria-hidden="true"><i /><i /><i /></div>
        <div className="ex-edition-sheet-top"><span className="ex-sys-meta">{reading.label}</span><span className="ex-sys-index">{String(side + 1).padStart(2, "0")} / 02</span></div>
        <span className="ex-edition-author">{reading.byline}</span>
        <h3>{reading.title}</h3>
        <div className="ex-edition-body">{reading.body.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
        <blockquote>{reading.claim}</blockquote>
        <p className="ex-edition-footnote">{reading.footnote}</p>
        <svg className="ex-edition-seam" viewBox="0 0 200 30" aria-hidden="true"><path d="M0 15h65c15-20 35 20 50 0h85M100 0v30" /><circle cx="100" cy="15" r="5" /></svg>
      </article>}
    </div>

    <div className="ex-sys-bottom-controls">
      <button type="button" className="ex-sys-button ex-sys-primary ex-magnetic" aria-label={`Flip: ${other.label}`} onClick={() => { setOpened(false); setSide(side === 0 ? 1 : 0); }}><span>Flip <i aria-hidden="true">↶</i></span></button>
      <button type="button" className="ex-sys-button ex-magnetic" aria-expanded={opened} aria-controls={id} onClick={() => setOpened(!opened)}><span>{opened ? "Close" : "Open"} <i aria-hidden="true">{opened ? "−" : "+"}</i></span></button>
    </div>
    <section className="ex-edition-evidence" aria-label={experiment.evidence.label}>
      <button type="button" className="ex-sys-button ex-magnetic" aria-expanded={evidenceOpen} aria-controls={`${id}-evidence`} onClick={() => setEvidenceOpen(value => !value)}><span>{evidenceOpen ? experiment.evidence.close : experiment.evidence.open}<i aria-hidden="true">{evidenceOpen ? "−" : "+"}</i></span></button>
      {evidenceOpen && <div id={`${id}-evidence`} className="ex-edition-evidence-drawer">
        <p>{experiment.evidence.instruction}</p>
        <div className="ex-sys-views" role="group" aria-label={experiment.evidence.label}>{experiment.evidence.records.map((record, index) => <button key={record.id} type="button" className="ex-sys-button ex-magnetic" aria-pressed={evidenceIndex === index} onClick={() => setEvidenceIndex(index)}><span>{record.label}</span></button>)}</div>
        {evidence ? <div className="ex-edition-evidence-record" key={evidence.id}>
          <dl><div><dt>{experiment.evidence.claimLabel}</dt><dd>{evidence.claim}</dd></div><div><dt>{experiment.evidence.sourceLabel}</dt><dd>{evidence.source}</dd></div><div><dt>{experiment.evidence.recordLabel}</dt><dd>{evidence.record}</dd></div></dl>
          <div className="ex-edition-evidence-finding"><span className="ex-sys-meta">{experiment.evidence.findingLabel}</span><p>{evidence.finding}</p></div>
          <div className="ex-edition-evidence-correction"><span className="ex-sys-meta">{experiment.evidence.correctionLabel}</span><p>{evidence.correction}</p></div>
          <p className="ex-edition-question">{evidence.question}</p>
        </div> : <p className="ex-edition-unresolved">{experiment.evidence.unread}</p>}
      </div>}
    </section>
    <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{opened ? `${experiment.shared.label}. ${experiment.shared.question}` : `${reading.label}. ${reading.title}`}</p>
  </section>;
}

type DrawnConnection = { path: string; label: string; x: number; y: number; signal: string };

function ReviewScene({ experiment, onSnapshot, motionEnabled }: { experiment: ReviewExperiment } & SceneInteractionProps) {
  const [lensIndex, setLensIndex] = useState<number | null>(null);
  const [markedKey, setMarkedKey] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [decision, setDecision] = useState("");
  const [drawn, setDrawn] = useState<DrawnConnection[]>([]);
  const board = useRef<HTMLDivElement>(null);
  const lensGrid = useRef<HTMLDivElement>(null);
  const lensButtons = useRef(new Map<string, HTMLButtonElement>());
  const passages = useRef(new Map<string, HTMLButtonElement>());
  const id = useId();
  const lens = lensIndex === null ? undefined : experiment.lenses[lensIndex];
  const markedResponse = experiment.responses.find(response => response.segments.some(segment => `${response.id}:${segment.id}` === markedKey));
  const markedSegment = markedResponse?.segments.find(segment => `${markedResponse.id}:${segment.id}` === markedKey);

  function reset() { setLensIndex(null); setMarkedKey(null); setRevealed(false); setDecision(""); }

  useEffect(() => {
    onSnapshot?.({
      summary: revealed && lens ? `${experiment.reviewTask.comparisonLabel}: ${lens.label}` : experiment.reviewTask.pending,
      details: [
        `${experiment.case.title}: ${experiment.case.detail}`,
        ...experiment.case.facts,
        ...experiment.responses.map(response => `${response.label}: ${response.segments.map(segment => segment.text).join(" ")}`),
        lens ? `${lens.label}: ${lens.question}` : experiment.reviewTask.emptyLens,
        markedSegment ? `${experiment.reviewTask.selectedLabel} · ${markedResponse?.label}: “${markedSegment.text}”` : experiment.reviewTask.emptyMark,
        ...(revealed && lens ? lens.connections.map(connection => `${connection.label}: ${connection.note}`) : []),
        decision.trim() ? `${experiment.reviewTask.decisionQuestion} ${decision.trim()}` : experiment.reviewTask.emptyDecision,
      ],
      nextQuestion: experiment.reviewTask.decisionQuestion,
    });
  }, [experiment, lens, markedResponse, markedSegment, revealed, decision, onSnapshot]);

  useEffect(() => {
    const root = board.current;
    if (!root || !lens || !revealed) return;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = root.getBoundingClientRect();
        const start = lensButtons.current.get(lens.id)?.getBoundingClientRect();
        const gridBounds = lensGrid.current?.getBoundingClientRect();
        if (!start || !gridBounds) return;
        const startX = start.left + start.width / 2 - bounds.left;
        // On mobile the grid has two rows. All wire channels start below both rows.
        const startY = gridBounds.bottom - bounds.top + 8;
        setDrawn(lens.connections.flatMap((connection, index) => {
          const end = passages.current.get(`${connection.responseId}:${connection.segmentId}`)?.getBoundingClientRect();
          if (!end) return [];
          const x = end.left - bounds.left + 10;
          const y = end.top - bounds.top + 24;
          const channelY = startY + 28 + index * 19;
          return [{ path: `M${startX} ${startY}V${channelY - 9}Q${startX} ${channelY} ${startX + (x < startX ? -9 : 9)} ${channelY}H${x - 14}V${y}H${x}`, label: connection.label, x: x + 7, y: channelY - 7, signal: connection.signal }];
        }));
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    if (lensGrid.current) observer.observe(lensGrid.current);
    window.addEventListener("resize", measure);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener("resize", measure); };
  }, [lens, revealed]);

  return <section className="ex-systems ex-review" aria-label={experiment.title} data-motion={motionEnabled === false ? "paused" : undefined}>
    <div className="ex-review-case">
      <div><span className="ex-sys-meta">{experiment.case.label}</span><h3>{experiment.case.title}</h3><p>{experiment.case.detail}</p></div>
      <ul>{experiment.case.facts.map((fact, index) => <li key={fact}><span className="ex-sys-index">{String(index + 1).padStart(2, "0")}</span>{fact}</li>)}</ul>
    </div>
    <div className="ex-sys-toolbar"><p className="ex-sys-meta">{experiment.evidenceLabel}</p><ResetButton onClick={reset} /></div>
    <p className="ex-review-task">{experiment.reviewTask.instruction}</p>
    <div ref={board} className="ex-review-board" data-revealed={revealed}>
      <div ref={lensGrid} className="ex-review-lenses" role="group" aria-label={experiment.evidenceLabel}>
        {experiment.lenses.map((item, index) => <button key={item.id} ref={node => { if (node) lensButtons.current.set(item.id, node); else lensButtons.current.delete(item.id); }} type="button" className="ex-sys-button ex-magnetic" aria-pressed={lensIndex === index} aria-controls={id} onClick={() => { setLensIndex(index); setRevealed(false); }}><span><i className="ex-lens-dot" aria-hidden="true" />{item.label}</span></button>)}
      </div>
      {revealed && <svg className="ex-review-wires" aria-hidden="true">{drawn.map((connection, index) => <g key={`${lens?.id}-${index}`} data-signal={connection.signal}><path d={connection.path} /><text x={connection.x} y={connection.y}>{connection.label}</text></g>)}</svg>}
      <div className="ex-review-responses" id={id}>
        {experiment.responses.map((response, index) => <article key={response.id} className="ex-review-response">
          <div className="ex-review-response-heading"><span className="ex-sys-index">{String(index + 1).padStart(2, "0")}</span><div><h3>{response.label}</h3><p className="ex-sys-meta">{response.description}</p></div></div>
          {response.segments.map(segment => {
            const passageKey = `${response.id}:${segment.id}`;
            const connection = revealed ? lens?.connections.find(item => item.responseId === response.id && item.segmentId === segment.id) : undefined;
            return <button key={segment.id} type="button" ref={node => { if (node) passages.current.set(passageKey, node); else passages.current.delete(passageKey); }} className={`ex-review-passage ${connection ? "is-connected" : ""} ${markedKey === passageKey ? "is-marked" : ""}`} aria-pressed={markedKey === passageKey} data-signal={connection?.signal} onClick={() => { setMarkedKey(passageKey); setRevealed(false); }}><span className="ex-passage-node" aria-hidden="true" />{segment.text}</button>;
          })}
        </article>)}
      </div>
    </div>
    <div className="ex-review-own-mark">
      <span className="ex-sys-meta">{experiment.reviewTask.selectedLabel}</span>
      <p>{markedSegment ? `${markedResponse?.label}: “${markedSegment.text}”` : experiment.reviewTask.emptyMark}</p>
      <p>{lens ? `${lens.label}: ${lens.question}` : experiment.reviewTask.emptyLens}</p>
      <button type="button" className="ex-sys-button ex-sys-primary ex-magnetic" disabled={!lens || !markedSegment || revealed} aria-expanded={revealed} aria-controls={`${id}-findings`} onClick={() => setRevealed(true)}><span>{experiment.reviewTask.reveal}</span></button>
    </div>
    {revealed && lens && <section id={`${id}-findings`} className="ex-review-findings" aria-label={experiment.reviewTask.comparisonLabel}>
      <div className="ex-review-question"><span className="ex-sys-meta">{experiment.reviewTask.comparisonLabel} · {lens.label}</span><h4>{lens.question}</h4><p>{lens.summary}</p></div>
      <div className="ex-review-notes">{lens.connections.map(connection => <div key={`${connection.responseId}:${connection.segmentId}`} data-signal={connection.signal}><span className="ex-sys-meta">{connection.label}</span><p>{connection.note}</p></div>)}</div>
    </section>}
    <div className="ex-review-decision"><label htmlFor={`${id}-decision`}>{experiment.reviewTask.decisionQuestion}</label><textarea id={`${id}-decision`} rows={3} value={decision} placeholder={experiment.reviewTask.decisionPlaceholder} onChange={event => setDecision(event.target.value)} /></div>
    <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{revealed && lens ? `${experiment.reviewTask.comparisonLabel}. ${lens.question} ${lens.summary}` : experiment.reviewTask.pending}</p>
  </section>;
}

function StakesScene({ experiment, onSnapshot, motionEnabled }: { experiment: StakesExperiment } & SceneInteractionProps) {
  const [dilemmaIndex, setDilemmaIndex] = useState(0);
  const [weights, setWeights] = useState<StakesWeights>({ ...experiment.dilemmas[0].initial });
  const [activeConstraintIds, setActiveConstraintIds] = useState(() => experiment.dilemmas[0].constraints.filter(constraint => constraint.initiallyActive).map(constraint => constraint.id));
  const id = useId();
  const dilemma = experiment.dilemmas[dilemmaIndex];
  const blockedIds = useMemo(() => dilemma.constraints.filter(constraint => activeConstraintIds.includes(constraint.id)).flatMap(constraint => constraint.blockedActionIds), [dilemma, activeConstraintIds]);
  const baseline = chooseStakesAction(dilemma.actions, undefined, blockedIds);
  const adjusted = chooseStakesAction(dilemma.actions, weights, blockedIds);
  const score = adjusted ? scoreStakesAction(adjusted, weights) : undefined;

  function chooseDilemma(index: number) {
    const next = experiment.dilemmas[index];
    setDilemmaIndex(index);
    setWeights({ ...next.initial });
    setActiveConstraintIds(next.constraints.filter(constraint => constraint.initiallyActive).map(constraint => constraint.id));
  }

  useEffect(() => {
    onSnapshot?.({
      summary: `${dilemma.title} ${experiment.labels.liveChoice}: ${adjusted?.label ?? experiment.labels.noFeasible}`,
      details: [
        dilemma.description,
        experiment.rules.formula,
        experiment.levers.map(lever => `${lever.label}: ${weights[lever.id]}`).join("; "),
        ...dilemma.constraints.map(constraint => `${constraint.label}: ${activeConstraintIds.includes(constraint.id) ? experiment.labels.conditionApplied : experiment.labels.conditionNotApplied}. ${activeConstraintIds.includes(constraint.id) ? constraint.description : ""}`),
        `${experiment.labels.baseline}: ${baseline?.label ?? experiment.labels.noFeasible}`,
        ...dilemma.actions.map(action => `${action.label}: ${experiment.labels.benefit} ${action.benefit}; ${experiment.levers.map(lever => `${lever.label} ${action.costs[lever.id]} × ${weights[lever.id]}`).join("; ")}; ${experiment.labels.result}: ${blockedIds.includes(action.id) ? experiment.labels.excluded : scoreStakesAction(action, weights)}. ${experiment.labels.burden}: ${action.burden}`),
        adjusted ? `${experiment.labels.adjusted}: ${adjusted.label}. ${experiment.labels.result}: ${score}. ${adjusted.consequence} ${experiment.labels.burden}: ${adjusted.burden}` : experiment.labels.noFeasibleDetail,
      ],
      nextQuestion: dilemma.nextQuestion,
    });
  }, [experiment, dilemma, weights, activeConstraintIds, baseline, adjusted, score, onSnapshot]);

  return <section className="ex-systems ex-stakes" aria-label={experiment.title} data-motion={motionEnabled === false ? "paused" : undefined}>
    <div className="ex-sys-toolbar">
      <div className="ex-sys-views" role="group" aria-label="View">{experiment.dilemmas.map((item, index) => <button key={item.id} type="button" className="ex-sys-button ex-magnetic" aria-pressed={index === dilemmaIndex} aria-controls={id} onClick={() => chooseDilemma(index)}><span>{item.label}</span></button>)}</div>
      <ResetButton onClick={() => chooseDilemma(0)} />
    </div>
    <div className="ex-stakes-dilemma"><h3>{dilemma.title}</h3><p>{dilemma.description}</p></div>
    <div className="ex-stakes-arena" id={id}>
      <svg className="ex-stakes-wires" viewBox="0 0 900 420" preserveAspectRatio="none" aria-hidden="true">
        {dilemma.actions.map((action, index) => <g key={action.id}>
          <path d={`M110 210C240 210 265 ${75 + index * 135} 450 ${75 + index * 135}`} className={action.id === baseline?.id ? "is-baseline" : ""} />
          <path d={`M790 210C660 210 635 ${75 + index * 135} 450 ${75 + index * 135}`} className={action.id === adjusted?.id ? "is-adjusted" : ""} />
        </g>)}
        <circle cx="110" cy="210" r="39" /><path d="M85 210h50m-25-25v50m-18-43 36 36m0-36-36 36" />
        <circle cx="790" cy="210" r="39" /><path d="M765 210h50m-25-25v50m-18-43 36 36m0-36-36 36" />
        <circle cx="110" cy="210" r="7" /><circle cx="790" cy="210" r="7" />
      </svg>
      <div className="ex-system-node ex-system-baseline"><span className="ex-sys-meta">{experiment.labels.baseline}</span><strong>{baseline?.label ?? experiment.labels.noFeasible}</strong><span>{baseline?.benefit ?? "—"}<small>{experiment.labels.score}</small></span></div>
      <ol className="ex-stakes-actions">{dilemma.actions.map((action, index) => {
        const exclusions = dilemma.constraints.filter(constraint => activeConstraintIds.includes(constraint.id) && constraint.blockedActionIds.includes(action.id));
        return <li key={action.id} className={action.id === adjusted?.id ? "is-selected" : ""} data-baseline={action.id === baseline?.id} data-excluded={exclusions.length > 0}>
          <span className="ex-sys-index">{String(index + 1).padStart(2, "0")}</span><strong>{action.label}</strong>
          <span className="ex-stakes-state">{exclusions.length ? `${experiment.labels.excluded}: ${exclusions.map(constraint => constraint.label).join("; ")}` : experiment.labels.eligible}</span>
          <p>{action.consequence}</p><i aria-hidden="true" />
        </li>;
      })}</ol>
      <div className="ex-system-node ex-system-adjusted"><span className="ex-sys-meta">{experiment.labels.adjusted}</span><strong>{adjusted?.label ?? experiment.labels.noFeasible}</strong><output>{score ?? "—"}<small>{experiment.labels.score}</small></output></div>
    </div>
    <fieldset className="ex-stakes-constraints">
      <legend>{experiment.labels.constraints}</legend><p>{experiment.labels.constraintsInstruction}</p>
      <div>{dilemma.constraints.map(constraint => <div className="ex-stakes-constraint" key={constraint.id}>
        <input id={`${id}-${constraint.id}`} type="checkbox" checked={activeConstraintIds.includes(constraint.id)} aria-describedby={`${id}-${constraint.id}-description`} onChange={event => setActiveConstraintIds(current => event.target.checked ? [...current, constraint.id] : current.filter(value => value !== constraint.id))} />
        <div><label htmlFor={`${id}-${constraint.id}`}>{constraint.label}</label><p id={`${id}-${constraint.id}-description`}>{constraint.description}</p></div>
      </div>)}</div>
    </fieldset>
    <div className="ex-stakes-tuning">
      <aside className="ex-stakes-live" aria-live="polite" aria-atomic="true"><span className="ex-sys-meta">{experiment.labels.liveChoice}</span><div><strong>{adjusted?.label ?? experiment.labels.noFeasible}</strong><output>{score ?? "—"}</output></div><p>{adjusted ? `${experiment.labels.burden}: ${adjusted.burden}` : experiment.labels.noFeasibleDetail}</p></aside>
      <div className="ex-stakes-levers">{experiment.levers.map(lever => {
        const leverId = `${id}-${lever.id}`;
        const ratio = (weights[lever.id] - lever.min) / (lever.max - lever.min || 1);
        return <div key={lever.id} className="ex-stakes-lever" style={{ "--ex-lever-position": `${ratio * 100}%`, "--ex-lever-turn": `${-38 + ratio * 76}deg` } as CSSProperties}>
          <div className="ex-lever-top"><label htmlFor={leverId}>{lever.label}</label><output htmlFor={leverId}>{weights[lever.id]}<small> {lever.unit}</small></output></div>
          <div className="ex-lever-mechanism" aria-hidden="true"><span /><i /><b /></div>
          <input id={leverId} type="range" min={lever.min} max={lever.max} step={lever.step} value={weights[lever.id]} aria-describedby={`${leverId}-description`} aria-valuetext={`${weights[lever.id]} ${lever.unit}`} onChange={event => setWeights(current => ({ ...current, [lever.id]: Number(event.target.value) }))} />
          <div className="ex-lever-scale" aria-hidden="true"><span>{lever.min}</span><span>{lever.max}</span></div>
          <p id={`${leverId}-description`}>{lever.description}</p>
        </div>;
      })}</div>
    </div>
    <details className="ex-stakes-calculation" open>
      <summary>{experiment.labels.calculation}<span aria-hidden="true">↗</span></summary>
      <p className="ex-stakes-formula">{experiment.rules.formula}</p>
      <div className="ex-stakes-table-wrap" tabIndex={0} role="region" aria-label={experiment.labels.calculation}>
        <table><thead><tr><th scope="col">{experiment.labels.action}</th><th scope="col">{experiment.labels.benefit}</th>{experiment.levers.map(lever => <th scope="col" key={lever.id}>{lever.label}</th>)}<th scope="col">{experiment.labels.result}</th></tr></thead>
          <tbody>{dilemma.actions.map(action => <tr key={action.id} className={action.id === adjusted?.id ? "is-selected" : ""} data-excluded={blockedIds.includes(action.id)}><th scope="row">{action.label}</th><td>{action.benefit}</td>{experiment.levers.map(lever => <td key={lever.id}>−{action.costs[lever.id]} × {weights[lever.id]}</td>)}<td>{blockedIds.includes(action.id) ? experiment.labels.excluded : scoreStakesAction(action, weights)}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="ex-stakes-rule-notes"><p>{experiment.rules.selection} {experiment.rules.tie}</p><p>{experiment.rules.interpretation}</p></div>
      <dl className="ex-stakes-burdens"><dt>{experiment.labels.burden}</dt>{dilemma.actions.map(action => <div key={action.id}><dt>{action.label}</dt><dd>{action.burden}</dd></div>)}</dl>
    </details>
    <p className="ex-stakes-next-question">{dilemma.nextQuestion}</p>
  </section>;
}

export function SystemsScene({ experiment, onSnapshot, motionEnabled }: { experiment: SystemsExperiment } & SceneInteractionProps) {
  switch (experiment.kind) {
    case "edition": return <EditionScene experiment={experiment} onSnapshot={onSnapshot} motionEnabled={motionEnabled} />;
    case "review": return <ReviewScene experiment={experiment} onSnapshot={onSnapshot} motionEnabled={motionEnabled} />;
    case "stakes": return <StakesScene experiment={experiment} onSnapshot={onSnapshot} motionEnabled={motionEnabled} />;
  }
}

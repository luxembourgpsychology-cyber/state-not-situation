"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import type { SceneInteractionProps } from "@/lib/ideas/experiment";
import { handoverRecord, handoverText, simulateHandover, type HandoverConfig, type HandoverExperiment } from "@/lib/ideas/experiments-handover";

export function HandoverScene({ experiment, onSnapshot, motionEnabled = true }: { experiment: HandoverExperiment } & SceneInteractionProps) {
  const [config, setConfig] = useState<HandoverConfig>({ ...experiment.defaults });
  const [stage, setStage] = useState(0);
  const id = useId();
  const callback = useRef(onSnapshot);
  const result = useMemo(() => simulateHandover(experiment, config, stage), [experiment, config, stage]);
  const record = useMemo(() => handoverRecord(experiment, config, result), [experiment, config, result]);
  const finding = experiment.results[result.outcome];
  const text = (value: string) => handoverText(value, experiment, result);
  const repairOwner = finding.repairOwner === "owner" ? result.owner ?? "outgoing" : finding.repairOwner;
  const snapshot = useMemo(() => {
    const controls = (Object.keys(config) as (keyof HandoverConfig)[]).map(key => {
      const control = experiment.controls[key];
      const value = config[key];
      const description = "options" in control ? control.options.find(option => option.value === value)?.label : value ? experiment.labels.yes : experiment.labels.no;
      return `${control.label}: ${description}`;
    });
    return {
      summary: `${experiment.stages[result.stage].time} · ${experiment.results[result.outcome].title}`,
      details: [...controls, ...result.events.map(event => `${event.time} · ${handoverText(event.text, experiment, result)}`), ...record.map(row => `${row.label}: ${row.value}`)],
      nextQuestion: experiment.labels.nextQuestion,
    };
  }, [config, experiment, result, record]);
  useEffect(() => { callback.current = onSnapshot; }, [onSnapshot]);
  useEffect(() => { callback.current?.(snapshot); }, [snapshot]);

  function change<K extends keyof HandoverConfig>(key: K, value: HandoverConfig[K]) {
    setConfig(current => {
      const next = { ...current, [key]: value };
      if (next.delivery === "broadcast") next.response = "pending";
      if (next.delivery !== "named" || next.response !== "decline" || !next.fallback) next.fallbackResponse = "pending";
      return next;
    });
    setStage(0);
  }
  const select = (key: "delivery" | "response" | "fallbackResponse", disabled = false) => {
    const control = experiment.controls[key];
    return <div className="ex-hand-control" key={key}>
      <label htmlFor={`${id}-${key}`}>{control.label}</label>
      <select id={`${id}-${key}`} value={config[key]} disabled={disabled} aria-describedby={`${id}-${key}-help`} onChange={event => change(key, event.target.value as HandoverConfig[typeof key])}>
        {control.options.map(option => <option key={option.value} value={option.value}>{text(option.label)}</option>)}
      </select>
      <p id={`${id}-${key}-help`}>{text(control.help)}</p>
    </div>;
  };
  const toggle = (key: "fallback" | "checkback" | "approvalRoute" | "reviewerAvailable") => {
    const control = experiment.controls[key];
    return <div className="ex-hand-control" key={key}>
      <label className="ex-hand-toggle" htmlFor={`${id}-${key}`}><input id={`${id}-${key}`} type="checkbox" checked={config[key]} aria-describedby={`${id}-${key}-help`} onChange={event => change(key, event.target.checked)} /><span>{text(control.label)}</span></label>
      <p id={`${id}-${key}-help`}>{text(control.help)}</p>
    </div>;
  };

  return <section className="ex-handover" data-motion={motionEnabled ? "running" : "paused"} aria-label={experiment.title}>
    <div className="ex-hand-brief"><div><h3>{experiment.scenario.title}</h3><p>{experiment.scenario.detail}</p></div><div><h4>{experiment.labels.facts}</h4><ul>{experiment.scenario.facts.map(fact => <li key={fact}>{fact}</li>)}</ul></div></div>
    <div className="ex-hand-toolbar"><h4>{experiment.labels.configuration}</h4><button type="button" className="ex-hand-button" onClick={() => { setConfig({ ...experiment.defaults }); setStage(0); }}>{experiment.labels.reset}<span aria-hidden="true">↺</span></button></div>
    <p className="ex-hand-note">{experiment.labels.configurationNote}</p>
    <div className="ex-hand-controls">
      {select("delivery")}{select("response", config.delivery !== "named")}
      {toggle("fallback")}{select("fallbackResponse", !config.fallback || config.delivery !== "named" || config.response !== "decline")}
      {toggle("checkback")}{toggle("approvalRoute")}{toggle("reviewerAvailable")}
    </div>
    <div className="ex-hand-diagram" role="group" aria-label={experiment.labels.diagram}>
      <div className="ex-hand-rig" aria-hidden="true">
        <svg viewBox="0 0 900 78" preserveAspectRatio="none"><path className={result.owner ? "is-accepted" : ""} d="M145 39H450" /><path className={result.approved ? "is-accepted" : result.prepared && config.approvalRoute ? "" : "is-missing"} d="M450 39H755" /><path className={result.sent ? "is-accepted" : "is-missing"} d="M755 39H880" /><circle cx="145" cy="39" r="5" /><circle cx="450" cy="39" r="5" /><circle cx="755" cy="39" r="5" /></svg>
        <span className="ex-hand-baton" style={{ "--ex-baton-place": result.sent ? "98%" : result.approved ? "84%" : result.owner ? "50%" : "16%" } as CSSProperties}>▱</span>
        {result.sent && <span className="ex-hand-outbound">{experiment.labels.outbound}</span>}
      </div>
      <div className="ex-hand-desks">{(["outgoing", result.owner ?? "incoming", "reviewer"] as const).map((key, index) => {
        const person = experiment.scenario.people[key];
        return <article className="ex-hand-desk" key={`${key}-${index}`} data-active={index === (result.sent ? -1 : result.approved ? 2 : result.owner ? 1 : 0)}><span className="ex-hand-index">{String(index + 1).padStart(2, "0")}</span><svg viewBox="0 0 100 70" aria-hidden="true"><circle cx="50" cy="14" r="9" /><path d="M33 47v-9a17 17 0 0 1 34 0v9M12 48h76M20 48v20m60-20v20M30 35h17l8 13" /></svg><h4>{person.name}</h4><span>{person.role}</span><p>{person.task}</p></article>;
      })}</div>
      <p className="ex-hand-legend"><span><i />{experiment.labels.messageLine}</span><span><i />{experiment.labels.acceptedLine}</span><span><i />{experiment.labels.missingLine}</span><span>▱ {experiment.labels.baton}</span></p>
    </div>
    <div className="ex-hand-clock"><ol>{experiment.stages.map((step, index) => <li key={step.time} aria-current={index === stage ? "step" : undefined} data-reached={index <= stage}><span>{step.time}</span><small>{step.label}</small></li>)}</ol><button type="button" className="ex-hand-button ex-hand-primary" disabled={stage === 3} onClick={() => setStage(current => Math.min(3, current + 1))}>{stage === 3 ? experiment.labels.finished : `${experiment.labels.advance} ${experiment.stages[stage + 1].time}`}<span aria-hidden="true">→</span></button></div>
    <div className="ex-hand-findings" aria-live="polite" aria-atomic="true"><div><h4>{finding.title}</h4><p><strong>{experiment.labels.why}</strong>{text(finding.why)}</p></div><div><h4>{experiment.labels.repair}</h4><p>{text(finding.repair)}</p><p className="ex-hand-repair-owner">{experiment.labels.repairBy}: {experiment.scenario.people[repairOwner].name}</p></div></div>
    <div className="ex-hand-evidence"><section><h4>{experiment.labels.trace}</h4><ol className="ex-hand-trace">{result.events.map((event, index) => <li key={`${event.stage}-${index}`} data-signal={event.signal}><time>{event.time}</time><p>{text(event.text)}</p></li>)}</ol></section><details className="ex-hand-rules" open><summary>{experiment.labels.rules}</summary><ol>{experiment.rules.map(rule => <li key={rule}>{rule}</li>)}</ol></details></div>
    <section className="ex-hand-record" aria-label={experiment.labels.record}><div className="ex-hand-record-heading"><span aria-hidden="true">↳</span><h4>{experiment.labels.record}</h4></div><dl>{record.map(row => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl></section>
  </section>;
}

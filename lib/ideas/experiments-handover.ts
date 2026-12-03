import type { ExperimentBase } from "./experiment";

export type HandoverResponse = "pending" | "accept" | "decline";
export type HandoverPerson = "outgoing" | "incoming" | "reviewer" | "fallback";
export type HandoverConfig = {
  delivery: "broadcast" | "named";
  response: HandoverResponse;
  fallback: boolean;
  fallbackResponse: HandoverResponse;
  checkback: boolean;
  approvalRoute: boolean;
  reviewerAvailable: boolean;
};
type Choice<T> = { label: string; help: string; options: { value: T; label: string }[] };
type Toggle = { label: string; help: string };
type Outcome = "unassigned" | "unconfirmed" | "unrouted" | "unavailable" | "accepted" | "prepared" | "approved" | "sent";
type EventKey = "broadcast" | "offered" | "accept" | "decline" | "pending" | "fallbackOffered" | "fallbackAccept" | "fallbackDecline" | "fallbackPending" | "checkback" | "correction" | "unassigned" | "unconfirmed" | "prepared" | "requested" | "unrouted" | "unavailable" | "approvalBlocked" | "approved" | "sent" | "held";
type Signal = "message" | "accepted" | "blocked" | "complete";

export type HandoverExperiment = ExperimentBase & {
  kind: "handover";
  scenario: {
    title: string; detail: string; facts: string[]; action: string; deadline: string; currentState: string;
    people: Record<HandoverPerson, { name: string; role: string; task: string }>;
    checkback: string;
  };
  stages: [{ time: string; label: string }, { time: string; label: string }, { time: string; label: string }, { time: string; label: string }];
  defaults: HandoverConfig;
  controls: {
    delivery: Choice<HandoverConfig["delivery"]>;
    response: Choice<HandoverResponse>;
    fallbackResponse: Choice<HandoverResponse>;
    fallback: Toggle; checkback: Toggle; approvalRoute: Toggle; reviewerAvailable: Toggle;
  };
  labels: {
    facts: string; configuration: string; configurationNote: string; diagram: string;
    messageLine: string; acceptedLine: string; missingLine: string; baton: string; outbound: string; advance: string; finished: string; reset: string;
    trace: string; rules: string; record: string; why: string; repair: string; repairBy: string;
    yes: string; no: string; none: string; unassigned: string; noCheckback: string;
    noFallback: string; fallbackStandby: string; noApproval: string; approvalPending: string; approvalRecorded: string; retained: string;
    nextQuestion: string;
  };
  recordLabels: { state: string; action: string; owner: string; deadline: string; approver: string; checkback: string; fallback: string; unresolved: string };
  rules: string[];
  events: Record<EventKey, { text: string; signal: Signal }>;
  results: Record<Outcome, { title: string; why: string; repair: string; repairOwner: HandoverPerson | "owner" }>;
};

export type HandoverSimulation = {
  stage: number;
  owner: "incoming" | "fallback" | null;
  prepared: boolean;
  approved: boolean;
  sent: boolean;
  outcome: Outcome;
  blockers: Outcome[];
  events: { stage: number; time: string; text: string; signal: Signal }[];
};

/** Fixed, disclosed routing rules. A message or a checkbox cannot grant authority. */
export function simulateHandover(experiment: HandoverExperiment, config: HandoverConfig, stage = 3): HandoverSimulation {
  const step = Math.max(0, Math.min(3, Math.trunc(stage)));
  const owner = config.delivery !== "named" ? null
    : config.response === "accept" ? "incoming"
    : config.response === "decline" && config.fallback && config.fallbackResponse === "accept" ? "fallback" : null;
  const prepared = Boolean(step >= 1 && owner && config.checkback);
  const approved = prepared && step >= 2 && config.approvalRoute && config.reviewerAvailable;
  const sent = approved && step >= 3;
  const blockers: Outcome[] = [];
  if (!config.reviewerAvailable) blockers.push("unavailable");
  if (!owner) blockers.push("unassigned");
  if (owner && !config.checkback) blockers.push("unconfirmed");
  if (!config.approvalRoute) blockers.push("unrouted");
  const outcome = blockers[0] ?? (sent ? "sent" : approved ? "approved" : prepared ? "prepared" : "accepted");
  const events: HandoverSimulation["events"] = [];
  const add = (at: number, key: EventKey) => events.push({ stage: at, time: experiment.stages[at].time, ...experiment.events[key] });
  add(0, config.delivery === "broadcast" ? "broadcast" : "offered");
  if (config.delivery === "named") {
    add(0, config.response);
    if (config.response === "decline" && config.fallback) {
      add(0, "fallbackOffered");
      add(0, config.fallbackResponse === "accept" ? "fallbackAccept" : config.fallbackResponse === "decline" ? "fallbackDecline" : "fallbackPending");
    }
  }
  if (owner && config.checkback) add(0, "checkback");
  if (step >= 1) {
    add(1, "correction");
    if (!owner) add(1, "unassigned");
    else if (!config.checkback) add(1, "unconfirmed");
    else {
      add(1, "prepared");
      add(1, config.approvalRoute ? "requested" : "unrouted");
    }
  }
  if (step >= 2) add(2, !config.reviewerAvailable ? "unavailable" : approved ? "approved" : "approvalBlocked");
  if (step >= 3) add(3, sent ? "sent" : "held");
  return { stage: step, owner, prepared, approved, sent, outcome, blockers, events };
}

/** Case language is supplied privately; the renderer and routing engine remain generic. */
export function handoverText(template: string, experiment: HandoverExperiment, result: HandoverSimulation): string {
  const people = experiment.scenario.people;
  const replacements: Record<string, string> = {
    outgoing: people.outgoing.name, incoming: people.incoming.name, reviewer: people.reviewer.name,
    fallback: people.fallback.name, owner: result.owner ? people[result.owner].name : experiment.labels.unassigned,
    action: experiment.scenario.action, deadline: experiment.scenario.deadline,
  };
  return template.replace(/\{(\w+)\}/g, (original, key: string) => replacements[key] ?? original);
}

export function handoverRecord(experiment: HandoverExperiment, config: HandoverConfig, result: HandoverSimulation): { label: string; value: string }[] {
  const { labels, scenario, recordLabels } = experiment;
  const person = (key: HandoverPerson) => `${scenario.people[key].name} · ${scenario.people[key].role}`;
  const response = experiment.controls.fallbackResponse.options.find(option => option.value === config.fallbackResponse)?.label ?? "";
  const approval = result.approved ? labels.approvalRecorded : config.approvalRoute ? labels.approvalPending : labels.noApproval;
  const values: Record<keyof typeof recordLabels, string> = {
    state: `${experiment.stages[result.stage].time} · ${experiment.results[result.outcome].title}. ${scenario.currentState}`,
    action: scenario.action,
    owner: result.owner ? person(result.owner) : handoverText(labels.retained, experiment, result),
    deadline: scenario.deadline,
    approver: `${person("reviewer")} · ${approval} · ${experiment.controls.reviewerAvailable.label}: ${config.reviewerAvailable ? labels.yes : labels.no}`,
    checkback: result.owner && config.checkback ? handoverText(scenario.checkback, experiment, result) : labels.noCheckback,
    fallback: config.fallback ? `${person("fallback")} · ${config.delivery === "named" && config.response === "decline" ? response : labels.fallbackStandby}` : labels.noFallback,
    unresolved: result.blockers.length ? result.blockers.map(key => handoverText(experiment.results[key].why, experiment, result)).join(" ") : labels.none,
  };
  return (Object.keys(recordLabels) as (keyof typeof recordLabels)[]).map(key => ({ label: recordLabels[key], value: values[key] }));
}

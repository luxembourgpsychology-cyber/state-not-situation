import type { ExperimentBase } from "@/lib/ideas/experiment";

export type MessageExperiment = ExperimentBase & {
  kind: "message";
  labels: {
    original: string;
    revision: string;
    controls: string;
    diagram: string;
    constants: string;
    subject: string;
    insight: string;
    current: string;
    fullMessage: string;
    restored: string;
  };
  subject: string;
  greeting: string;
  closing: string;
  clauses: {
    id: string;
    label: string;
    question: string;
    before: string;
    after: string;
    explanation: string;
    signalBefore: string;
    signalAfter: string;
  }[];
  facts: string[];
  initialInsight: string;
  status: { none: string; some: string; all: string };
  process: {
    title: string;
    check: string;
    unchecked: string;
    obstacle: string;
    question: string;
    decisions: { id: string; label: string; owner: string; result: string; nextQuestion: string }[];
  };
};

export type PerspectivesExperiment = ExperimentBase & {
  kind: "perspectives";
  labels: {
    received: string;
    knows: string;
    interpretation: string;
    context: string;
    shared: string;
    remains: string;
    bridge: string;
    next: string;
    selection: string;
    chooseRole: string;
    commit: string;
    reveal: string;
    initial: string;
    draft: string;
    revised: string;
    noVerdict: string;
    pending: string;
    authority: string;
  };
  people: {
    id: string;
    name: string;
    role: string;
    received: string;
    knows: string;
    interpretations: { id: string; label: string; detail: string }[];
  }[];
  stages: {
    id: string;
    label: string;
    bridgeLabel: string;
    sharedFacts: string[];
    left: string;
    right: string;
    remains: string;
    status: string;
  }[];
  decisionBoard: {
    title: string;
    constraint: string;
    question: string;
    actions: { id: string; label: string; status: string; result: string; authority: string; nextQuestion: string }[];
  };
};

export type WalkExperiment = ExperimentBase & {
  kind: "walk";
  labels: {
    location: string;
    scene: string;
    perspective: string;
    attention: string;
    transcript: string;
    constants: string;
    reflection: string;
    play: string;
    pause: string;
    silent: string;
    next: string;
    message: string;
    purpose: string;
    information: string;
    evidence: string;
    supports: string;
    unknown: string;
    yourQuestion: string;
  };
  location: string;
  sharedEvent: string;
  sharedMessage: string;
  sharedPurpose: string;
  facts: string[];
  landmarks: { phone: string; clock: string; door: string };
  perspectives: {
    id: string;
    label: string;
    name: string;
    context: string;
    attention: "phone" | "clock" | "door";
    attentionLabel: string;
    transcript: string[];
    reflection: string;
    status: string;
  }[];
  replies: {
    id: string;
    label: string;
    message: string | null;
    observed: string[];
    supports: string[];
    unknown: string[];
    nextQuestion: string;
  }[];
};

export type EverydayExperiment =
  | MessageExperiment
  | PerspectivesExperiment
  | WalkExperiment;

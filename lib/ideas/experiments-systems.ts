import type { ExperimentBase } from "./experiment";

export type EditionReading = {
  id: string;
  label: string;
  byline: string;
  title: string;
  body: string[];
  claim: string;
  footnote: string;
};

export type EditionExperiment = ExperimentBase & {
  kind: "edition";
  readings: [EditionReading, EditionReading];
  shared: {
    label: string;
    title: string;
    facts: { label: string; text: string }[];
    unresolved: string;
    question: string;
  };
  evidence: {
    label: string;
    instruction: string;
    open: string;
    close: string;
    sourceLabel: string;
    claimLabel: string;
    recordLabel: string;
    findingLabel: string;
    correctionLabel: string;
    unread: string;
    records: {
      id: string;
      label: string;
      source: string;
      claim: string;
      record: string;
      finding: string;
      correction: string;
      question: string;
    }[];
  };
};

export type AdviceResponse = {
  id: string;
  label: string;
  description: string;
  segments: { id: string; text: string }[];
};

export type ReviewConnection = {
  responseId: string;
  segmentId: string;
  label: string;
  note: string;
  signal: "noticed" | "missing" | "uncertain";
};

export type ReviewLens = {
  id: string;
  label: string;
  question: string;
  summary: string;
  connections: ReviewConnection[];
};

export type ReviewExperiment = ExperimentBase & {
  kind: "review";
  case: { label: string; title: string; detail: string; facts: string[] };
  responses: [AdviceResponse, AdviceResponse];
  lenses: ReviewLens[];
  evidenceLabel: string;
  reviewTask: {
    instruction: string;
    selectedLabel: string;
    emptyMark: string;
    emptyLens: string;
    reveal: string;
    comparisonLabel: string;
    pending: string;
    decisionQuestion: string;
    decisionPlaceholder: string;
    emptyDecision: string;
  };
};

export type StakesCost = "energy" | "promise" | "recovery";
export type StakesWeights = Record<StakesCost, number>;
export type StakesAction = {
  id: string;
  label: string;
  benefit: number;
  costs: StakesWeights;
  consequence: string;
  burden: string;
};
export type StakesConstraint = {
  id: string;
  label: string;
  description: string;
  blockedActionIds: string[];
  initiallyActive: boolean;
};
export type StakesDilemma = {
  id: string;
  label: string;
  title: string;
  description: string;
  initial: StakesWeights;
  actions: [StakesAction, StakesAction, StakesAction];
  constraints: StakesConstraint[];
  nextQuestion: string;
};
export type StakesExperiment = ExperimentBase & {
  kind: "stakes";
  dilemmas: [StakesDilemma, StakesDilemma, StakesDilemma];
  levers: {
    id: StakesCost;
    label: string;
    description: string;
    min: number;
    max: number;
    step: number;
    unit: string;
  }[];
  labels: {
    baseline: string;
    adjusted: string;
    score: string;
    action: string;
    benefit: string;
    calculation: string;
    result: string;
    constraints: string;
    constraintsInstruction: string;
    conditionApplied: string;
    conditionNotApplied: string;
    excluded: string;
    eligible: string;
    noFeasible: string;
    noFeasibleDetail: string;
    liveChoice: string;
    burden: string;
  };
  rules: { formula: string; selection: string; tie: string; interpretation: string };
};

export type SystemsExperiment = EditionExperiment | ReviewExperiment | StakesExperiment;

/** A transparent score, not a model call or a psychological measure. */
export function scoreStakesAction(action: StakesAction, weights: StakesWeights): number {
  return action.benefit
    - action.costs.energy * weights.energy
    - action.costs.promise * weights.promise
    - action.costs.recovery * weights.recovery;
}

/** Strict comparison intentionally resolves equal scores by the supplied action order. */
export function chooseStakesAction(actions: StakesAction[], weights?: StakesWeights, blockedIds: readonly string[] = []): StakesAction | undefined {
  return actions.reduce<StakesAction | undefined>((best, action) => {
    if (blockedIds.includes(action.id)) return best;
    if (!best) return action;
    const candidateScore = weights ? scoreStakesAction(action, weights) : action.benefit;
    const bestScore = weights ? scoreStakesAction(best, weights) : best.benefit;
    return candidateScore > bestScore ? action : best;
  }, undefined);
}

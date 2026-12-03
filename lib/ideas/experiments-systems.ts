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
};

export type StakesCost = "energy" | "promise" | "recovery";
export type StakesWeights = Record<StakesCost, number>;
export type StakesAction = {
  id: string;
  label: string;
  benefit: number;
  costs: StakesWeights;
  consequence: string;
};
export type StakesDilemma = {
  id: string;
  label: string;
  title: string;
  description: string;
  initial: StakesWeights;
  actions: [StakesAction, StakesAction, StakesAction];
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
export function chooseStakesAction(actions: StakesAction[], weights?: StakesWeights): StakesAction {
  return actions.reduce((best, action) => {
    const candidateScore = weights ? scoreStakesAction(action, weights) : action.benefit;
    const bestScore = weights ? scoreStakesAction(best, weights) : best.benefit;
    return candidateScore > bestScore ? action : best;
  });
}

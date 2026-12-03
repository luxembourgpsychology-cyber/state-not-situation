export type BranchId = "experience" | "people" | "business" | "prototype" | "together" | "purpose";

export type IdeaBranch = {
  id: BranchId;
  label: string;
  title: string;
  description: string;
  points: string[];
};

export type Idea = {
  slug: string;
  number: string;
  title: string;
  shortTitle: string;
  format: string;
  category: "Practical beginnings" | "Creative explorations";
  promise: string;
  premise: string;
  invitation: string;
  branches: IdeaBranch[];
  journey: { title: string; text: string; branch: BranchId }[];
  week: string[];
  questions: string[];
  experiment?: StudioExperiment;
};

export type IdeaSummary = Pick<Idea, "slug" | "number" | "title" | "shortTitle" | "format" | "category" | "promise">;
import type { EverydayExperiment } from "./experiments-everyday";
import type { SystemsExperiment } from "./experiments-systems";

export type StudioExperiment = EverydayExperiment | SystemsExperiment;


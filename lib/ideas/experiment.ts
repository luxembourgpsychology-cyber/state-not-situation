export type CompanyApplication = {
  audience: string;
  question: string;
  experience: string;
  takeaway: string;
};

export type ExperimentSource = { title: string; url: string; relevance: string };

export type ExperimentBase = {
  eyebrow: string;
  title: string;
  introduction: string;
  instruction: string;
  application: CompanyApplication;
  limit: string;
  sources: ExperimentSource[];
};

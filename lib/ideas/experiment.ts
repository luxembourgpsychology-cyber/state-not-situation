export type CompanyApplication = {
  audience: string;
  question: string;
  experience: string;
  takeaway: string;
};

export type ExperimentSource = { title: string; url: string; relevance: string };

export type ExperimentSnapshot = {
  summary: string;
  details: string[];
  nextQuestion?: string;
};

export type SceneInteractionProps = {
  onSnapshot?: (snapshot: ExperimentSnapshot) => void;
  motionEnabled?: boolean;
};

export type ExperimentBase = {
  eyebrow: string;
  title: string;
  introduction: string;
  instruction: string;
  application: CompanyApplication;
  limit: string;
  sources: ExperimentSource[];
  printProof?: { filename: string; base64: string; instructions: string };
};

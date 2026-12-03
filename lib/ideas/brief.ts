import type { IdeaCommission } from "./types";
import type { ExperimentBase, ExperimentSnapshot } from "./experiment";

export type StudioProject = { title: string; slug: string; commission: IdeaCommission; recipient: string };

export function projectOutline(project: StudioProject, origin: string): string {
  const c = project.commission;
  return [project.title, "Psychology Studio · A proposed commission", "", c.status, "", "WHEN TO CHOOSE THIS", c.chooseWhen,
    "", "THE FIRST PIECE OF WORK", c.scope, "", "WHAT YOU BRING", c.bring, "", "IVANA’S ROLE", c.ivanaRole,
    "", "THE HANDOVER", c.output, "", "QUESTIONS TO AGREE", ...c.questions.map(q => `• ${q}`),
    "", "RETURN TO THE PRIVATE STUDIO", `${origin}/ideas/${project.slug}`, "A shared passcode is required. This link does not restore example settings.",
    "", "CONTACT", project.recipient, "", "A working proposal. Scope, permissions, preparation and delivery are agreed before a commission is confirmed."].join("\n");
}

export function workedExample(project: StudioProject, experiment: ExperimentBase, snapshot: ExperimentSnapshot, origin: string): string {
  return [project.title, experiment.title, "Psychology Studio · Fictional worked example", "", snapshot.summary, "", ...snapshot.details,
    ...(snapshot.nextQuestion ? ["", "NEXT QUESTION", snapshot.nextQuestion] : []), "", "ABOUT THIS MODEL", experiment.limit,
    "", "RETURN TO THE PRIVATE STUDIO", `${origin}/ideas/${project.slug}`, "A shared passcode is required. Settings are recorded in this file, not in the link.",
    "", "This records an authored demonstration and your current selections. It is not participant research or a record of your organisation."].join("\n");
}

export function projectDraft(project: StudioProject, question: string) {
  return {
    subject: `Psychology Studio — ${project.title}`,
    body: [`Hello Ivana,`, "", `I would like to explore ${project.title}.`, "", "THE QUESTION", question.trim() || `Still exploring. ${project.commission.enquiryPrompt}`,
      "", "PROPOSED STARTING SCOPE", project.commission.scope, "", "Please help me establish whether this format fits and what we should agree next."].join("\n"),
  };
}

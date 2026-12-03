import test from "node:test";
import assert from "node:assert/strict";
import { simulateHandover } from "../lib/ideas/experiments-handover.ts";
import { chooseStakesAction } from "../lib/ideas/experiments-systems.ts";
import { projectDraft, projectOutline, workedExample } from "../lib/ideas/brief.ts";

// Generic synthetic fixtures. Private cases and their wording stay sealed.
const eventNames = ["broadcast", "offered", "accept", "decline", "pending", "fallbackOffered", "fallbackAccept", "fallbackDecline", "fallbackPending", "checkback", "correction", "unassigned", "unconfirmed", "prepared", "requested", "unrouted", "unavailable", "approvalBlocked", "approved", "sent", "held"];
const model = { stages: [0, 1, 2, 3].map(n => ({ time: String(n), label: String(n) })), events: Object.fromEntries(eventNames.map(text => [text, { text, signal: "message" }])) };
const accepted = { delivery: "named", response: "accept", fallback: false, fallbackResponse: "pending", checkback: true, approvalRoute: true, reviewerAvailable: true };

test("a broadcast or an unaccepted name cannot transfer responsibility", () => {
  for (const config of [{ ...accepted, delivery: "broadcast" }, { ...accepted, response: "pending" }, { ...accepted, response: "decline" }]) {
    const result = simulateHandover(model, config);
    assert.equal(result.owner, null);
    assert.equal(result.sent, false);
    assert.ok(result.blockers.includes("unassigned"));
  }
});

test("a fallback must be named and must itself accept after a decline", () => {
  const declined = { ...accepted, response: "decline", fallbackResponse: "accept" };
  assert.equal(simulateHandover(model, declined).owner, null);
  assert.equal(simulateHandover(model, { ...declined, fallback: true }).owner, "fallback");
  assert.equal(simulateHandover(model, { ...declined, fallback: true, fallbackResponse: "decline" }).sent, false);
});

test("acceptance and knowledge do not create approval permission", () => {
  assert.equal(simulateHandover(model, { ...accepted, approvalRoute: false }).approved, false);
  assert.equal(simulateHandover(model, { ...accepted, reviewerAvailable: false }).sent, false);
  assert.equal(simulateHandover(model, { ...accepted, checkback: false }).prepared, false);
  assert.equal(simulateHandover(model, accepted, 1).sent, false);
  assert.equal(simulateHandover(model, accepted, 2).approved, true);
  assert.equal(simulateHandover(model, accepted, 2).sent, false);
  assert.equal(simulateHandover(model, accepted, 3).sent, true);
});

const options = [
  { id: "first", benefit: 1000, costs: { energy: 0, promise: 0, recovery: 0 } },
  { id: "second", benefit: 2, costs: { energy: 0, promise: 0, recovery: 0 } },
  { id: "third", benefit: 2, costs: { energy: 0, promise: 0, recovery: 0 } },
];

test("hard exclusions beat any points and preserve an empty feasible set", () => {
  assert.equal(chooseStakesAction(options, undefined, ["first"]).id, "second");
  assert.equal(chooseStakesAction(options, { energy: 0, promise: 0, recovery: 0 }, ["first"]).id, "second");
  assert.equal(chooseStakesAction(options, undefined, ["first", "second", "third"]), undefined);
  assert.equal(chooseStakesAction([], undefined), undefined);
});

const project = { title: "A synthetic project", slug: "synthetic-project", recipient: "studio@example.invalid", commission: { chooseWhen: "A task", status: "Prototype", scope: "One bounded task", bring: "One input", ivanaRole: "Direct the work", output: "One artifact", questions: ["Which decision?"], enquiryPrompt: "What needs examining?" } };

test("a worked example retains changed inputs and output independently of the project outline", () => {
  const initial = workedExample(project, { title: "An example", limit: "Fictional" }, { summary: "Initial", details: ["Input: A", "Result: A"] }, "https://example.invalid");
  const changed = workedExample(project, { title: "An example", limit: "Fictional" }, { summary: "Changed", details: ["Input: B", "Result: C"], nextQuestion: "Who decides?" }, "https://example.invalid");
  assert.notEqual(changed, initial);
  assert.match(changed, /Input: B\nResult: C/);
  assert.match(changed, /Who decides\?/);
  assert.match(changed, /Settings are recorded in this file, not in the link/);
  const outline = projectOutline(project, "https://example.invalid");
  assert.match(outline, /One bounded task/);
  assert.match(outline, /https:\/\/example.invalid\/ideas\/synthetic-project/);
  assert.match(outline, /studio@example.invalid/);
  assert.doesNotMatch(outline, /Input: B/);
});

test("the enquiry retains its project and scope while remaining a draft", () => {
  const draft = projectDraft(project, "A different working question");
  assert.match(draft.subject, /A synthetic project/);
  assert.match(draft.body, /A different working question/);
  assert.match(draft.body, /One bounded task/);
  assert.match(projectDraft(project, "").body, /Still exploring/);
});

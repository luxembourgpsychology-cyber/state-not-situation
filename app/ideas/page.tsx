import { requireStudio } from "@/lib/ideas/server";
import { StudioFrame } from "@/components/ideas/StudioFrame";
import { StudioCards } from "@/components/ideas/StudioCards";
import { StudioDrawing } from "@/components/ideas/StudioDrawing";

export default async function IdeasPage() {
  const ideas = await requireStudio();
  const summaries = ideas.map(({ slug, number, title, shortTitle, format, category, promise, commission }) => ({ slug, number, title, shortTitle, format, category, promise, commission }));
  return <StudioFrame>
    <section className="studio-intro">
      <div><p className="studio-eyebrow">Private workshop development <span>{String(ideas.length).padStart(2, "0")} concepts</span></p>
        <h1 className="t-display">Psychology<br /><em>Studio.</em></h1>
        <p className="t-lead">Workshop development.</p>
        <p className="studio-intro-description">Start with a question from your organisation. Find a format, try a small example and see the piece of work we could develop together.</p>
      </div>
      <div className="studio-intro-art" aria-hidden="true"><StudioDrawing kind="constellation" /><span className="studio-caption">From a thought to something people can try.</span></div>
    </section>
    <StudioCards ideas={summaries} />
    <aside className="studio-working-note"><span className="studio-label">Work in development</span><p>These are working demonstrations and proposed commissions. Each page names what exists, what you would bring and what remains to agree before delivery.</p></aside>
  </StudioFrame>;
}

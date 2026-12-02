import { requireStudio } from "@/lib/ideas/server";
import { StudioFrame } from "@/components/ideas/StudioFrame";
import { StudioCards } from "@/components/ideas/StudioCards";
import { StudioDrawing } from "@/components/ideas/StudioDrawing";

export default async function IdeasPage() {
  const ideas = await requireStudio();
  const summaries = ideas.map(({ slug, number, title, shortTitle, format, category, promise }) => ({ slug, number, title, shortTitle, format, category, promise }));
  return <StudioFrame>
    <section className="studio-intro">
      <div><p className="studio-eyebrow">Private working collection <span>06 concepts</span></p>
        <h1 className="t-display">What could we<br />build <em>next?</em></h1>
        <p className="t-lead">Six ideas. Each with a life of its own.</p>
        <p className="studio-intro-description">Open a card to see the thinking behind it. Follow the branches, imagine the experience, and find a small place to begin.</p>
      </div>
      <div className="studio-intro-art" aria-hidden="true"><StudioDrawing kind="constellation" /><span className="studio-caption">From a thought to something people can try.</span></div>
    </section>
    <StudioCards ideas={summaries} />
    <aside className="studio-working-note"><span className="studio-label">Room to think</span><p>These are working proposals. The people, formats and business possibilities are starting points for a conversation.</p></aside>
  </StudioFrame>;
}

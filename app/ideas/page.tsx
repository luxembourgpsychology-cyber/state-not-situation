import { requireStudio } from "@/lib/ideas/server";
import { StudioFrame } from "@/components/ideas/StudioFrame";
import { StudioCards } from "@/components/ideas/StudioCards";
import { StudioDrawing } from "@/components/ideas/StudioDrawing";

export default async function IdeasPage() {
  const ideas = await requireStudio();
  const summaries = ideas.map(({ slug, number, title, shortTitle, format, category, promise }) => ({ slug, number, title, shortTitle, format, category, promise }));
  return <StudioFrame>
    <section className="studio-intro">
      <div><p className="studio-eyebrow">Private workshop development <span>06 concepts</span></p>
        <h1 className="t-display">Psychology<br /><em>Studio.</em></h1>
        <p className="t-lead">Workshop development.</p>
        <p className="studio-intro-description">Six ideas you can put into motion. Open a card, change a condition, and see what becomes possible for a team or an organisation.</p>
      </div>
      <div className="studio-intro-art" aria-hidden="true"><StudioDrawing kind="constellation" /><span className="studio-caption">From a thought to something people can try.</span></div>
    </section>
    <StudioCards ideas={summaries} />
    <aside className="studio-working-note"><span className="studio-label">Try, then imagine</span><p>Each model opens a conversation about a real piece of work. Explore the controls, see the application, and open the development map when you want to go deeper.</p></aside>
  </StudioFrame>;
}

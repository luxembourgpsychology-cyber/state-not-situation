import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStudio } from "@/lib/ideas/server";
import { StudioFrame } from "@/components/ideas/StudioFrame";
import { IdeaWorkbench } from "@/components/ideas/IdeaWorkbench";
import { IdeaExperience } from "@/components/ideas/IdeaExperience";
import { siteConfig } from "@/site.config";

export default async function IdeaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ideas = await requireStudio(`/ideas/${slug}`);
  const index = ideas.findIndex(idea => idea.slug === slug);
  if (index < 0) notFound();
  const idea = ideas[index];
  const next = ideas[(index + 1) % ideas.length];
  return <StudioFrame>
    <div className="studio-breadcrumb"><Link href="/ideas">← All concepts</Link><span className="studio-label">Concept {idea.number} / {String(ideas.length).padStart(2, "0")}</span></div>
    <section className="studio-idea-heading"><p className="studio-eyebrow">{idea.commission.service}</p><h1 className="t-display">{idea.title}</h1><p className="t-lead">{idea.commission.chooseWhen}</p><div className="studio-idea-actions"><a href="#try-the-idea" className="studio-start-model">Try the example</a><a href="#commission-outline" className="studio-text-button">See the proposed scope</a></div></section>
    <section id="commission-outline" className="studio-commission" aria-label="Proposed commission">
      <p className="studio-commission-status"><span className="studio-red-dot" />{idea.commission.status}</p>
      <dl><div><dt>The first piece of work</dt><dd>{idea.commission.scope}</dd></div><div><dt>What you bring</dt><dd>{idea.commission.bring}</dd></div><div><dt>What you leave with</dt><dd>{idea.commission.output}</dd></div></dl>
      <div className="studio-commission-actions"><a href="#project-discussion" className="studio-text-button">Prepare a project enquiry</a></div>
    </section>
    {idea.experiment ? <IdeaExperience experiment={idea.experiment} project={{ title: idea.title, slug: idea.slug, commission: idea.commission, recipient: siteConfig.author.pressEmail }} /> : null}
    {idea.experiment ? <details className="studio-development-details"><summary>Behind the idea: map and development notes</summary><div><IdeaWorkbench idea={idea} /></div></details> : <IdeaWorkbench idea={idea} />}
    <div className="studio-next"><Link className="studio-text-button" href="/ideas">← Back to the collection</Link><Link href={`/ideas/${next.slug}`} className="studio-next-link"><span className="studio-label">Next idea</span><span>{next.title} <span aria-hidden="true">→</span></span></Link></div>
  </StudioFrame>;
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStudio } from "@/lib/ideas/server";
import { StudioFrame } from "@/components/ideas/StudioFrame";
import { IdeaWorkbench } from "@/components/ideas/IdeaWorkbench";
import { IdeaExperience } from "@/components/ideas/IdeaExperience";

export default async function IdeaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ideas = await requireStudio(`/ideas/${slug}`);
  const index = ideas.findIndex(idea => idea.slug === slug);
  if (index < 0) notFound();
  const idea = ideas[index];
  const next = ideas[(index + 1) % ideas.length];
  return <StudioFrame>
    <div className="studio-breadcrumb"><Link href="/ideas">← All six ideas</Link><span className="studio-label">Idea {idea.number} / 06</span></div>
    <section className="studio-idea-heading"><p className="studio-eyebrow">{idea.format}</p><h1 className="t-display">{idea.title}</h1><p className="t-lead">{idea.premise}</p></section>
    {idea.experiment ? <IdeaExperience experiment={idea.experiment} /> : null}
    {idea.experiment ? <details className="studio-development-details"><summary>Behind the idea: map and development notes</summary><div><IdeaWorkbench idea={idea} /></div></details> : <IdeaWorkbench idea={idea} />}
    <div className="studio-next"><Link className="studio-text-button" href="/ideas">← Back to the collection</Link><Link href={`/ideas/${next.slug}`} className="studio-next-link"><span className="studio-label">Next idea</span><span>{next.title} <span aria-hidden="true">→</span></span></Link></div>
  </StudioFrame>;
}

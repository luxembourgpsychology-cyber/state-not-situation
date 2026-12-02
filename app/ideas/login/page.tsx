import { redirect } from "next/navigation";
import { hasStudioAccess } from "@/lib/ideas/server";
import { safeStudioPath } from "@/lib/ideas/access";
import { StudioFrame } from "@/components/ideas/StudioFrame";
import { StudioDrawing } from "@/components/ideas/StudioDrawing";
import { PasswordForm } from "@/components/ideas/PasswordForm";

export default async function StudioLogin({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const query = await searchParams;
  const next = safeStudioPath(query.next);
  if (await hasStudioAccess()) redirect(next);
  const messages: Record<string, string> = {
    wrong: "That password did not open the studio. Try again.",
    wait: "A few too many attempts. Please try again in 10 minutes.",
    unavailable: "The studio is temporarily unavailable. Please try again shortly.",
  };
  return <StudioFrame signedIn={false}>
    <div className="studio-login">
      <section className="studio-login-copy">
        <p className="studio-eyebrow">Ivana’s ideas studio</p>
        <h1 className="t-display">A little room for<br />what comes <em>next.</em></h1>
        <p className="t-lead">Ideas to open, turn around and build together.</p>
        <p className="studio-login-intro">This is a private working collection. Enter the shared password to come in.</p>
        <PasswordForm next={next} error={query.error ? messages[query.error] : undefined} />
      </section>
      <div className="studio-login-art" aria-hidden="true"><StudioDrawing kind="constellation" /><span className="studio-caption">One thought. Several possible beginnings.</span></div>
    </div>
  </StudioFrame>;
}

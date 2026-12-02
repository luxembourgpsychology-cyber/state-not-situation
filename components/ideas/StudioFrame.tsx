import Link from "next/link";
import { PulseMark } from "@/components/PulseMark";

export function StudioFrame({ children, signedIn = true }: { children: React.ReactNode; signedIn?: boolean }) {
  return <>
    <a className="studio-skip" href="#studio-main">Skip to content</a>
    <header className="studio-header">
      <div className="studio-container studio-header-inner">
        <Link href={signedIn ? "/ideas" : "/en"} className="studio-brand" aria-label={signedIn ? "Psychology Studio home" : "State. Not Situation. home"}>
          <PulseMark className="studio-pulse" /><span>State. Not Situation.</span>
        </Link>
        <nav className="studio-header-actions" aria-label="Studio navigation">
          <Link href="/en" className="studio-text-button">The book <span aria-hidden="true">↗</span></Link>
          {signedIn ? <form action="/api/ideas/logout" method="post"><button className="studio-text-button" type="submit">Lock studio <span aria-hidden="true">↗</span></button></form> : <span className="studio-private-label">Private access</span>}
        </nav>
      </div>
    </header>
    <main id="studio-main" className="studio-container">{children}</main>
    <footer className="studio-footer studio-container"><PulseMark className="studio-pulse" /><p>Ivana Budišin <span aria-hidden="true">·</span> Psychology Studio</p><span className="studio-private-label">A private working collection</span></footer>
  </>;
}

import Link from "next/link";
import type { Locale } from "@/site.config";
import { siteConfig } from "@/site.config";
import { getContent, isUnderReview } from "@/lib/i18n";
import { extensionLinks, extensionOn, ext } from "@/lib/extension";
import { PulseMark } from "./PulseMark";

/**
 * A red band carrying the back cover's sign-off line, four links, and the imprint — which lives
 * here and nowhere else on the site.
 */
export function Footer({ locale }: { locale: Locale }) {
  const c = getContent(locale);
  const base = `/${locale}`;
  const s = siteConfig.author.social;
  const ed = siteConfig.editions[locale];

  const sections = [
    { href: `${base}#premise`, label: c.nav.book },
    // Only while there is a passage to read: the section is gated the same way.
    ...(c.foreword.quote.length ? [{ href: `${base}#foreword`, label: c.foreword.eyebrow }] : []),
    ...(ed.excerptAvailable ? [{ href: `${base}/read`, label: c.nav.read }] : []),
    ...(ed.audioUrl ? [{ href: `${base}#listen`, label: c.nav.listen }] : []),
    { href: `${base}#author`, label: c.nav.author },
    ...(siteConfig.press.enabled ? [{ href: `${base}/press`, label: c.footer.pressLink }] : []),
    ...(locale === "en" ? [{ href: "/ideas", label: "Psychology Studio ↗" }] : []),
  ];
  // The commercial extension: a second row under the first, in English only
  // and only where it is switched on. The first row does not change.
  const more = extensionOn(locale) ? extensionLinks(locale).filter(link => link.href !== "/ideas") : [];

  return (
    <footer className="mt-auto">
      <div className="border-t border-[var(--rule)] bg-paper">
        <div className="container-book py-6 flex items-center gap-4">
          <span className="h-px flex-1 bg-ink/20" aria-hidden="true" />
          <PulseMark className="w-10 h-auto" />
          <span className="h-px flex-1 bg-ink/20" aria-hidden="true" />
        </div>
      </div>

      <div className="bg-red text-paper">
        <div className="container-book py-8 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <p className="t-label tracking-[0.2em]">{c.footer.band}</p>

          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 sm:justify-end t-label font-mono tracking-[0.08em]">
              {sections.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="inline-flex items-center min-h-11 hover:underline underline-offset-4">{l.label}</Link>
                </li>
              ))}
              <li>
                <a href={`mailto:${siteConfig.author.pressEmail}`} className="inline-flex items-center min-h-11 hover:underline underline-offset-4">
                  {c.footer.contactLink}
                </a>
              </li>
              {s.instagram ? <li><a href={s.instagram} rel="noopener" className="inline-flex items-center min-h-11 hover:underline underline-offset-4">Instagram</a></li> : null}
              {s.linkedin ? <li><a href={s.linkedin} rel="noopener" className="inline-flex items-center min-h-11 hover:underline underline-offset-4">LinkedIn</a></li> : null}
              {s.x ? <li><a href={s.x} rel="noopener" className="inline-flex items-center min-h-11 hover:underline underline-offset-4">X</a></li> : null}
            </ul>
          </nav>
        </div>

        {more.length ? (
          <div className="container-book pb-6 -mt-2 flex sm:justify-end">
            <nav aria-label={ext().footer.label}>
              <ul className="flex flex-wrap gap-x-6 sm:justify-end t-label font-mono tracking-[0.08em]">
                {more.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-flex items-center min-h-11 hover:underline underline-offset-4">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        ) : null}

        {/* The imprint row. The translation note joins it only while the
            language is under review; signing the language off in
            site.config.ts removes it with no edit here. */}
        <div className="container-book pb-7 flex flex-col sm:flex-row sm:flex-wrap gap-1 sm:gap-x-8 sm:gap-y-1 font-mono text-[0.68rem] text-paper/80">
          <p>{c.footer.rights}</p>
          {ed.isbn ? <p>ISBN {ed.isbn}</p> : null}
          {isUnderReview(locale) ? (
            <p className="sm:basis-full sm:max-w-[68ch] leading-[1.6]">{c.footer.translationNote}</p>
          ) : null}
        </div>
      </div>
    </footer>
  );
}

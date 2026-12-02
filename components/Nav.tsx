"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/site.config";
import { siteConfig } from "@/site.config";
import { enabledLocales, isPublished, locales } from "@/lib/i18n";
import { storeLinks } from "@/lib/stores";
import type { SiteContent } from "@/content/types";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { PulseMark } from "./PulseMark";

/**
 * A quiet bar: the mark, four sections, the language. Opaque, so display type
 * never ghosts through it.
 *
 * Below 768 the four links do not fit beside a language switcher, so they move
 * into a full-screen sheet behind the word Menu — the word, not an unlabelled
 * icon. The sheet is a real dialog: focus moves into it, Escape closes it, the
 * page behind it is inert, and every item is an anchor.
 *
 * `more` (the commercial extension, English only) adds Invite Ivana after
 * Press as a destination of its own (the author's brief, 1 October 2026), and
 * one more item:
 * "More ways in", a disclosure that opens a second quiet bar under this one
 * with the new pages. The four sections keep their place and their size. To
 * make room between 768 and 1023 the wordmark beside the pulse mark yields,
 * as it already does below 420; the mark is still the home link. On a phone
 * the same links follow the existing sheet's own items. Without `more` the
 * header renders exactly as it did before the extension.
 *
 * On a phone (1 October 2026, the author's request) the word Menu sits at the
 * top left, beside the mark, where a reader looks for it; Close takes the same
 * place in the sheet. When the sheet has "More ways in", they come first, as
 * a swipe strip along the cover's pulse line: a word, a short line under it,
 * one tap. The sheet's own items follow unchanged.
 *
 * Once the book is on sale (16 October 2026, the author's request) the bar
 * carries one solid button, "Get the book", at every width and on every
 * page, beside the language marks. It goes to the store buttons under the
 * title on the home page, so Kindle and paperback are one tap away wherever
 * a reader is. It is the only solid button in the bar.
 */
export function Nav({
  locale,
  content,
  variant = "home",
  excerptAvailable = true,
  more = null,
  homeOnlyLanguage,
}: {
  locale: Locale;
  content: SiteContent;
  variant?: "home" | "page";
  excerptAvailable?: boolean;
  more?: {
    label: string;
    /** Invite Ivana: a primary destination beside Book, Extract, Author and Press. */
    primary?: { href: string; label: string } | null;
    links: { href: string; label: string; word?: string; hint?: string }[];
  } | null;
  /** On a page that exists in one language only: where the other marks go, and what they say. */
  homeOnlyLanguage?: Partial<Record<Locale, { label: string; title: string }>>;
}) {
  const c = content;
  const base = `/${locale}`;
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  const moreBar = useRef<HTMLDivElement>(null);
  const to = (hash: string) => (variant === "home" ? hash : `${base}${hash}`);
  const buy = isPublished(locale) && storeLinks(siteConfig.editions[locale]).length > 0
    ? { href: to("#get-the-book"), label: c.status.getTheBook }
    : null;

  const links = [
    { href: to("#premise"), label: c.nav.book },
    ...(excerptAvailable ? [{ href: `${base}/read`, label: c.nav.read }] : []),
    { href: to("#author"), label: c.nav.author },
    ...(siteConfig.press.enabled ? [{ href: `${base}/press`, label: c.nav.press }] : []),
    ...(more?.primary ? [more.primary] : []),
  ];
  // With the extension the bar carries six items: below 1024 they move into
  // the sheet behind Menu rather than shrink. Without it, 768 as before.
  const hideWide = more ? "lg:hidden" : "md:hidden";
  const flexWide = more ? "lg:flex" : "md:flex";

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sheet.current?.querySelector<HTMLElement>("a, button")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
      button.current?.focus();
    };
  }, [open]);

  // The disclosure closes on Escape (focus back to its button) and on a click
  // or a focus move anywhere outside it. It is not a modal: nothing is trapped.
  useEffect(() => {
    if (!moreOpen) return;
    const inside = (t: EventTarget | null) =>
      t instanceof Node && (moreBar.current?.contains(t) || moreButton.current?.contains(t));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMoreOpen(false); moreButton.current?.focus(); }
    };
    const onPointer = (e: PointerEvent) => { if (!inside(e.target)) setMoreOpen(false); };
    const onFocus = (e: FocusEvent) => { if (!inside(e.target)) setMoreOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("focusin", onFocus);
    };
  }, [moreOpen]);

  return (
    <>
    <header className="sticky top-0 z-40 bg-paper border-b border-[var(--rule)]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:bg-paper focus:px-3 focus:py-2 t-label">
        {c.nav.skipToContent}
      </a>
      <div className="container-book container-wide flex items-center justify-between gap-2 min-[420px]:gap-4 h-14">
        <div className="flex items-center gap-3 min-[420px]:gap-5 shrink-0">
          <button
            ref={button}
            type="button"
            className={`${hideWide} t-label inline-flex items-center min-h-11 text-ink hover:text-red`}
            aria-expanded={open}
            aria-controls="menu-sheet"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? c.nav.closeMenu : c.nav.menu}
          </button>
          <Link href={base} aria-label={c.nav.home} className="flex items-center gap-3 shrink-0 min-h-11">
            <PulseMark className="w-9 h-auto" />
            <span className={`t-label hidden min-[420px]:inline ${more ? "lg:hidden xl:inline" : ""}`}>State. Not Situation.</span>
          </Link>
        </div>

        <nav aria-label="Primary" className={`hidden ${flexWide} items-center gap-7 min-w-0`}>
          {links.map((l) => (
            <Link key={l.label} href={l.href} className="t-label inline-flex items-center min-h-11 text-ink-soft hover:text-red whitespace-nowrap">
              {l.label}
            </Link>
          ))}
          {more ? (
            <button
              ref={moreButton}
              type="button"
              className={`t-label inline-flex items-center min-h-11 whitespace-nowrap hover:text-red ${moreOpen ? "text-red" : "text-ink-soft"}`}
              aria-expanded={moreOpen}
              aria-controls="more-ways-in"
              onClick={() => setMoreOpen((v) => !v)}
            >
              {more.label}
            </button>
          ) : null}
        </nav>

        <div className="flex items-center gap-2 min-[420px]:gap-4 md:gap-5">
          {buy ? (
            <Link href={buy.href} className="btn btn-solid btn-bar">{buy.label}</Link>
          ) : null}
          <LanguageSwitcher
            current={locale}
            locales={locales}
            browsable={enabledLocales()}
            label={c.a11y.languageSwitcher}
            homeOnly={homeOnlyLanguage}
          />
        </div>
      </div>

      {/* The second bar: the same type, the same rule, no shadow and no box. */}
      {more ? (
        <div id="more-ways-in" ref={moreBar} hidden={!moreOpen} className="hidden lg:block border-t border-[var(--rule)] bg-paper">
          <nav aria-label={more.label} className="container-book container-wide">
            <ul className="flex flex-wrap justify-center gap-x-7 py-1">
              {more.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="t-label inline-flex items-center min-h-11 text-ink-soft hover:text-red whitespace-nowrap" onClick={() => setMoreOpen(false)}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      ) : null}

      {open ? (
        <div
          id="menu-sheet"
          ref={sheet}
          role="dialog"
          aria-modal="true"
          aria-label={c.a11y.menu}
          className={`menu-sheet ${hideWide}`}
        >
          <div className="container-book container-wide flex items-center justify-start h-14 shrink-0">
            <button type="button" className="t-label inline-flex items-center min-h-11 text-ink hover:text-red" onClick={() => setOpen(false)}>
              {c.nav.closeMenu}
            </button>
          </div>
          <div className="container-book container-wide pb-[var(--space-block)]">
            {more ? (
              <nav aria-label={more.label} className="mb-[var(--space-block)]">
                <p className="t-label t-label-red flex justify-between">
                  <span>{more.label}</span>
                  <span aria-hidden="true" className="text-quiet">→</span>
                </p>
                <ul className="ways mt-2">
                  {more.links.map((l) => (
                    <li key={l.href} className="ways__item">
                      <Link href={l.href} className="ways__link" onClick={() => setOpen(false)}>
                        <span className="ways__word">{l.word ?? l.label}</span>
                        {l.hint ? <span className="t-mono block mt-1">{l.hint}</span> : null}
                      </Link>
                      <svg viewBox="0 0 160 36" preserveAspectRatio="none" className="ways__pulse" aria-hidden="true" focusable="false">
                        <path d="M0 21 H6 L12 17 L18 21 H24 L30 5 L36 33 L42 21 H160" className="pulse-path" vectorEffect="non-scaling-stroke" />
                      </svg>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
            <ul className="border-t border-[var(--rule)]">
              {links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="menu-sheet__link" onClick={() => setOpen(false)}>{l.label}</Link>
                </li>
              ))}
            </ul>
            <div className="mt-[var(--space-block)] flex flex-col items-start gap-4">
              {buy ? (
                <Link href={buy.href} className="btn btn-solid" onClick={() => setOpen(false)}>{buy.label}</Link>
              ) : null}
              {excerptAvailable ? (
                <Link href={`${base}/read`} className="btn btn-red" onClick={() => setOpen(false)}>{c.hero.readCta}</Link>
              ) : null}
              <Link href={`${base}#notify`} className="btn" onClick={() => setOpen(false)}>{siteConfig.editions[locale].samplePdfUrl ? c.status.offer.cta : c.status.notifyCta}</Link>
            </div>
          </div>
        </div>
      ) : null}
    </header>
    <nav aria-label="Psychology Studio" className="border-b border-[var(--rule)] bg-paper">
      <div className="container-book container-wide flex flex-col items-start justify-between gap-2 py-3 sm:flex-row sm:items-center sm:gap-4 sm:py-2">
        <span className="t-mono">{locale === "fr" ? "Accès privé" : locale === "de" ? "Privater Zugang" : "Private access"}</span>
        <Link href="/ideas" prefetch={false} className="btn btn-solid gap-3">
          Psychology Studio <span aria-hidden="true">→</span>
        </Link>
      </div>
    </nav>
    </>
  );
}

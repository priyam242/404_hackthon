"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CornerDownRight,
  Home,
  MailWarning,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { usePostOffice } from "./PostOfficeProvider";
import { PostmasterChip, type ChipMood } from "./PostmasterChip";
import { LostEnvelopeStage } from "./LostEnvelopeStage";
import { CorkboardGuestbook } from "./CorkboardGuestbook";
import { SecretBrassDrawer } from "./SecretBrassDrawer";
import { guessIntendedRoute, searchRoutes } from "@/lib/fuzzyMatch";
import {
  DEFAULT_VISITOR_MEMORY,
  recordLostVisit,
  unlockSecretDrawer,
  type CancellationTicket,
  type VisitorMemory,
} from "@/lib/visitorMemory";

export function PocketPost404() {
  const rawPathname = usePathname();
  const router = useRouter();
  const { locale, soundMuted, toggleSound, t } = usePostOffice();

  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [hasHistory, setHasHistory] = useState(false);
  const [memory, setMemory] = useState<VisitorMemory>(DEFAULT_VISITOR_MEMORY);
  const [chipMood, setChipMood] = useState<ChipMood>("curious");
  const [capClicks, setCapClicks] = useState(0);
  const keyBufferRef = useRef("");

  useEffect(() => {
    const resolvedPath =
      rawPathname || (typeof window !== "undefined" ? window.location.pathname : "/unknown");
    setMounted(true);
    setHasHistory(window.history.length > 1);

    const updated = recordLostVisit(resolvedPath);
    setMemory(updated);
    setChipMood(
      updated.visitCount >= 3
        ? "proud-deputy"
        : updated.visitCount === 2
          ? "shocked-repeat-visitor"
          : "curious",
    );
  }, [rawPathname]);

  // Keyboard secret shortcut: typing "404" outside input fields unlocks Secret Brass Drawer
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key.length !== 1) return;

      const nextBuffer = (keyBufferRef.current + event.key).slice(-3);
      keyBufferRef.current = nextBuffer;

      if (nextBuffer === "404") {
        const unlocked = unlockSecretDrawer();
        setMemory(unlocked);
        window.dispatchEvent(new CustomEvent("post404:sfx", { detail: { type: "drawer" } }));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const pathname = mounted
    ? rawPathname || (typeof window !== "undefined" ? window.location.pathname : "/unknown")
    : "/...";

  const suggestion = useMemo(
    () => (mounted ? guessIntendedRoute(pathname) : null),
    [mounted, pathname],
  );
  const filteredRoutes = useMemo(() => searchRoutes(query), [query]);

  const handleStepBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  const handleCapClick = () => {
    setCapClicks((prev) => {
      const next = prev + 1;
      if (next >= 3) {
        const unlocked = unlockSecretDrawer();
        setMemory(unlocked);
        window.dispatchEvent(new CustomEvent("post404:sfx", { detail: { type: "drawer" } }));
      }
      return next;
    });
  };

  const handleTicketPunched = (_ticket: CancellationTicket, nextMemory: VisitorMemory) => {
    setMemory(nextMemory);
    setChipMood(nextMemory.visitCount >= 3 ? "proud-deputy" : "delighted-stamp");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Returned Envelope Card */}
      <article
        aria-labelledby="counter-404-heading"
        className="envelope-card overflow-hidden rounded-xl"
      >
        <div className="envelope-airmail-rule" aria-hidden="true" />

        <div className="p-5 sm:p-7">
          {/* Top Envelope Meta Row: Returned Label + Scalloped Strawberry 404 Stamp */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-dashed border-[#2B2623]/25 pb-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded border border-[#2B2623]/40 bg-[#FDF3D0] px-2.5 py-1 font-mono-code text-xs font-bold tracking-wider text-[#2B2623]">
                <MailWarning className="h-3.5 w-3.5 text-[#D93848]" aria-hidden="true" />
                <span>{t.returnedLabel}</span>
              </div>
              <p className="font-mono-code text-xs font-semibold text-[#594F49]">
                {t.httpStatusLine}
              </p>
            </div>

            {/* Scalloped Strawberry-ink Postage Stamp */}
            <div className="stamp-scalloped inline-block rotate-1 bg-[#FFF8E1]">
              <div className="stamp-perforated-badge flex items-center gap-3 px-4 py-2.5">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <circle cx="12" cy="12" r="9.5" stroke="#FFF8E1" strokeWidth="1.75" strokeDasharray="3 2" />
                  <path
                    d="M8.5 12.5L11 15L15.5 9.5"
                    stroke="#FFF8E1"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="text-left">
                  <div className="font-mono-code text-[11px] font-bold tracking-widest text-[#FFF8E1]">
                    {t.stampBadge}
                  </div>
                  <div className="font-mono-code text-[10px] text-[#FFF8E1]/90">
                    {t.postOfficeTag}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Left: Pencilled Address + Unobstructed Escape + Chip | Right: 3-Step Dead-Letter Toy */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              {/* Handwritten broken URL */}
              <div className="desk-lined-paper rounded-lg border-2 border-[#2B2623]/25 bg-[#FDF3D0]/80 p-4">
                <span className="font-mono-code text-xs font-bold tracking-wider text-[#594F49] uppercase">
                  {t.toLabel}
                </span>
                <p
                  data-testid="broken-pathname"
                  className="font-hand mt-1 break-all text-3xl font-bold leading-tight text-[#B52635] sm:text-4xl"
                >
                  {pathname}
                </p>
              </div>

              <div className="space-y-2">
                <h1
                  id="counter-404-heading"
                  className="font-display text-2xl font-bold tracking-tight text-[#2B2623] sm:text-3xl"
                >
                  {t.headline}
                </h1>
                <p className="max-w-[65ch] text-sm leading-relaxed text-[#594F49] sm:text-base">
                  {t.body}
                </p>
              </div>

              {/* Primary & Secondary Escape Actions — Always Visible Above the Fold */}
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/"
                  className="tactile-btn inline-flex min-h-[46px] items-center gap-2 rounded-lg border-2 border-[#2B2623] bg-[#B52635] px-4 py-2.5 text-sm font-bold text-[#FFF8E1] shadow-[3px_3px_0_#2B2623] hover:bg-[#991E2B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B2623]"
                >
                  <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.walkBackPrimary}</span>
                </Link>

                <button
                  type="button"
                  onClick={handleStepBack}
                  className="tactile-btn inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-lg border-2 border-[#2B2623] bg-[#FDF3D0] px-4 py-2.5 text-sm font-bold text-[#2B2623] shadow-[3px_3px_0_#2B2623] hover:bg-[#FFF8E1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93848]"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {hasHistory ? t.stepBackFallback : `${t.stepBackFallback} (/)`}
                  </span>
                </button>
              </div>

              {/* Postmaster Chip SVG Mascot + Cursor Tracking + Visit 1/2/3+ Memory */}
              <PostmasterChip
                locale={locale}
                mounted={mounted}
                pathname={mounted ? pathname : "/..."}
                visitCount={mounted ? memory.visitCount : 0}
                previousPath={mounted ? memory.previousPath : null}
                mood={chipMood}
                drawerUnlocked={mounted ? memory.drawerUnlocked : false}
                capClicks={capClicks}
                onCapClick={handleCapClick}
              />
            </div>

            {/* S02 3-Step Interactive Dead-Letter Toy Stage + Cozy Desk Dispatch Strip */}
            <section
              data-stage="s02-postmaster-chip-slot"
              aria-label={t.s02SlotTitle}
              className="flex flex-col justify-between gap-4 lg:col-span-7"
            >
              <LostEnvelopeStage
                locale={locale}
                pathname={pathname}
                mounted={mounted}
                visitCount={mounted ? memory.visitCount : 1}
                suggestedPath={suggestion ? suggestion.route.path : null}
                suggestedTitle={suggestion ? suggestion.route.title[locale] : null}
                onMoodChange={setChipMood}
                onTicketPunched={handleTicketPunched}
              />

              {/* Desk Dispatch Corner Strip for Visual Balance & Quick Foley Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[#2B2623]/30 bg-[#FDF3D0] px-4 py-3 shadow-[2px_2px_0_#2B2623]">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-1.5 font-mono-code text-[11px] font-bold tracking-wider text-[#B52635] uppercase">
                    <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.deskStripTitle}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#594F49]">
                    {t.deskStripTip}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <button
                    type="button"
                    onClick={toggleSound}
                    aria-pressed={!soundMuted}
                    className={`tactile-btn inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border-2 border-[#2B2623] px-3 py-1.5 font-mono-code text-[11px] font-bold shadow-[2px_2px_0_#2B2623] ${
                      soundMuted
                        ? "bg-[#FFF8E1] text-[#2B2623]"
                        : "bg-[#2B2623] text-[#F4C95D]"
                    }`}
                  >
                    {soundMuted ? (
                      <VolumeX className="h-3.5 w-3.5 text-[#D93848]" aria-hidden="true" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 text-[#F4C95D]" aria-hidden="true" />
                    )}
                    <span>
                      {soundMuted ? t.deskStripEnableSound : t.deskStripSoundActive}
                    </span>
                  </button>
                  <span className="font-mono-code text-[10px] font-semibold tracking-wider text-[#594F49]">
                    {t.deskStripPostmark}
                  </span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </article>

      {/* Always-Visible Escape & Helpfulness Panel */}
      <section
        aria-label="Address recovery tools"
        className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12"
      >
        {/* 1) Smart Pencilled Forwarding Suggestion */}
        <div className="rounded-xl border-2 border-[#2B2623] bg-[#FDF3D0] p-5 shadow-[4px_4px_0_#2B2623] md:col-span-5">
          <div className="flex items-center gap-2 font-mono-code text-xs font-bold tracking-wider text-[#B52635] uppercase">
            <CornerDownRight className="h-4 w-4" aria-hidden="true" />
            <span>{t.forwardingLabel}</span>
          </div>

          {suggestion ? (
            <div className="mt-3 space-y-3">
              <p className="text-sm text-[#594F49]">{t.forwardingHint}</p>
              <div className="rounded-lg border-2 border-[#2B2623]/30 bg-[#FFF8E1] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code text-xs font-bold text-[#2B2623]">
                    {suggestion.route.code}
                  </span>
                  <span className="font-mono-code rounded bg-[#D93848]/15 px-2 py-0.5 text-[11px] font-bold text-[#B52635]">
                    {Math.round(suggestion.score * 100)}% {t.matchLabel}
                  </span>
                </div>
                <p className="font-hand mt-1 text-2xl font-bold text-[#2B2623]">
                  {suggestion.route.path} — {suggestion.route.title[locale]}
                </p>
                <p className="mt-1 text-xs text-[#594F49]">
                  {suggestion.route.subtitle[locale]}
                </p>
                <Link
                  href={suggestion.route.path}
                  className="tactile-btn mt-3 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md border-2 border-[#2B2623] bg-[#2B2623] px-4 py-2 text-sm font-bold text-[#FFF8E1] shadow-[2px_2px_0_#D93848] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93848]"
                >
                  <span>
                    {t.openSuggested} {suggestion.route.path}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-3 rounded-lg border-2 border-dashed border-[#2B2623]/30 bg-[#FFF8E1] p-4">
              <p className="font-hand text-xl font-bold text-[#2B2623]">
                “{pathname}”
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#594F49]">
                {t.noGuessHint}
              </p>
            </div>
          )}
        </div>

        {/* 2) Instant Route Search Filter across Real Pages */}
        <div className="rounded-xl border-2 border-[#2B2623] bg-[#FFF8E1] p-5 shadow-[4px_4px_0_#2B2623] md:col-span-7">
          <label
            htmlFor="route-directory-search"
            className="flex items-center gap-2 font-mono-code text-xs font-bold tracking-wider text-[#2B2623] uppercase"
          >
            <Search className="h-4 w-4 text-[#D93848]" aria-hidden="true" />
            <span>{t.searchLabel}</span>
          </label>

          <div className="mt-3">
            <input
              id="route-directory-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="min-h-[44px] w-full rounded-lg border-2 border-[#2B2623] bg-[#FDF3D0] px-3.5 py-2 text-sm font-medium text-[#2B2623] placeholder:text-[#594F49]/75 focus:bg-[#FFF8E1] focus:outline-2 focus:outline-offset-2 focus:outline-[#D93848]"
            />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {filteredRoutes.length > 0 ? (
              filteredRoutes.map((route) => (
                <Link
                  key={route.path}
                  href={route.path}
                  className="tactile-btn group flex min-h-[68px] flex-col justify-between rounded-lg border-2 border-[#2B2623] bg-[#FDF3D0] p-3 hover:bg-[#FFF8E1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93848]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code text-xs font-bold text-[#B52635]">
                      {route.path}
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#2B2623] transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-1">
                    <div className="font-display text-sm font-bold text-[#2B2623]">
                      {route.title[locale]}
                    </div>
                    <div className="line-clamp-1 text-xs text-[#594F49]">
                      {route.subtitle[locale]}
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <p className="col-span-full rounded-lg border border-dashed border-[#2B2623]/30 bg-[#FDF3D0] p-4 text-sm text-[#594F49]">
                {t.noSearchResults}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Bonus #01 Live Corkboard Guestbook of the Lost */}
      <CorkboardGuestbook locale={locale} currentPath={pathname} />

      {/* Bonus Secret Midnight Brass Drawer */}
      <SecretBrassDrawer
        locale={locale}
        unlocked={mounted ? memory.drawerUnlocked : false}
        visitCount={mounted ? memory.visitCount : 1}
        currentPath={pathname}
      />
    </div>
  );
}

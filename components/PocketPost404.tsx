"use client";

import React, { useEffect, useMemo, useState } from "react";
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
} from "lucide-react";
import { usePostOffice } from "./PostOfficeProvider";
import { guessIntendedRoute, searchRoutes } from "@/lib/fuzzyMatch";

export function PocketPost404() {
  const rawPathname = usePathname();
  const router = useRouter();
  const { locale, t } = usePostOffice();

  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [hasHistory, setHasHistory] = useState(false);

  useEffect(() => {
    setMounted(true);
    setHasHistory(window.history.length > 1);
  }, []);

  const pathname = mounted
    ? rawPathname || (typeof window !== "undefined" ? window.location.pathname : "/unknown")
    : "/...";

  const suggestion = useMemo(
    () => (mounted ? guessIntendedRoute(pathname) : null),
    [mounted, pathname]
  );
  const filteredRoutes = useMemo(() => searchRoutes(query), [query]);

  const handleStepBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Returned Envelope Card */}
      <article
        aria-labelledby="counter-404-heading"
        className="envelope-card overflow-hidden rounded-xl"
      >
        <div className="envelope-airmail-rule" aria-hidden="true" />

        <div className="p-5 sm:p-8">
          {/* Top Envelope Meta Row: Returned Label + Scalloped Strawberry 404 Stamp */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-dashed border-[#2B2623]/25 pb-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded border border-[#2B2623]/40 bg-[#FDF3D0] px-2.5 py-1 font-mono-code text-xs font-bold tracking-wider text-[#2B2623]">
                <MailWarning className="h-3.5 w-3.5 text-[#D93848]" aria-hidden="true" />
                <span>{t.returnedLabel}</span>
              </div>
              <p className="font-mono-code text-xs text-[#594F49]">
                HTTP STATUS: <strong className="text-[#D93848]">404 NOT FOUND</strong> • DESK CL-404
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
                    CLOVER LANE POST
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pencilled Address + Warm Explanation + S02 Interactive Stage Slot */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              {/* Handwritten broken URL */}
              <div className="desk-lined-paper rounded-lg border-2 border-[#2B2623]/25 bg-[#FDF3D0]/80 p-4 sm:p-5">
                <span className="font-mono-code text-xs font-bold tracking-wider text-[#594F49] uppercase">
                  {t.toLabel}
                </span>
                <p
                  data-testid="broken-pathname"
                  className="font-hand mt-1 break-all text-3xl font-bold leading-tight text-[#D93848] sm:text-4xl"
                >
                  {pathname}
                </p>
              </div>

              <div className="space-y-2.5">
                <h1
                  id="counter-404-heading"
                  className="font-display text-2xl font-bold tracking-tight text-[#2B2623] sm:text-3xl"
                >
                  {t.headline}
                </h1>
                <p className="max-w-[65ch] text-base leading-relaxed text-[#594F49]">
                  {t.body}
                </p>
              </div>

              {/* Primary & Secondary Escape Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/"
                  className="tactile-btn inline-flex min-h-[46px] items-center gap-2 rounded-lg border-2 border-[#2B2623] bg-[#D93848] px-5 py-2.5 text-sm font-bold text-[#FFF8E1] shadow-[3px_3px_0_#2B2623] hover:bg-[#B52635] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B2623]"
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
            </div>

            {/* Clean Stage Slot Reserved for S02 Postmaster Chip, Flap-Lift & Stamp Toy */}
            <section
              data-stage="s02-postmaster-chip-slot"
              aria-label={t.s02SlotTitle}
              className="flex flex-col justify-between rounded-xl border-2 border-dashed border-[#2B2623]/40 bg-[#FDF3D0] p-5 lg:col-span-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-code rounded bg-[#2B2623] px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#FFF8E1]">
                  {t.s02SlotLabel}
                </span>
                <Sparkles className="h-4 w-4 text-[#D93848]" aria-hidden="true" />
              </div>

              <div className="my-5 flex flex-col items-center justify-center rounded-lg border border-[#2B2623]/20 bg-[#FFF8E1] p-5 text-center">
                {/* Tactile Stationery Envelope Seal Placeholder SVG */}
                <svg
                  width="120"
                  height="88"
                  viewBox="0 0 120 88"
                  fill="none"
                  aria-hidden="true"
                  className="mb-3"
                >
                  <rect
                    x="6"
                    y="14"
                    width="108"
                    height="66"
                    rx="8"
                    fill="#FDF3D0"
                    stroke="#2B2623"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M8 18L60 52L112 18"
                    stroke="#2B2623"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="60" cy="50" r="13" fill="#D93848" stroke="#2B2623" strokeWidth="2" />
                  <path
                    d="M55 50L58.5 53.5L65.5 46.5"
                    stroke="#FFF8E1"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <h2 className="font-display text-base font-bold text-[#2B2623]">
                  {t.s02SlotTitle}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#594F49]">
                  {t.s02SlotBody}
                </p>
              </div>

              <div className="font-mono-code flex items-center justify-between text-[11px] text-[#594F49]">
                <span>TRAY: #404-A</span>
                <span>READY FOR S02</span>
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
          <div className="flex items-center gap-2 font-mono-code text-xs font-bold tracking-wider text-[#D93848] uppercase">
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
                    {Math.round(suggestion.score * 100)}% match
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
                    <span className="font-mono-code text-xs font-bold text-[#D93848]">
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
    </div>
  );
}

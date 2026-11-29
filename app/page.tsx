"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, MailPlus, Pin, Send, Stamp, Ticket } from "lucide-react";
import { usePostOffice } from "@/components/PostOfficeProvider";
import { SITE_ROUTES } from "@/lib/routes";
import { readVisitorMemory } from "@/lib/visitorMemory";
import type { PostcardRecord } from "@/app/api/postcards/route";

const SAMPLE_BROKEN_PATHS = [
  { path: "/moon-cheese", note: "Uncharted lane" },
  { path: "/archve", note: "Typo -> /archive" },
  { path: "/stmp-collection", note: "Fuzzy -> /stamps" },
  { path: "/this-does-not-exist", note: "Pure 404 test" },
];

export default function HomePage() {
  const { locale, t } = usePostOffice();
  const [testPath, setTestPath] = useState("/moon-cheese");
  const [mounted, setMounted] = useState(false);
  const [liveCount, setLiveCount] = useState<number | null>(null);
  const [latestPostcard, setLatestPostcard] = useState<PostcardRecord | null>(null);
  const [visitCount, setVisitCount] = useState(0);
  const [ticketCount, setTicketCount] = useState(0);

  useEffect(() => {
    setMounted(true);
    const mem = readVisitorMemory();
    setVisitCount(mem.visitCount);
    setTicketCount(mem.tickets.length);

    let cancelled = false;
    fetch("/api/postcards", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { postcards?: PostcardRecord[]; totalCount?: number } | null) => {
        if (cancelled || !data) return;
        if (Array.isArray(data.postcards)) {
          setLatestPostcard(data.postcards[0] ?? null);
          setLiveCount(
            typeof data.totalCount === "number"
              ? data.totalCount
              : data.postcards.length,
          );
        }
      })
      .catch(() => {
        // Offline safe
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const liveLabels =
    locale === "hi"
      ? {
          board: "लाइव कॉर्कबोर्ड",
          detours: "आपकी यात्राएँ",
          tickets: "टिकट",
          latest: "ताज़ा पत्र",
        }
      : locale === "gu"
        ? {
            board: "લાઇવ કોર્કબોર્ડ",
            detours: "તમારા ફેરા",
            tickets: "ટિકિટ",
            latest: "તાજો પત્ર",
          }
        : {
            board: "LIVE CORKBOARD",
            detours: "YOUR DETOURS",
            tickets: "TICKETS",
            latest: "LATEST POSTCARD",
          };

  const handleDispatchTest = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = testPath.trim();
    if (!raw) return;
    const normalized = raw.startsWith("/") ? raw : `/${raw}`;
    window.location.assign(normalized);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Asymmetric Front Counter Hero */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Counter Narrative */}
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#2B2623] bg-[#FDF3D0] px-3.5 py-1.5 font-mono-code text-xs font-bold tracking-wider text-[#2B2623] shadow-[2px_2px_0_#2B2623]">
            <Stamp className="h-3.5 w-3.5 text-[#D93848]" aria-hidden="true" />
            <span>{t.homeEyebrow}</span>
          </div>

          <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-[#2B2623] sm:text-5xl">
            {t.homeHeading}
          </h1>

          <p className="max-w-[62ch] text-base leading-relaxed text-[#594F49] sm:text-lg">
            {t.homeLead}
          </p>

          {/* Live Parcel Directory Strip */}
          <div className="space-y-3 pt-2">
            <h2 className="font-mono-code text-xs font-bold tracking-wider text-[#2B2623] uppercase">
              {t.directoryHeading}
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {SITE_ROUTES.map((route) => (
                <Link
                  key={route.path}
                  href={route.path}
                  className="tactile-btn group flex flex-col justify-between rounded-xl border-2 border-[#2B2623] bg-[#FFF8E1] p-4 shadow-[3px_3px_0_#2B2623] hover:bg-[#FDF3D0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93848]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code rounded bg-[#FDF3D0] px-2 py-0.5 text-xs font-bold text-[#D93848] border border-[#2B2623]/25">
                      {route.code} • {route.path}
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-[#2B2623] transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-3">
                    <div className="font-display text-lg font-bold text-[#2B2623]">
                      {route.title[locale]}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#594F49]">
                      {route.subtitle[locale]}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Live Synced Counter Telemetry (Supabase Postcards + Local Visitor Memory) */}
          <div
            data-testid="home-live-telemetry"
            className="rounded-xl border-2 border-[#2B2623] bg-[#FDF3D0] p-3.5 shadow-[3px_3px_0_#2B2623]"
          >
            <div className="flex flex-wrap items-center gap-2 font-mono-code text-[11px] font-bold">
              <span className="inline-flex items-center gap-1.5 rounded border border-[#2B2623]/30 bg-[#FFF8E1] px-2.5 py-1 text-[#B52635]">
                <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                {liveLabels.board}: {mounted && liveCount !== null ? liveCount : "—"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded border border-[#2B2623]/30 bg-[#FFF8E1] px-2.5 py-1 text-[#2B2623]">
                {liveLabels.detours}: #{mounted ? visitCount : 0}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded border border-[#2B2623]/30 bg-[#FFF8E1] px-2.5 py-1 text-[#2B2623]">
                <Ticket className="h-3.5 w-3.5 text-[#D93848]" aria-hidden="true" />
                {liveLabels.tickets}: {mounted ? ticketCount : 0}
              </span>
            </div>
            {mounted && latestPostcard && (
              <p className="mt-2 truncate text-xs text-[#594F49]">
                <span className="font-mono-code font-bold text-[#2B2623] uppercase">
                  {liveLabels.latest}:{" "}
                </span>
                <strong className="text-[#2B2623]">{latestPostcard.author}</strong>{" "}
                <span className="font-mono-code text-[#B52635]">
                  ({latestPostcard.broken_path})
                </span>{" "}
                — &ldquo;{latestPostcard.message}&rdquo;
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Interactive Broken-Address Tester Card */}
        <aside
          aria-labelledby="broken-address-tester-heading"
          className="envelope-card overflow-hidden rounded-xl lg:col-span-5"
        >
          <div className="envelope-airmail-rule" aria-hidden="true" />
          <div className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono-code text-[11px] font-bold tracking-wider text-[#D93848] uppercase">
                  LIVE HTTP 404 TESTER
                </span>
                <h2
                  id="broken-address-tester-heading"
                  className="font-display mt-1 text-2xl font-bold text-[#2B2623]"
                >
                  {t.testHeading}
                </h2>
              </div>
              <div className="stamp-scalloped shrink-0 bg-[#FFF8E1]">
                <div className="stamp-perforated-badge px-3 py-1.5 font-mono-code text-[11px] font-bold">
                  TEST 404
                </div>
              </div>
            </div>

            <p className="mt-2.5 text-sm leading-relaxed text-[#594F49]">
              {t.testSubheading}
            </p>

            <form onSubmit={handleDispatchTest} className="mt-5 space-y-3">
              <label
                htmlFor="broken-address-input"
                className="font-mono-code block text-xs font-bold tracking-wider text-[#2B2623] uppercase"
              >
                Destination Path
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  id="broken-address-input"
                  type="text"
                  value={testPath}
                  onChange={(e) => setTestPath(e.target.value)}
                  placeholder={t.testPlaceholder}
                  className="font-hand min-h-[46px] flex-1 rounded-lg border-2 border-[#2B2623] bg-[#FDF3D0] px-3.5 py-2 text-2xl font-bold text-[#D93848] focus:bg-[#FFF8E1] focus:outline-2 focus-visible:outline-[#D93848]"
                />
                <button
                  type="submit"
                  className="tactile-btn inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-[#2B2623] bg-[#D93848] px-4 py-2 text-sm font-bold text-[#FFF8E1] shadow-[3px_3px_0_#2B2623] hover:bg-[#B52635] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B2623]"
                >
                  <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.testButton}</span>
                </button>
              </div>
            </form>

            {/* 1-Click Test Routes (uses native <a> so network tab captures full HTTP 404 response) */}
            <div className="mt-6 border-t-2 border-dashed border-[#2B2623]/25 pt-4">
              <div className="flex items-center gap-2 font-mono-code text-xs font-bold text-[#2B2623]">
                <MailPlus className="h-4 w-4 text-[#D93848]" aria-hidden="true" />
                <span>1-CLICK BROKEN ROUTES (RETURNS REAL HTTP 404)</span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SAMPLE_BROKEN_PATHS.map((sample) => (
                  <a
                    key={sample.path}
                    href={sample.path}
                    className="tactile-btn flex min-h-[48px] flex-col justify-center rounded-lg border-2 border-[#2B2623] bg-[#FDF3D0] px-3 py-2 hover:bg-[#FFF8E1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93848]"
                  >
                    <span className="font-mono-code text-xs font-bold text-[#D93848]">
                      {sample.path}
                    </span>
                    <span className="font-hand text-base leading-tight text-[#2B2623]">
                      {sample.note}
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-lg border border-[#2B2623]/25 bg-[#FDF3D0] p-3 text-xs text-[#594F49]">
              <Compass className="h-4 w-4 shrink-0 text-[#2B2623]" aria-hidden="true" />
              <span>
                Every unknown URL hits <code className="font-mono-code font-bold text-[#2B2623]">app/not-found.tsx</code> with status{" "}
                <strong className="font-mono-code text-[#D93848]">404</strong>.
              </span>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}

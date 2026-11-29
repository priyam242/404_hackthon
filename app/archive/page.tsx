"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, FileText, Pin, Ticket } from "lucide-react";
import { usePostOffice } from "@/components/PostOfficeProvider";
import type { PostcardRecord } from "@/app/api/postcards/route";
import {
  formatOdometer,
  readVisitorMemory,
  type VisitorMemory,
} from "@/lib/visitorMemory";

const SURVIVING_DISPATCHES = [
  {
    id: "DL-1904",
    addressedTo: "/moon-cheese-factory",
    note: "Returned in a butter-paper parcel with faint cheddar crumbs on the seal.",
    status: "ARCHIVED AT DESK 02",
    forwardedTo: "/dispatch",
  },
  {
    id: "DL-1918",
    addressedTo: "/archve",
    note: "Missing the letter 'i' — rescued immediately by the pencilled ledger matcher.",
    status: "FORWARDED",
    forwardedTo: "/archive",
  },
  {
    id: "DL-1932",
    addressedTo: "/stmp-collection",
    note: "Collector asked for scalloped strawberry proofs without spelling out 'stamp'.",
    status: "DELIVERED TO CABINET",
    forwardedTo: "/stamps",
  },
  {
    id: "DL-1949",
    addressedTo: "/rainy-tuesday-telegram",
    note: "No matching street on Pipal Lane; tucked gently into the dry cedar drawer.",
    status: "HELD FOR PICKUP",
    forwardedTo: "/",
  },
];

const ARCHIVE_COPY = {
  en: {
    eyebrow: "COUNTER PPL-042 • ARCHIVE",
    heading: "Dead-Letter Ledger",
    backHome: "Main Post Office",
    detoursLabel: "Your Logged Detours",
    ticketsLabel: "Punched Tickets",
    dispatchesLabel: "Live Community Dispatches",
    liveHeading: "Recent Travellers from Live Corkboard",
    liveLoading: "Syncing live dispatches from Supabase ledger...",
    liveEmpty: "No live postcards pinned yet — visit any 404 desk to pin the first!",
    historicalHeading: "Historical Vaulted Parcels",
    targetPrefix: "Target:",
    openDesk: "Open Desk",
    localTicketsHeading: "Your Punched Cancellation Receipts",
  },
  hi: {
    eyebrow: "काउंटर PPL-042 • बहीखाता",
    heading: "गुमशुदा पत्र बही",
    backHome: "मुख्य डाकघर",
    detoursLabel: "आपकी दर्ज यात्राएँ",
    ticketsLabel: "मुहर लगे टिकट",
    dispatchesLabel: "लाइव यात्री संदेश",
    liveHeading: "लाइव कॉर्कबोर्ड से ताज़ा यात्री पत्र",
    liveLoading: "लाइव सुपाबेस बही से पत्र मंगाए जा रहे हैं...",
    liveEmpty: "अभी कोई लाइव पोस्टकार्ड पिन नहीं है — किसी भी 404 डेस्क पर पिन करें!",
    historicalHeading: "संग्रहीत ऐतिहासिक पार्सल",
    targetPrefix: "लक्ष्य:",
    openDesk: "डेस्क खोलें",
    localTicketsHeading: "आपके मुहरबंद टिकट रसीद",
  },
  gu: {
    eyebrow: "કાઉન્ટર PPL-042 • નોંધવહી",
    heading: "ખોવાયેલા પત્રોની નોંધવહી",
    backHome: "મુખ્ય પોસ્ટ ઓફિસ",
    detoursLabel: "તમારી નોંધાયેલી મુલાકાતો",
    ticketsLabel: "સિક્કાવાળી ટિકિટો",
    dispatchesLabel: "લાઇવ મુસાફર સંદેશા",
    liveHeading: "લાઇવ કોર્કબોર્ડ પરથી તાજા પોસ્ટકાર્ડ",
    liveLoading: "લાઇવ સુપાબેઝ નોંધવહીમાંથી પત્રો લાવી રહ્યા છીએ...",
    liveEmpty: "હજી કોઈ લાઇવ પોસ્ટકાર્ડ પિન નથી — કોઈપણ 404 ડેસ્ક પર પિન કરો!",
    historicalHeading: "ઐતિહાસિક સંગ્રહિત પાર્સલ",
    targetPrefix: "લક્ષ્ય:",
    openDesk: "ડેસ્ક ખોલો",
    localTicketsHeading: "તમારી પંચ કરેલી રસીદો",
  },
};

export default function ArchivePage() {
  const { locale } = usePostOffice();
  const copy = ARCHIVE_COPY[locale];
  const [mounted, setMounted] = useState(false);
  const [postcards, setPostcards] = useState<PostcardRecord[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [source, setSource] = useState<"supabase" | "fallback">("supabase");
  const [loadingLive, setLoadingLive] = useState(true);
  const [memory, setMemory] = useState<VisitorMemory | null>(null);

  useEffect(() => {
    setMounted(true);
    setMemory(readVisitorMemory());

    let cancelled = false;
    async function loadLiveArchive() {
      setLoadingLive(true);
      try {
        const res = await fetch("/api/postcards", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          postcards?: PostcardRecord[];
          totalCount?: number;
          source?: "supabase" | "fallback";
        };
        if (cancelled) return;
        if (Array.isArray(data.postcards)) {
          setPostcards(data.postcards);
          setTotalCount(
            typeof data.totalCount === "number" ? data.totalCount : data.postcards.length,
          );
        }
        if (data.source) setSource(data.source);
      } catch {
        // Offline safe
      } finally {
        if (!cancelled) setLoadingLive(false);
      }
    }

    void loadLiveArchive();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono-code inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#D93848] uppercase">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>{copy.eyebrow}</span>
          </span>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#2B2623] sm:text-4xl">
            {copy.heading}
          </h1>
        </div>

        <Link
          href="/"
          className="tactile-btn inline-flex min-h-[44px] items-center gap-2 rounded-lg border-2 border-[#2B2623] bg-[#FDF3D0] px-4 py-2 text-sm font-bold text-[#2B2623] shadow-[3px_3px_0_#2B2623]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{copy.backHome}</span>
        </Link>
      </div>

      {/* Live Synced Telemetry Summary */}
      <div
        data-testid="archive-live-summary"
        className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        <div className="rounded-xl border-2 border-[#2B2623] bg-[#FFF8E1] px-4 py-3 shadow-[3px_3px_0_#2B2623]">
          <span className="font-mono-code text-[11px] font-bold tracking-wider text-[#594F49] uppercase">
            {copy.dispatchesLabel}
          </span>
          <div className="mt-1 flex items-center justify-between">
            <span className="font-display text-2xl font-bold text-[#D93848]">
              {mounted && totalCount !== null ? totalCount : "—"}
            </span>
            <span className="font-mono-code rounded border border-[#2B2623]/25 bg-[#FDF3D0] px-2 py-0.5 text-[10px] font-bold uppercase text-[#2B2623]">
              {mounted ? source : "..."}
            </span>
          </div>
        </div>

        <div className="rounded-xl border-2 border-[#2B2623] bg-[#FFF8E1] px-4 py-3 shadow-[3px_3px_0_#2B2623]">
          <span className="font-mono-code text-[11px] font-bold tracking-wider text-[#594F49] uppercase">
            {copy.detoursLabel}
          </span>
          <p className="font-display mt-1 text-2xl font-bold text-[#2B2623]">
            #{mounted && memory ? formatOdometer(memory.visitCount) : "---"}
          </p>
        </div>

        <div className="rounded-xl border-2 border-[#2B2623] bg-[#FFF8E1] px-4 py-3 shadow-[3px_3px_0_#2B2623]">
          <span className="font-mono-code text-[11px] font-bold tracking-wider text-[#594F49] uppercase">
            {copy.ticketsLabel}
          </span>
          <p className="font-display mt-1 text-2xl font-bold text-[#2B2623]">
            {mounted && memory ? memory.tickets.length : 0}
          </p>
        </div>
      </div>

      {/* Live Community Dispatches Synced from Supabase */}
      <section aria-label={copy.liveHeading} className="mt-8">
        <div className="flex items-center gap-2 font-mono-code text-xs font-bold tracking-wider text-[#B52635] uppercase">
          <Pin className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.liveHeading}</span>
        </div>

        {loadingLive && !mounted ? (
          <div className="mt-3 rounded-xl border-2 border-dashed border-[#2B2623]/30 bg-[#FFF8E1] p-5 text-sm text-[#594F49]">
            {copy.liveLoading}
          </div>
        ) : loadingLive ? (
          <div className="mt-3 rounded-xl border-2 border-dashed border-[#2B2623]/30 bg-[#FFF8E1] p-5 text-sm text-[#594F49]">
            {copy.liveLoading}
          </div>
        ) : postcards.length === 0 ? (
          <div className="mt-3 rounded-xl border-2 border-dashed border-[#2B2623]/30 bg-[#FFF8E1] p-5 text-sm text-[#594F49]">
            {copy.liveEmpty}
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
            {postcards.slice(0, 6).map((card) => (
              <article
                key={card.id}
                className="rounded-xl border-2 border-[#2B2623] bg-[#FFF8E1] p-4 shadow-[3px_3px_0_#2B2623]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-base font-bold text-[#2B2623]">
                    {card.author}
                  </span>
                  <span className="font-mono-code rounded border border-[#D93848]/40 bg-[#FDF3D0] px-2 py-0.5 text-[10px] font-bold uppercase text-[#B52635]">
                    {card.stamp_style}
                  </span>
                </div>
                <p className="font-mono-code mt-1 text-xs font-semibold text-[#D93848]">
                  {card.broken_path}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#594F49]">{card.message}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Local Visitor Punched Cancellation Receipts */}
      {mounted && memory && memory.tickets.length > 0 && (
        <section aria-label={copy.localTicketsHeading} className="mt-8">
          <div className="flex items-center gap-2 font-mono-code text-xs font-bold tracking-wider text-[#2B2623] uppercase">
            <Ticket className="h-3.5 w-3.5 text-[#D93848]" aria-hidden="true" />
            <span>{copy.localTicketsHeading}</span>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {memory.tickets.slice(0, 4).map((ticket) => (
              <div
                key={ticket.id}
                className="flex items-center justify-between gap-3 rounded-lg border-2 border-[#2B2623] bg-[#FDF3D0] px-4 py-2.5 shadow-[2px_2px_0_#2B2623]"
              >
                <div>
                  <p className="font-mono-code text-xs font-bold text-[#B52635]">
                    {ticket.id} • {ticket.stampLabel}
                  </p>
                  <p className="font-mono-code text-xs text-[#594F49]">{ticket.brokenPath}</p>
                </div>
                <span className="font-mono-code rounded bg-[#2B2623] px-2 py-0.5 text-[10px] font-bold text-[#F4C95D]">
                  #{formatOdometer(ticket.visitNumber)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Historical Surviving Dispatches */}
      <section aria-label={copy.historicalHeading} className="mt-8">
        <div className="flex items-center gap-2 font-mono-code text-xs font-bold tracking-wider text-[#594F49] uppercase">
          <FileText className="h-3.5 w-3.5 text-[#D93848]" aria-hidden="true" />
          <span>{copy.historicalHeading}</span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-5 md:grid-cols-2">
          {SURVIVING_DISPATCHES.map((entry) => (
            <article
              key={entry.id}
              className="desk-lined-paper rounded-xl border-2 border-[#2B2623] bg-[#FFF8E1] p-5 shadow-[4px_4px_0_#2B2623]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-code inline-flex items-center gap-1.5 text-xs font-bold text-[#2B2623]">
                  <FileText className="h-3.5 w-3.5 text-[#D93848]" aria-hidden="true" />
                  {entry.id}
                </span>
                <span className="font-mono-code rounded border border-[#D93848] bg-[#D93848]/10 px-2 py-0.5 text-[11px] font-bold text-[#B52635]">
                  {entry.status}
                </span>
              </div>

              <p className="font-hand mt-3 text-2xl font-bold text-[#D93848]">
                {entry.addressedTo}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#594F49]">{entry.note}</p>

              <div className="mt-4 flex items-center justify-between border-t border-[#2B2623]/20 pt-3">
                <span className="font-mono-code text-xs text-[#594F49]">
                  {copy.targetPrefix} <strong className="text-[#2B2623]">{entry.forwardedTo}</strong>
                </span>
                <Link
                  href={entry.forwardedTo}
                  className="font-mono-code text-xs font-bold text-[#D93848] underline underline-offset-4 hover:text-[#2B2623]"
                >
                  {copy.openDesk}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

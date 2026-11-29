"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Stamp, Ticket } from "lucide-react";
import { usePostOffice } from "@/components/PostOfficeProvider";
import { readCancellationTickets, type CancellationTicket } from "@/lib/visitorMemory";

const STAMPS = [
  {
    code: "04¢",
    series: "SERIES I • 1924",
    title: "Four-Leaf Clover Postmark",
    caption: "Issued for travellers who wander past the last fencepost.",
    motif: "clover",
  },
  {
    code: "10¢",
    series: "SERIES II • 1931",
    title: "Paper Glider Express",
    caption: "Folded from butter-yellow ledger sheets at dawn.",
    motif: "glider",
  },
  {
    code: "25¢",
    series: "SERIES III • 1948",
    title: "Strawberry Wax Seal",
    caption: "Pressed twice over returned counter-404 letters.",
    motif: "seal",
  },
  {
    code: "40¢",
    series: "SERIES IV • 1962",
    title: "Porch Lantern Night Mail",
    caption: "Guides stray envelopes safely back to Main Office.",
    motif: "lantern",
  },
] as const;

function StampIllustration({ motif }: { motif: (typeof STAMPS)[number]["motif"] }) {
  if (motif === "clover") {
    return (
      <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
        <circle cx="36" cy="36" r="28" stroke="#D93848" strokeWidth="2" strokeDasharray="4 3" />
        <path
          d="M36 33C36 25 30 19 23.5 19C18.5 19 15 23 15 27.5C15 33 20 36 27 35C20 36 15 39 15 44.5C15 49 18.5 53 23.5 53C30 53 36 47 36 39C36 47 42 53 48.5 53C53.5 53 57 49 57 44.5C57 39 52 36 45 35C52 36 57 33 57 27.5C57 23 53.5 19 48.5 19C42 19 36 25 36 33Z"
          fill="#FDF3D0"
          stroke="#2B2623"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M36 40V58" stroke="#2B2623" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (motif === "glider") {
    return (
      <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
        <path
          d="M12 38L58 18L44 54L32 42L12 38Z"
          fill="#FDF3D0"
          stroke="#2B2623"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M58 18L32 42" stroke="#D93848" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M14 52C21 52 25 49 29 45" stroke="#D93848" strokeWidth="2" strokeDasharray="3 3" strokeLinecap="round" />
      </svg>
    );
  }
  if (motif === "seal") {
    return (
      <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
        <circle cx="36" cy="36" r="22" fill="#D93848" stroke="#2B2623" strokeWidth="2.4" />
        <circle cx="36" cy="36" r="15" stroke="#FFF8E1" strokeWidth="2" strokeDasharray="3 2" />
        <path
          d="M29 36L34 41L44 30"
          stroke="#FFF8E1"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
      <path d="M26 22H46L50 48H22L26 22Z" fill="#FDF3D0" stroke="#2B2623" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M30 22C30 16 42 16 42 22" stroke="#2B2623" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="36" cy="35" r="6" fill="#D93848" />
      <path d="M20 53H52" stroke="#2B2623" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export default function StampsPage() {
  const { locale, t } = usePostOffice();
  const [mounted, setMounted] = useState(false);
  const [tickets, setTickets] = useState<CancellationTicket[]>([]);

  useEffect(() => {
    setMounted(true);
    setTickets(readCancellationTickets());
  }, []);

  const heading =
    locale === "hi"
      ? "डाक टिकट संग्रह"
      : locale === "gu"
        ? "ટપાલ ટિકિટ સંગ્રહ"
        : "Commemorative Stamp Cabinet";

  const ticketsHeading =
    locale === "hi"
      ? "बचाव शूट से मिले क्लोवर टिकट"
      : locale === "gu"
        ? "બચાવ શૂટમાંથી મળેલી ક્લોવર ટિકિટ"
        : "Punched Clover Cancellation Tickets";

  const emptyTicketsNote =
    locale === "hi"
      ? "अभी कोई टिकट नहीं सहेजा गया। किसी टूटे पते (/moon-cheese) पर जाकर लिफ़ाफ़े पर मुहर लगाएँ।"
      : locale === "gu"
        ? "હજી સુધી કોઈ ટિકિટ નથી. કોઈ ખોટા સરનામે (/moon-cheese) જઈને પરબીડિયા પર સ્ટેમ્પ લગાવો."
        : "No cancellation tickets punched yet. Visit a broken address such as /moon-cheese, stamp the envelope, and drop it into the Rescue Chute.";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono-code inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#D93848] uppercase">
            <Stamp className="h-4 w-4" aria-hidden="true" />
            <span>COUNTER CL-108 • STAMP CABINET</span>
          </span>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#2B2623] sm:text-4xl">
            {heading}
          </h1>
        </div>

        <Link
          href="/"
          className="tactile-btn inline-flex min-h-[44px] items-center gap-2 rounded-lg border-2 border-[#2B2623] bg-[#FDF3D0] px-4 py-2 text-sm font-bold text-[#2B2623] shadow-[3px_3px_0_#2B2623]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.stampMainBtn}</span>
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {STAMPS.map((item) => (
          <article
            key={item.title}
            className="stamp-scalloped rounded-md bg-[#FFF8E1]"
          >
            <div className="flex flex-col justify-between rounded border-2 border-[#2B2623] bg-[#FFF8E1] p-5">
              <div className="flex items-center justify-between gap-2 border-b border-dashed border-[#2B2623]/25 pb-3">
                <span className="font-mono-code text-xs font-bold tracking-wider text-[#594F49]">
                  {item.series}
                </span>
                <span className="font-mono-code rounded bg-[#D93848] px-2.5 py-0.5 text-xs font-bold text-[#FFF8E1]">
                  {item.code}
                </span>
              </div>

              <div className="my-5 flex items-center gap-5">
                <div className="shrink-0 rounded-lg border border-[#2B2623]/20 bg-[#FDF3D0] p-3">
                  <StampIllustration motif={item.motif} />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#2B2623]">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#594F49]">
                    {item.caption}
                  </p>
                </div>
              </div>

              <div className="font-mono-code text-[11px] font-semibold tracking-wider text-[#D93848]">
                CLOVER LANE POSTAL PRESS • STRAWBERRY INK PROOF
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Saved Collectible Clover Cancellation Tickets from Counter 404 */}
      <section
        aria-label={ticketsHeading}
        className="mt-10 rounded-xl border-2 border-[#2B2623] bg-[#FDF3D0] p-6 shadow-[4px_4px_0_#2B2623]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#2B2623]/25 pb-3">
          <div className="flex items-center gap-2">
            <Ticket className="h-5 w-5 text-[#D93848]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-[#2B2623]">
              {ticketsHeading}
            </h2>
          </div>
          <span className="font-mono-code rounded bg-[#2B2623] px-2.5 py-1 text-xs font-bold text-[#FFF8E1]">
            {mounted ? `${tickets.length} ${t.stampSavedUnit}` : `0 ${t.stampSavedUnit}`}
          </span>
        </div>

        {mounted && tickets.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tickets.map((ticket) => (
              <div
                key={ticket.id}
                className="flex flex-col justify-between rounded-lg border-2 border-[#2B2623] bg-[#FFF8E1] p-4 shadow-[2px_2px_0_#2B2623]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code text-[11px] font-bold text-[#D93848]">
                    {ticket.stampLabel}
                  </span>
                  <span className="font-mono-code rounded border border-[#2B2623]/30 bg-[#FDF3D0] px-1.5 py-0.5 text-[10px] font-semibold text-[#2B2623]">
                    #{String(ticket.visitNumber).padStart(3, "0")}
                  </span>
                </div>
                <p className="font-hand mt-2 break-all text-2xl font-bold text-[#2B2623]">
                  {ticket.brokenPath}
                </p>
                <div className="font-mono-code mt-3 flex items-center justify-between border-t border-dashed border-[#2B2623]/20 pt-2 text-[10px] text-[#594F49]">
                  <span>{ticket.id}</span>
                  <span>COUNTER 404</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-dashed border-[#2B2623]/30 bg-[#FFF8E1] p-4">
            <p className="text-sm text-[#594F49]">{emptyTicketsNote}</p>
            <Link
              href="/moon-cheese"
              className="tactile-btn inline-flex items-center gap-1.5 rounded-md border-2 border-[#2B2623] bg-[#D93848] px-3.5 py-2 text-xs font-bold text-[#FFF8E1] shadow-[2px_2px_0_#2B2623]"
            >
              <span>{t.stampTestBtn}</span>
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

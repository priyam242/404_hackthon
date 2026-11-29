"use client";

import Link from "next/link";
import { ArrowLeft, BookOpen, FileText } from "lucide-react";
import { usePostOffice } from "@/components/PostOfficeProvider";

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

export default function ArchivePage() {
  const { locale } = usePostOffice();

  const heading =
    locale === "hi"
      ? "गुमशुदा पत्र बही"
      : locale === "gu"
        ? "ખોવાયેલા પત્રોની નોંધવહી"
        : "Dead-Letter Ledger";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono-code inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#D93848] uppercase">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>COUNTER PPL-042 • ARCHIVE</span>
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
          <span>Main Post Office</span>
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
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
                Target: <strong className="text-[#2B2623]">{entry.forwardedTo}</strong>
              </span>
              <Link
                href={entry.forwardedTo}
                className="font-mono-code text-xs font-bold text-[#D93848] underline underline-offset-4 hover:text-[#2B2623]"
              >
                Open Desk
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

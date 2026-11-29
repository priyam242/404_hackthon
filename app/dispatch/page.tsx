"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Compass, Search } from "lucide-react";
import { usePostOffice } from "@/components/PostOfficeProvider";
import { searchRoutes } from "@/lib/fuzzyMatch";

export default function DispatchPage() {
  const { locale } = usePostOffice();
  const [query, setQuery] = useState("");

  const matches = useMemo(() => searchRoutes(query), [query]);

  const heading =
    locale === "hi"
      ? "प्रेषण निर्देशिका"
      : locale === "gu"
        ? "રવાનગી નિર્દેશિકા"
        : "Dispatch Directory & Parcel Lookup";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono-code inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#D93848] uppercase">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>COUNTER PPL-204 • DISPATCH</span>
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

      {/* Lookup Tray */}
      <div className="mt-8 rounded-xl border-2 border-[#2B2623] bg-[#FDF3D0] p-5 shadow-[4px_4px_0_#2B2623]">
        <label
          htmlFor="dispatch-lookup-input"
          className="font-mono-code flex items-center gap-2 text-xs font-bold tracking-wider text-[#2B2623] uppercase"
        >
          <Search className="h-4 w-4 text-[#D93848]" aria-hidden="true" />
          <span>Filter Pipal Lane Counters &amp; Parcel Codes</span>
        </label>
        <input
          id="dispatch-lookup-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try: PPL-042, archive, stamp, ledger..."
          className="mt-3 min-h-[44px] w-full rounded-lg border-2 border-[#2B2623] bg-[#FFF8E1] px-4 py-2 text-sm font-medium text-[#2B2623] placeholder:text-[#594F49]/75 focus:outline-2 focus:outline-offset-2 focus:outline-[#D93848]"
        />
      </div>

      <div className="mt-6 space-y-4">
        {matches.map((route) => (
          <div
            key={route.path}
            className="flex flex-col justify-between gap-4 rounded-xl border-2 border-[#2B2623] bg-[#FFF8E1] p-5 shadow-[3px_3px_0_#2B2623] sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-code rounded bg-[#2B2623] px-2 py-0.5 text-xs font-bold text-[#FFF8E1]">
                  {route.code}
                </span>
                <span className="font-mono-code text-sm font-bold text-[#D93848]">
                  {route.path}
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-[#2B2623]">
                {route.title[locale]}
              </h2>
              <p className="text-sm text-[#594F49]">{route.subtitle[locale]}</p>
              <p className="font-hand text-lg text-[#2B2623]">
                Note: {route.deskNote[locale]}
              </p>
            </div>

            <Link
              href={route.path}
              className="tactile-btn inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg border-2 border-[#2B2623] bg-[#D93848] px-4 py-2 text-sm font-bold text-[#FFF8E1] shadow-[2px_2px_0_#2B2623] hover:bg-[#B52635]"
            >
              <span>Visit Counter</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ))}
        {matches.length === 0 && (
          <p className="rounded-xl border-2 border-dashed border-[#2B2623]/30 bg-[#FDF3D0] p-6 text-center text-sm text-[#594F49]">
            No Pipal Lane counter matched that search. Try clearing the filter.
          </p>
        )}
      </div>
    </div>
  );
}

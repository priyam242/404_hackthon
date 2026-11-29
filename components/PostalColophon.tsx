"use client";

import Link from "next/link";
import { usePostOffice } from "@/components/PostOfficeProvider";
import type { Locale } from "@/lib/routes";

const COLOPHON_COPY: Record<
  Locale,
  {
    stampTitle: string;
    worldLabel: string;
    worldValue: string;
    creditsLabel: string;
    creditsValue: string;
    disclosureLabel: string;
    disclosureValue: string;
  }
> = {
  en: {
    stampTitle: "PIPAL & STAMP • POSTAL DISTRICT 404",
    worldLabel: "World",
    worldValue: 'Cute — The Pocket Post Office ("Pipal & Stamp — Counter 404")',
    creditsLabel: "Open-Source & Craft",
    creditsValue:
      "Next.js, Tailwind CSS, Lucide Icons, Google Fonts (Fraunces, Caveat, JetBrains Mono), hand-crafted inline SVGs & Web Audio API synthesis, Supabase PostgreSQL.",
    disclosureLabel: "Honest AI Disclosure",
    disclosureValue:
      "Planned & architected with Gemini; code & UI crafted in Google Antigravity IDE during the 24h haX.baby 404 Hackathon sprint.",
  },
  hi: {
    stampTitle: "पीपल और स्टाम्प • डाक जिला 404",
    worldLabel: "दुनिया",
    worldValue: 'प्यारा संसार — पॉकेट पोस्ट ऑफिस ("पीपल और स्टाम्प — काउंटर 404")',
    creditsLabel: "ओपन-सोर्स और शिल्प",
    creditsValue:
      "Next.js, Tailwind CSS, Lucide Icons, Google Fonts (Fraunces, Caveat, JetBrains Mono), हस्त-निर्मित SVG व Web Audio API ध्वनि, Supabase PostgreSQL.",
    disclosureLabel: "ईमानदार AI प्रकटीकरण",
    disclosureValue:
      "Gemini के साथ योजना व वास्तुकला; 24 घंटे की haX.baby 404 हैकाथॉन के दौरान Google Antigravity IDE में कोड व UI निर्मित।",
  },
  gu: {
    stampTitle: "પીપળ અને સ્ટેમ્પ • પોસ્ટલ જિલ્લો 404",
    worldLabel: "દુનિયા",
    worldValue: 'ક્યૂટ — ધ પોકેટ પોસ્ટ ઓફિસ ("પીપળ અને સ્ટેમ્પ — કાઉન્ટર 404")',
    creditsLabel: "ઓપન-સોર્સ અને ક્રાફ્ટ",
    creditsValue:
      "Next.js, Tailwind CSS, Lucide Icons, Google Fonts (Fraunces, Caveat, JetBrains Mono), હાથે બનાવેલા SVG અને Web Audio API ધ્વનિ, Supabase PostgreSQL.",
    disclosureLabel: "પ્રામાણિક AI જાહેરાત",
    disclosureValue:
      "Gemini સાથે આયોજન અને આર્કિટેક્ચર; 24-કલાકની haX.baby 404 હેકાથોન દરમિયાન Google Antigravity IDE માં કોડ અને UI તૈયાર.",
  },
};

export function PostalColophon() {
  const { locale } = usePostOffice();
  const copy = COLOPHON_COPY[locale];

  return (
    <footer className="border-t-2 border-[#2B2623]/25 bg-[#FDF3D0]/85 py-6 text-xs text-[#2B2623]">
      <div className="mx-auto max-w-6xl space-y-3 px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#2B2623]/25 pb-2.5">
          <span className="font-mono-code font-bold tracking-wider text-[#2B2623]">
            {copy.stampTitle}
          </span>
          <nav aria-label="Footer counter quick links" className="flex flex-wrap items-center gap-3 font-mono-code text-[11px] font-bold">
            <Link href="/" className="text-[#B52635] underline decoration-dotted underline-offset-4 hover:text-[#2B2623]">
              /
            </Link>
            <Link href="/archive" className="text-[#B52635] underline decoration-dotted underline-offset-4 hover:text-[#2B2623]">
              /archive
            </Link>
            <Link href="/stamps" className="text-[#B52635] underline decoration-dotted underline-offset-4 hover:text-[#2B2623]">
              /stamps
            </Link>
            <Link href="/dispatch" className="text-[#B52635] underline decoration-dotted underline-offset-4 hover:text-[#2B2623]">
              /dispatch
            </Link>
          </nav>
        </div>

        <dl className="grid grid-cols-1 gap-2.5 text-[12px] leading-relaxed text-[#433B36] md:grid-cols-3">
          <div>
            <dt className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#B52635]">
              {copy.worldLabel}
            </dt>
            <dd className="mt-0.5 font-medium text-[#2B2623]">{copy.worldValue}</dd>
          </div>
          <div>
            <dt className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#B52635]">
              {copy.creditsLabel}
            </dt>
            <dd className="mt-0.5">{copy.creditsValue}</dd>
          </div>
          <div>
            <dt className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#B52635]">
              {copy.disclosureLabel}
            </dt>
            <dd className="mt-0.5">{copy.disclosureValue}</dd>
          </div>
        </dl>
      </div>
    </footer>
  );
}

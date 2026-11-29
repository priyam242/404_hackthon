"use client";

import { useState } from "react";
import type { Locale } from "@/lib/routes";
import { formatOdometer } from "@/lib/visitorMemory";
import { Award, Check, Copy, KeyRound, Lock, Printer, Sparkles } from "lucide-react";

interface SecretBrassDrawerProps {
  locale: Locale;
  unlocked: boolean;
  visitCount: number;
  currentPath: string;
}

interface CuriosityCard {
  id: string;
  stampCode: string;
  to: Record<Locale, string>;
  frontTag: Record<Locale, string>;
  backNote: Record<Locale, string>;
  postmark: string;
}

const CURIOSITY_CARDS: CuriosityCard[] = [
  {
    id: "cloud-lighthouse",
    stampCode: "CL-01",
    postmark: "FOG ARCHIVE",
    to: {
      en: "The Cloud Lighthouse",
      hi: "बादलों का प्रकाशस्तंभ",
      gu: "વાદળોનું દીવાદાંડી ઘર",
    },
    frontTag: {
      en: "Keeper of Nimbus Lantern #7",
      hi: "बादल लालटेन #7 के रखवाले",
      gu: "વાદળ ફાનસ #7 ના રખેવાળ",
    },
    backNote: {
      en: "Delivered at sunrise by sparrow relay: keep the upper lantern lit so wayward browsers find Clover Lane before tea cools.",
      hi: "भोर में गौरैया डाक से संदेश: ऊपर वाली लालटेन जलाए रखें ताकि भटके यात्री चाय ठंडी होने से पहले क्लोवर लेन पहुँच जाएँ।",
      gu: "સવારે ચકલી ટપાલથી સંદેશ: ઉપરનું ફાનસ ચાલુ રાખજો જેથી ભૂલા પડેલા મુસાફરો ચા ઠંડી થાય તે પહેલાં ક્લોવર લેન પહોંચે.",
    },
  },
  {
    id: "platform-404",
    stampCode: "CL-02",
    postmark: "MIDNIGHT RAIL",
    to: {
      en: "Platform 404¾",
      hi: "प्लेटफ़ॉर्म 404¾",
      gu: "પ્લેટફોર્મ 404¾",
    },
    frontTag: {
      en: "Night Express Lost Luggage",
      hi: "रात्रि एक्सप्रेस खोया सामान",
      gu: "રાત્રિ એક્સપ્રેસ ખોવાયેલ સામાન",
    },
    backNote: {
      en: "One brass compass, two mistyped bookmarks, and a tin of mints still waiting near the ticket window.",
      hi: "एक पीतल का कंपास, दो गलत टाइप किए बुकमार्क और पुदीने की डिबिया अभी भी टिकट खिड़की पर प्रतीक्षा में हैं।",
      gu: "એક પિત્તળનો હોકાયંત્ર, બે ખોટા બુકમાર્ક અને મીઠાઈનો ડબ્બો હજી પણ ટિકિટ બારી પાસે રાહ જુએ છે.",
    },
  },
  {
    id: "owl-tea",
    stampCode: "CL-03",
    postmark: "HOLLOW OAK",
    to: {
      en: "Tea for Three Owls",
      hi: "तीन उल्लुओं की चाय पार्टी",
      gu: "ત્રણ ઘુવડની ચા પાર્ટી",
    },
    frontTag: {
      en: "Belfry Mezzanine, Third Branch",
      hi: "घंटाघर की तीसरी डाल",
      gu: "ઘંટડી ટાવરની ત્રીજી ડાળી",
    },
    backNote: {
      en: "RSVP returned unopened: owls were asleep during daylight hours. Left honey biscuits on the windowsill instead.",
      hi: "निमंत्रण वापस आया: दिन में तीनों उल्लू सो रहे थे। खिड़की पर शहद वाले बिस्कुट छोड़ आए हैं।",
      gu: "આમંત્રણ પાછું આવ્યું: દિવસે ત્રણેય ઘુવડ ઊંઘતા હતા. બારી પર મધના બિસ્કિટ મૂકી દીધા છે.",
    },
  },
  {
    id: "clover-greenhouse",
    stampCode: "CL-04",
    postmark: "BOTANIC SORT",
    to: {
      en: "Four-Leaf Conservatory",
      hi: "चौपत्ती ग्रीनहाउस",
      gu: "ચાર-પાંદડા ગ્રીનહાઉસ",
    },
    frontTag: {
      en: "Box 404, Glasshouse East",
      hi: "बॉक्स 404, पूर्वी काँचघर",
      gu: "બોક્સ 404, પૂર્વ કાચઘર",
    },
    backNote: {
      en: "Packet of pressed lucky clovers pressed neatly beside every traveler who found our secret drawer.",
      hi: "गुप्त दराज़ खोजने वाले हर यात्री के लिए चार-पत्ती तिपतिया घास का एक सौभाग्य पत्र यहाँ सहेजा गया है।",
      gu: "ગુપ્ત ખાનું શોધનાર દરેક મુસાફર માટે ચાર પાંદડાવાળી ક્લોવરની શુભેચ્છા ચિઠ્ઠી અહીં સાચવી છે.",
    },
  },
];

const DRAWER_COPY: Record<
  Locale,
  {
    lockedLabel: string;
    lockedHint: string;
    openTitle: string;
    openSubtitle: string;
    flipPrompt: string;
    frontSide: string;
    backSide: string;
    passTitle: string;
    passSubtitle: string;
    copyPass: string;
    copiedPass: string;
    printPass: string;
  }
> = {
  en: {
    lockedLabel: "Secret Midnight Brass Drawer (Locked)",
    lockedHint: "Curious? Tap Chip's red cap 3 times, type 404, or return 3 times.",
    openTitle: "Secret Midnight Dead-Letter Drawer",
    openSubtitle: "Four Unsent Curiosities rescued from Clover Lane's locked brass compartment. Click any card to flip.",
    flipPrompt: "Click card to flip",
    frontSide: "Front Address",
    backSide: "Flipped Message",
    passTitle: "Honorary Deputy Postmaster Souvenir Pass",
    passSubtitle: "Official Clover & Stamp Counter 404 keepsake",
    copyPass: "Copy Pass",
    copiedPass: "Copied",
    printPass: "Print Pass",
  },
  hi: {
    lockedLabel: "गुप्त मध्यरात्रि पीतल दराज़ (तालाबंद)",
    lockedHint: "जिज्ञासु हैं? चिप की लाल टोपी 3 बार टैप करें, 404 टाइप करें, या 3 बार वापस आएँ।",
    openTitle: "गुप्त मध्यरात्रि डेड-लेटर दराज़",
    openSubtitle: "क्लोवर लेन की पीतल दराज़ से मिली 4 अनभेजी रोचक चिट्ठियाँ। पलटने के लिए कार्ड पर क्लिक करें।",
    flipPrompt: "पलटने के लिए क्लिक करें",
    frontSide: "आगे का पता",
    backSide: "पलटा संदेश",
    passTitle: "मानद डिप्टी पोस्टमास्टर स्मृति पास",
    passSubtitle: "आधिकारिक क्लोवर एंड स्टाम्प काउंटर 404 स्मारिका",
    copyPass: "पास कॉपी करें",
    copiedPass: "कॉपी हुआ",
    printPass: "प्रिंट करें",
  },
  gu: {
    lockedLabel: "ગુપ્ત મધરાત પિત્તળ ખાનું (બંધ)",
    lockedHint: "રસ છે? ચિપની લાલ ટોપી પર 3 વાર ટૅપ કરો, 404 ટાઇપ કરો, અથવા 3 વાર પાછા આવો.",
    openTitle: "ગુપ્ત મધરાત ડેડ-લેટર ખાનું",
    openSubtitle: "ક્લોવર લેનના બંધ પિત્તળ ખાનામાંથી મળેલા 4 અણમોકલ્યા પત્રો. પલટાવવા કાર્ડ પર ક્લિક કરો.",
    flipPrompt: "પલટાવવા ક્લિક કરો",
    frontSide: "આગળનું સરનામું",
    backSide: "અંદરનો સંદેશ",
    passTitle: "માનદ ડેપ્યુટી પોસ્ટમાસ્ટર સ્મૃતિ પાસ",
    passSubtitle: "સત્તાવાર ક્લોવર અને સ્ટેમ્પ કાઉન્ટર 404 પાસ",
    copyPass: "પાસ કૉપિ કરો",
    copiedPass: "કૉપિ થયું",
    printPass: "પ્રિન્ટ કરો",
  },
};

export function SecretBrassDrawer({
  locale,
  unlocked,
  visitCount,
  currentPath,
}: SecretBrassDrawerProps) {
  const copy = DRAWER_COPY[locale];
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  const toggleCard = (id: string) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("post404:sfx", { detail: { type: "flip" } }));
    }
  };

  const passSerial = `DEPUTY-${formatOdometer(visitCount || 1)}-404`;
  const passText = `CLOVER & STAMP — COUNTER 404\n${copy.passTitle}\nSerial: ${passSerial} | Last Detour: ${currentPath}`;

  const handleCopyPass = async () => {
    try {
      await navigator.clipboard.writeText(passText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handlePrintPass = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  if (!unlocked) {
    return (
      <section
        aria-label={copy.lockedLabel}
        className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#2B2623]/30 bg-[#FDF3D0]/85 px-4 py-3 text-xs text-[#594F49]"
      >
        <div className="flex items-center gap-2 font-semibold text-[#2B2623]">
          <Lock className="h-4 w-4 text-[#9E7316]" aria-hidden="true" />
          <span>{copy.lockedLabel}</span>
        </div>
        <p className="font-mono-code text-[11px]">{copy.lockedHint}</p>
      </section>
    );
  }

  return (
    <section
      aria-label={copy.openTitle}
      className="mt-6 rounded-xl border-2 border-[#2B2623] bg-[#FDF3D0] p-5 shadow-[4px_4px_0_#2B2623]"
    >
      {/* Brass Drawer Pull Handle Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#2B2623]/20 pb-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#9E7316] bg-[#F7DF9C] px-2.5 py-0.5 text-[11px] font-bold text-[#2B2623]">
            <KeyRound className="h-3.5 w-3.5 text-[#9E7316]" aria-hidden="true" />
            <span>BRASS COMPARTMENT 404</span>
          </div>
          <h2 className="font-display mt-2 text-xl font-bold text-[#2B2623]">
            {copy.openTitle}
          </h2>
          <p className="mt-1 text-sm text-[#594F49]">{copy.openSubtitle}</p>
        </div>

        <div
          aria-hidden="true"
          className="flex h-8 w-24 items-center justify-center rounded-full border-2 border-[#2B2623] bg-[#F4C95D] shadow-[0_2px_0_#2B2623]"
        >
          <span className="h-2 w-12 rounded-full bg-[#2B2623]/25" />
        </div>
      </div>

      {/* 4 Miniature Unsent Curiosities Postcards */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {CURIOSITY_CARDS.map((card) => {
          const isFlipped = Boolean(flippedIds[card.id]);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => toggleCard(card.id)}
              aria-pressed={isFlipped}
              className={`group flex min-h-[152px] flex-col justify-between rounded-lg border-2 border-[#2B2623] p-3.5 text-left transition-transform duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D93848] ${
                isFlipped
                  ? "bg-[#2B2623] text-[#FFF8E1] shadow-[3px_3px_0_#D93848]"
                  : "bg-[#FFF8E1] text-[#2B2623] shadow-[3px_3px_0_#2B2623]"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[10px]">
                <span
                  className={`font-mono-code rounded border px-1.5 py-0.5 font-bold ${
                    isFlipped
                      ? "border-[#F4C95D]/50 text-[#F4C95D]"
                      : "border-[#D93848]/40 text-[#D93848]"
                  }`}
                >
                  {card.stampCode} • {card.postmark}
                </span>
                <Sparkles
                  className={`h-3.5 w-3.5 ${isFlipped ? "text-[#F4C95D]" : "text-[#D93848]"}`}
                  aria-hidden="true"
                />
              </div>

              {!isFlipped ? (
                <div className="my-2">
                  <p className="font-display text-sm font-bold text-[#2B2623]">
                    {card.to[locale]}
                  </p>
                  <p className="font-hand mt-1 text-base text-[#594F49]">
                    {card.frontTag[locale]}
                  </p>
                </div>
              ) : (
                <p className="my-2 text-xs leading-relaxed text-[#FFF8E1]">
                  {card.backNote[locale]}
                </p>
              )}

              <span
                className={`font-mono-code text-[10px] font-semibold ${
                  isFlipped ? "text-[#F4C95D]" : "text-[#594F49]"
                }`}
              >
                {isFlipped ? copy.backSide : `${copy.frontSide} • ${copy.flipPrompt}`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Deputy Postmaster Souvenir Pass */}
      <div className="mt-5 flex flex-col justify-between gap-3 rounded-lg border-2 border-[#2B2623] bg-[#FFF8E1] p-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#2B2623] bg-[#F4C95D] text-[#2B2623]">
            <Award className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-[#2B2623]">{copy.passTitle}</p>
            <p className="text-xs text-[#594F49]">{copy.passSubtitle}</p>
            <p className="font-mono-code mt-1 text-[11px] font-semibold text-[#D93848]">
              {passSerial} • {currentPath}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={handleCopyPass}
            className="tactile-btn inline-flex items-center gap-1.5 rounded-md border-2 border-[#2B2623] bg-[#FDF3D0] px-3 py-1.5 text-xs font-bold text-[#2B2623] shadow-[2px_2px_0_#2B2623] hover:bg-[#FFF8E1]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#D93848]" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copied ? copy.copiedPass : copy.copyPass}</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPass}
            className="tactile-btn inline-flex items-center gap-1.5 rounded-md border-2 border-[#2B2623] bg-[#D93848] px-3 py-1.5 text-xs font-bold text-[#FFF8E1] shadow-[2px_2px_0_#2B2623] hover:bg-[#B52635]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.printPass}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/lib/routes";
import type { PostcardRecord, StampStyle } from "@/app/api/postcards/route";
import { emitPostSfx } from "@/lib/soundEngine";
import { Pin, RefreshCw, Send } from "lucide-react";

interface CorkboardGuestbookProps {
  locale: Locale;
  currentPath: string;
}

interface BoardCopy {
  eyebrow: string;
  heading: string;
  subtitle: string;
  authorLabel: string;
  authorPlaceholder: string;
  messageLabel: string;
  messagePlaceholder: string;
  stampLabel: string;
  submitBtn: string;
  submittingBtn: string;
  pinnedSuccess: string;
  loadingNotes: string;
  emptyBoard: string;
  liveLedgersTag: string;
  localFallbackTag: string;
  refreshBtn: string;
  missingFields: string;
  genericError: string;
  offlineError: string;
  stamps: Record<StampStyle, string>;
  justNow: string;
  minsAgo: string;
  hoursAgo: string;
  daysAgo: string;
}

const BOARD_COPY: Record<Locale, BoardCopy> = {
  en: {
    eyebrow: "CORKBOARD OF THE LOST • LIVE GUESTBOOK",
    heading: "Pin a Postcard for Fellow Lost Travellers",
    subtitle: "Leave a short pencilled hello from your detour — pinned live to Counter 404’s desk corkboard.",
    authorLabel: "Your Name / Handle",
    authorPlaceholder: "e.g. Sparrow Tea",
    messageLabel: "Short Note (140 chars max)",
    messagePlaceholder: "Visited /chai-detour looking for biscuits, found Postmaster Chip instead.",
    stampLabel: "Stamp Ink",
    submitBtn: "Pin to Corkboard",
    submittingBtn: "Pinning...",
    pinnedSuccess: "Pinned cleanly to the Pipal Lane corkboard.",
    loadingNotes: "Collecting pinned postcards from the brass board...",
    emptyBoard: "No postcards pinned yet — be the first traveller to pin one!",
    liveLedgersTag: "LIVE SUPABASE LEDGER",
    localFallbackTag: "LOCAL DESK LEDGER",
    refreshBtn: "Refresh",
    missingFields: "Please enter both your name and a short postcard note.",
    genericError: "Could not pin postcard right now.",
    offlineError: "Network offline — reconnect to pin postcards to the live board.",
    stamps: {
      strawberry: "Strawberry Ink",
      brass: "Brass Seal",
      clover: "Pipal Mint",
    },
    justNow: "just now",
    minsAgo: "m ago",
    hoursAgo: "h ago",
    daysAgo: "d ago",
  },
  hi: {
    eyebrow: "भटके यात्रियों का कॉर्कबोर्ड • लाइव अतिथि पुस्तिका",
    heading: "अन्य यात्रियों के लिए एक पोस्टकार्ड पिन करें",
    subtitle: "अपने इस अनचाहे मोड़ से एक छोटा संदेश लिखें — यह सीधे काउंटर 404 के कॉर्कबोर्ड पर लगेगा।",
    authorLabel: "आपका नाम",
    authorPlaceholder: "जैसे: गौरैया चायवाला",
    messageLabel: "छोटा संदेश (अधिकतम 140 अक्षर)",
    messagePlaceholder: "/chai-detour पर बिस्कुट खोजने आया था, पोस्टमास्टर चिप मिल गए।",
    stampLabel: "मुहर का रंग",
    submitBtn: "बोर्ड पर पिन करें",
    submittingBtn: "पिन हो रहा है...",
    pinnedSuccess: "पीपल लेन कॉर्कबोर्ड पर सफलतापूर्वक पिन हो गया।",
    loadingNotes: "कॉर्कबोर्ड से ताज़ा पोस्टकार्ड मंगाए जा रहे हैं...",
    emptyBoard: "अभी कोई पोस्टकार्ड नहीं लगा — सबसे पहले अपना संदेश पिन करें!",
    liveLedgersTag: "लाइव सुपाबेस बही",
    localFallbackTag: "स्थानीय डेस्क बही",
    refreshBtn: "ताज़ा करें",
    missingFields: "कृपया अपना नाम और एक छोटा संदेश लिखें।",
    genericError: "अभी पोस्टकार्ड पिन नहीं हो सका।",
    offlineError: "नेटवर्क ऑफ़लाइन है — लाइव बोर्ड पर पिन करने के लिए दोबारा जुड़ें।",
    stamps: {
      strawberry: "स्ट्रॉबेरी स्याही",
      brass: "पीतल मुहर",
      clover: "पीपल मिंट",
    },
    justNow: "अभी-अभी",
    minsAgo: "मि पहले",
    hoursAgo: "घं पहले",
    daysAgo: "दि पहले",
  },
  gu: {
    eyebrow: "ભૂલા પડેલા મુસાફરોનું કોર્કબોર્ડ • લાઇવ મહેમાન નોંધ",
    heading: "બીજા મુસાફરો માટે એક પોસ્ટકાર્ડ પિન કરો",
    subtitle: "તમારા આ અણધાર્યા વળાંક પરથી નાનકડો સંદેશ લખો — તે સીધો કાઉન્ટર 404 ના બોર્ડ પર લાગશે.",
    authorLabel: "તમારું નામ",
    authorPlaceholder: "દા.ત. ચકલી ચા-પ્રેમી",
    messageLabel: "ટૂંકો સંદેશ (મહત્તમ 140 અક્ષર)",
    messagePlaceholder: "/chai-detour પર બિસ્કિટ શોધવા આવ્યો હતો, પોસ્ટમાસ્ટર ચિપ મળી ગયા.",
    stampLabel: "સ્ટેમ્પની શાહી",
    submitBtn: "બોર્ડ પર પિન કરો",
    submittingBtn: "પિન થઈ રહ્યું છે...",
    pinnedSuccess: "પીપળ લેન કોર્કબોર્ડ પર સફળતાપૂર્વક પિન થઈ ગયું.",
    loadingNotes: "કોર્કબોર્ડ પરથી તાજા પોસ્ટકાર્ડ લાવી રહ્યા છીએ...",
    emptyBoard: "હજી કોઈ પોસ્ટકાર્ડ નથી — સૌથી પહેલા તમારો સંદેશ પિન કરો!",
    liveLedgersTag: "લાઇવ સુપાબેઝ નોંધ",
    localFallbackTag: "સ્થાનિક ડેસ્ક નોંધ",
    refreshBtn: "તાજું કરો",
    missingFields: "કૃપા કરીને તમારું નામ અને નાનકડો સંદેશ લખો.",
    genericError: "હમણાં પોસ્ટકાર્ડ પિન થઈ શક્યું નથી.",
    offlineError: "નેટવર્ક ઑફલાઇન છે — લાઇવ બોર્ડ પર પિન કરવા માટે ફરીથી જોડાઓ.",
    stamps: {
      strawberry: "સ્ટ્રોબેરી શાહી",
      brass: "પિત્તળ સીલ",
      clover: "પીપળ મિન્ટ",
    },
    justNow: "હમણાં જ",
    minsAgo: "મિ પહેલાં",
    hoursAgo: "ક પહેલાં",
    daysAgo: "દિ પહેલાં",
  },
};

function formatRelativeTime(isoString: string, copy: BoardCopy): string {
  const ts = Date.parse(isoString);
  if (!Number.isFinite(ts)) return copy.justNow;
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return copy.justNow;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}${copy.minsAgo}`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}${copy.hoursAgo}`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}${copy.daysAgo}`;
}

function getCardPalette(style: StampStyle): {
  cardBg: string;
  badgeClass: string;
  pinColor: string;
} {
  if (style === "clover") {
    return {
      cardBg: "bg-[#E6F4EA]",
      badgeClass: "border-[#2E6F4E]/40 bg-[#FFF8E1] text-[#1F4F37]",
      pinColor: "text-[#2E6F4E]",
    };
  }
  if (style === "brass") {
    return {
      cardBg: "bg-[#F9E7B2]",
      badgeClass: "border-[#9E7316]/50 bg-[#FFF8E1] text-[#6E4D08]",
      pinColor: "text-[#9E7316]",
    };
  }
  return {
    cardBg: "bg-[#FFF8E1]",
    badgeClass: "border-[#D93848]/40 bg-[#FDF3D0] text-[#B52635]",
    pinColor: "text-[#D93848]",
  };
}

export function CorkboardGuestbook({ locale, currentPath }: CorkboardGuestbookProps) {
  const copy = BOARD_COPY[locale];
  const [mounted, setMounted] = useState(false);
  const [postcards, setPostcards] = useState<PostcardRecord[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [source, setSource] = useState<"supabase" | "fallback">("supabase");
  const [loading, setLoading] = useState(true);

  const [author, setAuthor] = useState("");
  const [message, setMessage] = useState("");
  const [stampStyle, setStampStyle] = useState<StampStyle>("strawberry");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const fetchPostcards = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/postcards", { cache: "no-store" });
      if (!res.ok) {
        setLoading(false);
        return;
      }
      const data = (await res.json()) as {
        postcards?: PostcardRecord[];
        totalCount?: number;
        source?: "supabase" | "fallback";
      };
      if (Array.isArray(data.postcards)) {
        setPostcards(data.postcards);
        setTotalCount(
          typeof data.totalCount === "number" ? data.totalCount : data.postcards.length,
        );
      }
      if (data.source) {
        setSource(data.source);
      }
    } catch {
      // Offline mode keeps any currently loaded postcards cleanly without console errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setMounted(true);
    void fetchPostcards();
  }, [fetchPostcards]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setFeedback(null);

    const trimmedAuthor = author.trim();
    const trimmedMessage = message.trim();
    if (!trimmedAuthor || !trimmedMessage) {
      setFeedback({
        kind: "err",
        text: copy.missingFields,
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/postcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: trimmedAuthor,
          message: trimmedMessage,
          broken_path: currentPath || "/unknown",
          stamp_style: stampStyle,
        }),
      });

      const data = (await res.json()) as {
        postcard?: PostcardRecord;
        source?: "supabase" | "fallback";
        error?: string;
      };

      if (!res.ok) {
        setFeedback({
          kind: "err",
          text: data.error || copy.genericError,
        });
        return;
      }

      if (data.postcard) {
        setPostcards((prev) =>
          [data.postcard!, ...prev.filter((item) => item.id !== data.postcard!.id)].slice(0, 18),
        );
      }
      if (data.source) {
        setSource(data.source);
      }
      setAuthor("");
      setMessage("");
      setFeedback({ kind: "ok", text: copy.pinnedSuccess });
      emitPostSfx("pin");
      void fetchPostcards();
    } catch {
      setFeedback({
        kind: "err",
        text: copy.offlineError,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label={copy.heading}
      data-testid="corkboard-guestbook"
      className="mt-6 rounded-xl border-2 border-[#2B2623] bg-[#FDF3D0] p-5 shadow-[4px_4px_0_#2B2623] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-dashed border-[#2B2623]/20 pb-4">
        <div>
          <span className="font-mono-code inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#B52635] uppercase">
            <Pin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.eyebrow}</span>
          </span>
          <h2 className="font-display mt-1 text-xl font-bold text-[#2B2623] sm:text-2xl">
            {copy.heading}
          </h2>
          <p className="mt-1 text-sm text-[#594F49]">{copy.subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono-code rounded border border-[#2B2623]/40 bg-[#FFF8E1] px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#2B2623]">
            {source === "supabase" ? copy.liveLedgersTag : copy.localFallbackTag}
            {mounted && totalCount !== null ? ` • ${totalCount}` : ""}
          </span>
          <button
            type="button"
            onClick={() => void fetchPostcards()}
            aria-label={copy.refreshBtn}
            className="tactile-btn inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded border-2 border-[#2B2623] bg-[#FFF8E1] px-2.5 py-1 font-mono-code text-[11px] font-bold text-[#2B2623] shadow-[2px_2px_0_#2B2623]"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            <span>{copy.refreshBtn}</span>
          </button>
        </div>
      </div>

      {/* Corkboard Layout: Left Pin Form | Right Tactile Pinned Postcards */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-lg border-2 border-[#2B2623] bg-[#FFF8E1] p-4 shadow-[3px_3px_0_#2B2623] lg:col-span-4"
        >
          <div>
            <label
              htmlFor="guestbook-author"
              className="font-mono-code block text-xs font-bold tracking-wider text-[#2B2623] uppercase"
            >
              {copy.authorLabel}
            </label>
            <input
              id="guestbook-author"
              type="text"
              maxLength={32}
              required
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder={copy.authorPlaceholder}
              className="mt-1 min-h-[42px] w-full rounded-md border-2 border-[#2B2623] bg-[#FDF3D0] px-3 py-2 text-sm font-medium text-[#2B2623] placeholder:text-[#594F49]/70 focus:bg-[#FFF8E1] focus:outline-2 focus:outline-offset-1 focus:outline-[#D93848]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="guestbook-message"
                className="font-mono-code block text-xs font-bold tracking-wider text-[#2B2623] uppercase"
              >
                {copy.messageLabel}
              </label>
              <span className="font-mono-code text-[10px] font-semibold text-[#594F49]">
                {message.length}/140
              </span>
            </div>
            <textarea
              id="guestbook-message"
              rows={3}
              maxLength={140}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={copy.messagePlaceholder}
              className="mt-1 w-full resize-none rounded-md border-2 border-[#2B2623] bg-[#FDF3D0] px-3 py-2 text-sm font-medium text-[#2B2623] placeholder:text-[#594F49]/70 focus:bg-[#FFF8E1] focus:outline-2 focus:outline-offset-1 focus:outline-[#D93848]"
            />
          </div>

          <div>
            <span className="font-mono-code block text-xs font-bold tracking-wider text-[#2B2623] uppercase">
              {copy.stampLabel}
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {(["strawberry", "brass", "clover"] as const).map((style) => {
                const selected = stampStyle === style;
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setStampStyle(style)}
                    aria-pressed={selected}
                    className={`min-h-[36px] cursor-pointer rounded border-2 px-2 py-1 text-[11px] font-bold transition-colors ${
                      selected
                        ? "border-[#2B2623] bg-[#B52635] text-[#FFF8E1]"
                        : "border-[#2B2623]/40 bg-[#FDF3D0] text-[#2B2623] hover:border-[#2B2623]"
                    }`}
                  >
                    {copy.stamps[style]}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            data-testid="guestbook-submit-btn"
            className="tactile-btn inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-[#2B2623] bg-[#B52635] px-4 py-2 text-sm font-bold text-[#FFF8E1] shadow-[3px_3px_0_#2B2623] hover:bg-[#991E2B] disabled:cursor-not-allowed disabled:opacity-65"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? copy.submittingBtn : copy.submitBtn}</span>
          </button>

          {feedback ? (
            <p
              role="status"
              data-testid="guestbook-feedback"
              className={`rounded border px-2.5 py-1.5 text-xs font-semibold ${
                feedback.kind === "ok"
                  ? "border-[#2E6F4E]/40 bg-[#E6F4EA] text-[#1F4F37]"
                  : "border-[#D93848]/40 bg-[#FDF3D0] text-[#B52635]"
              }`}
            >
              {feedback.text}
            </p>
          ) : null}
        </form>

        <div className="lg:col-span-8">
          {loading && postcards.length === 0 ? (
            <div className="flex min-h-[260px] items-center justify-center rounded-lg border-2 border-dashed border-[#2B2623]/30 bg-[#FFF8E1]/60 p-6 text-sm text-[#594F49]">
              {copy.loadingNotes}
            </div>
          ) : postcards.length === 0 ? (
            <div className="flex min-h-[260px] items-center justify-center rounded-lg border-2 border-dashed border-[#2B2623]/30 bg-[#FFF8E1]/60 p-6 text-sm text-[#594F49]">
              {copy.emptyBoard}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {postcards.map((card, index) => {
                const palette = getCardPalette(card.stamp_style);
                const tiltClass =
                  index % 3 === 0
                    ? "-rotate-[0.6deg]"
                    : index % 3 === 1
                      ? "rotate-[0.6deg]"
                      : "";
                return (
                  <article
                    key={card.id}
                    className={`flex flex-col justify-between rounded-lg border-2 border-[#2B2623] p-3.5 shadow-[2px_2px_0_#2B2623] transition-transform hover:rotate-0 ${palette.cardBg} ${tiltClass}`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-display text-sm font-bold text-[#2B2623]">
                          {card.author}
                        </span>
                        <Pin className={`h-4 w-4 shrink-0 ${palette.pinColor}`} aria-hidden="true" />
                      </div>
                      <span
                        className={`font-mono-code mt-1 inline-block max-w-full truncate rounded border px-1.5 py-0.5 text-[10px] font-bold ${palette.badgeClass}`}
                      >
                        {card.broken_path}
                      </span>
                      <p className="mt-2 break-words text-xs leading-relaxed text-[#2B2623]">
                        {card.message}
                      </p>
                    </div>

                    <div className="font-mono-code mt-3 flex items-center justify-between border-t border-dashed border-[#2B2623]/20 pt-2 text-[10px] font-semibold text-[#594F49]">
                      <span>{copy.stamps[card.stamp_style] ?? copy.stamps.strawberry}</span>
                      <span>
                        {mounted ? formatRelativeTime(card.created_at, copy) : copy.justNow}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

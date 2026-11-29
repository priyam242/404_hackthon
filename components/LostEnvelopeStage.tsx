"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/routes";
import {
  hashPathname,
  saveCancellationTicket,
  type CancellationTicket,
  type StampKind,
  type VisitorMemory,
} from "@/lib/visitorMemory";
import { inspectMisroutedParcel } from "@/lib/proceduralInspector";
import type { ChipMood } from "@/components/PostmasterChip";
import { ArrowRight, CheckCircle2, Home, MailOpen, RotateCcw, Stamp, Ticket } from "lucide-react";

interface PlacedStamp {
  id: string;
  kind: StampKind;
  label: string;
  xPct: number;
  yPct: number;
  rotateDeg: number;
}

interface LostEnvelopeStageProps {
  locale: Locale;
  pathname: string;
  mounted: boolean;
  visitCount: number;
  suggestedPath: string | null;
  suggestedTitle: string | null;
  onMoodChange: (mood: ChipMood) => void;
  onTicketPunched: (ticket: CancellationTicket, nextMemory: VisitorMemory) => void;
}

const STAMP_OPTIONS: Array<{
  kind: StampKind;
  inkText: string;
  label: Record<Locale, string>;
}> = [
  {
    kind: "RETURN_TO_SENDER",
    inkText: "RETURN TO SENDER",
    label: {
      en: "Return to Sender",
      hi: "प्रेषक को लौटाएँ",
      gu: "મોકલનારને પરત",
    },
  },
  {
    kind: "NO_SUCH_CHIMNEY",
    inkText: "NO SUCH CHIMNEY",
    label: {
      en: "No Such Chimney",
      hi: "ऐसी कोई चिमनी नहीं",
      gu: "આવું સરનામું નથી",
    },
  },
  {
    kind: "MISROUTED_BY_WIND",
    inkText: "MISROUTED BY WIND",
    label: {
      en: "Misrouted by Wind",
      hi: "तेज़ हवा से भटका",
      gu: "પવનથી ભટકાયું",
    },
  },
];

const STAGE_COPY: Record<
  Locale,
  {
    title: string;
    step1: string;
    step2: string;
    step3: string;
    breakSealBtn: string;
    sealBrokenTag: string;
    inkPadLabel: string;
    tapEnvelopeHint: string;
    keyboardStampBtn: string;
    chuteBtn: string;
    chuteLockedHint: string;
    chuteDoneTitle: string;
    chuteDoneDesc: string;
    ticketBadge: string;
    openSuggested: string;
    walkHome: string;
    resetToy: string;
    inspectorSlipLabel: string;
  }
> = {
  en: {
    title: "Dead-Letter Inspection Desk",
    step1: "1. Break Seal",
    step2: "2. Rubber Stamp",
    step3: "3. Rescue Chute",
    breakSealBtn: "Break Wax Seal & Lift Flap",
    sealBrokenTag: "Flap Open — Inspector Note Slid Out",
    inkPadLabel: "Strawberry Ink Pad — pick a stamp, then click anywhere on the envelope:",
    tapEnvelopeHint: "Click/tap envelope face to thump stamp",
    keyboardStampBtn: "Thump Stamp",
    chuteBtn: "Drop in Rescue Chute",
    chuteLockedHint: "Stamp the envelope at least once to unlock the brass chute",
    chuteDoneTitle: "Envelope Sorted! Pipal Ticket Punched",
    chuteDoneDesc: "Saved to your Stamp Cabinet (/stamps). Choose your quickest route out:",
    ticketBadge: "Cancellation Ticket",
    openSuggested: "Go to Suggested Route",
    walkHome: "Main Post Office (/)",
    resetToy: "Inspect Another Copy",
    inspectorSlipLabel: "Inspector Slip",
  },
  hi: {
    title: "डेड-लेटर जाँच मेज़",
    step1: "1. मोहर तोड़ें",
    step2: "2. रबर स्टाम्प",
    step3: "3. बचाव शूट",
    breakSealBtn: "मोम की मोहर तोड़ें और फ्लैप खोलें",
    sealBrokenTag: "लिफ़ाफ़ा खुला — जाँच पर्ची बाहर आई",
    inkPadLabel: "स्ट्रॉबेरी स्याही पैड — स्टाम्प चुनें और लिफ़ाफ़े पर कहीं भी क्लिक करें:",
    tapEnvelopeHint: "मुहर लगाने के लिए लिफ़ाफ़े पर क्लिक करें",
    keyboardStampBtn: "मुहर लगाएँ",
    chuteBtn: "बचाव शूट में डालें",
    chuteLockedHint: "पीतल शूट खोलने के लिए कम से कम 1 मुहर लगाएँ",
    chuteDoneTitle: "लिफ़ाफ़ा छँट गया! पीपल टिकट पंच हुआ",
    chuteDoneDesc: "आपकी स्टाम्प अलमारी (/stamps) में सहेजा गया। अब सही रास्ता चुनें:",
    ticketBadge: "रद्दीकरण टिकट",
    openSuggested: "सुझाए गए पते पर जाएँ",
    walkHome: "मुख्य डाकघर (/)",
    resetToy: "नया लिफ़ाफ़ा जाँचें",
    inspectorSlipLabel: "इंस्पेक्टर पर्ची",
  },
  gu: {
    title: "ડેડ-લેટર તપાસ ટેબલ",
    step1: "1. સીલ તોડો",
    step2: "2. રબર સ્ટેમ્પ",
    step3: "3. બચાવ શૂટ",
    breakSealBtn: "મીણની સીલ તોડો અને પરબીડિયું ખોલો",
    sealBrokenTag: "પરબીડિયું ખૂલ્યું — તપાસ ચિઠ્ઠી બહાર આવી",
    inkPadLabel: "સ્ટ્રોબેરી શાહી પેડ — સ્ટેમ્પ પસંદ કરો અને પરબીડિયા પર ગમે ત્યાં ક્લિક કરો:",
    tapEnvelopeHint: "સિક્કો મારવા પરબીડિયા પર ક્લિક કરો",
    keyboardStampBtn: "સિક્કો મારો",
    chuteBtn: "બચાવ શૂટમાં મૂકો",
    chuteLockedHint: "પિત્તળ શૂટ ખોલવા માટે ઓછામાં ઓછો 1 સ્ટેમ્પ લગાવો",
    chuteDoneTitle: "પરબીડિયું ગોઠવાયું! પીપળ ટિકિટ પંચ થઈ",
    chuteDoneDesc: "તમારા સ્ટેમ્પ કેબિનેટ (/stamps) માં સાચવેલ છે. હવે સાચો રસ્તો પસંદ કરો:",
    ticketBadge: "કેન્સલેશન ટિકિટ",
    openSuggested: "સૂચવેલા સરનામે જાઓ",
    walkHome: "મુખ્ય પોસ્ટ ઓફિસ (/)",
    resetToy: "ફરી તપાસો",
    inspectorSlipLabel: "ઇન્સ્પેક્ટર ચિઠ્ઠી",
  },
};

function emitPostalSfx(type: "seal" | "stamp" | "chute" | "drawer"): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("post404:sfx", { detail: { type } }));
}

export function LostEnvelopeStage({
  locale,
  pathname,
  mounted,
  visitCount,
  suggestedPath,
  suggestedTitle,
  onMoodChange,
  onTicketPunched,
}: LostEnvelopeStageProps) {
  const copy = STAGE_COPY[locale];
  const [flapOpen, setFlapOpen] = useState(false);
  const [selectedStamp, setSelectedStamp] = useState<StampKind>("RETURN_TO_SENDER");
  const [placedStamps, setPlacedStamps] = useState<PlacedStamp[]>([]);
  const [chuteDropped, setChuteDropped] = useState(false);
  const [punchedTicket, setPunchedTicket] = useState<CancellationTicket | null>(null);
  const [shakeActive, setShakeActive] = useState(false);
  const shakeTimerRef = useRef<number | null>(null);

  const safePath = mounted ? pathname : "/...";
  const excuse = inspectMisroutedParcel(safePath, locale);
  const depthLabel =
    locale === "hi"
      ? `${excuse.depth} स्तर`
      : locale === "gu"
        ? `${excuse.depth} સ્તર`
        : `${excuse.depth} Floor${excuse.depth === 1 ? "" : "s"}`;

  // Reset stage cleanly if client pathname changes within SPA navigation
  useEffect(() => {
    setFlapOpen(false);
    setPlacedStamps([]);
    setChuteDropped(false);
    setPunchedTicket(null);
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
    };
  }, []);

  const triggerMicroShake = useCallback(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    setShakeActive(false);
    window.requestAnimationFrame(() => {
      setShakeActive(true);
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
      shakeTimerRef.current = window.setTimeout(() => {
        setShakeActive(false);
      }, 260);
    });
  }, []);

  const handleBreakSeal = () => {
    if (flapOpen) return;
    setFlapOpen(true);
    emitPostalSfx("seal");
  };

  const applyStampAt = (xPct: number, yPct: number) => {
    if (chuteDropped) return;
    if (!flapOpen) {
      setFlapOpen(true);
    }
    const stampOption =
      STAMP_OPTIONS.find((item) => item.kind === selectedStamp) ?? STAMP_OPTIONS[0];
    const seed = hashPathname(`${safePath}-${placedStamps.length}-${selectedStamp}`);
    const rotateDeg = ((seed % 17) - 8);
    const nextStamp: PlacedStamp = {
      id: `st-${Date.now()}-${placedStamps.length}`,
      kind: stampOption.kind,
      label: stampOption.inkText,
      xPct: Math.max(18, Math.min(82, xPct)),
      yPct: Math.max(24, Math.min(78, yPct)),
      rotateDeg,
    };

    setPlacedStamps((prev) => [...prev.slice(-4), nextStamp]);
    triggerMicroShake();
    emitPostalSfx("stamp");
    onMoodChange("delighted-stamp");
  };

  const handleSurfaceClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest("button") || target.closest("a")) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const xPct = ((event.clientX - rect.left) / rect.width) * 100;
    const yPct = ((event.clientY - rect.top) / rect.height) * 100;
    applyStampAt(xPct, yPct);
  };

  const handleKeyboardStamp = () => {
    const slotOffsets = [
      { x: 64, y: 42 },
      { x: 36, y: 60 },
      { x: 68, y: 68 },
      { x: 46, y: 38 },
    ];
    const spot = slotOffsets[placedStamps.length % slotOffsets.length];
    applyStampAt(spot.x, spot.y);
  };

  const handleDropInChute = () => {
    if (placedStamps.length === 0 || chuteDropped) return;
    const latestStamp = placedStamps[placedStamps.length - 1];
    const stampOption =
      STAMP_OPTIONS.find((item) => item.kind === latestStamp.kind) ?? STAMP_OPTIONS[0];

    const { memory, ticket } = saveCancellationTicket({
      brokenPath: safePath,
      stampKind: latestStamp.kind,
      stampLabel: stampOption.inkText,
      visitNumber: Math.max(1, visitCount),
    });

    setChuteDropped(true);
    setPunchedTicket(ticket);
    emitPostalSfx("chute");
    onTicketPunched(ticket, memory);
  };

  const handleReset = () => {
    setFlapOpen(false);
    setPlacedStamps([]);
    setChuteDropped(false);
    setPunchedTicket(null);
    onMoodChange(
      visitCount >= 3
        ? "proud-deputy"
        : visitCount === 2
          ? "shocked-repeat-visitor"
          : "curious",
    );
  };

  return (
    <div className="flex flex-col gap-3 rounded-xl border-2 border-[#2B2623]/25 bg-[#FDF3D0] p-4 shadow-[0_3px_0_rgba(43,38,35,0.12)]">
      {/* Header + 3-Step Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2B2623]/15 pb-2.5">
        <span className="font-display text-sm font-bold text-[#2B2623]">{copy.title}</span>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
          <span
            className={`rounded-full border px-2 py-0.5 ${
              flapOpen
                ? "border-[#2B2623] bg-[#2B2623] text-[#FFF8E1]"
                : "border-[#B52635] bg-[#FFF8E1] text-[#B52635]"
            }`}
          >
            {copy.step1}
          </span>
          <span
            className={`rounded-full border px-2 py-0.5 ${
              placedStamps.length > 0
                ? "border-[#2B2623] bg-[#2B2623] text-[#FFF8E1]"
                : flapOpen
                  ? "border-[#B52635] bg-[#FFF8E1] text-[#B52635]"
                  : "border-[#2B2623]/25 bg-[#FFF8E1]/70 text-[#594F49]"
            }`}
          >
            {copy.step2}
          </span>
          <span
            className={`rounded-full border px-2 py-0.5 ${
              chuteDropped
                ? "border-[#2B2623] bg-[#2B2623] text-[#FFF8E1]"
                : placedStamps.length > 0
                  ? "border-[#B52635] bg-[#FFF8E1] text-[#B52635]"
                  : "border-[#2B2623]/25 bg-[#FFF8E1]/70 text-[#594F49]"
            }`}
          >
            {copy.step3}
          </span>
        </div>
      </div>

      {/* Physical Tabletop Envelope Surface */}
      <div
        onClick={flapOpen && !chuteDropped ? handleSurfaceClick : undefined}
        className={`relative min-h-[210px] overflow-hidden rounded-lg border-2 border-[#2B2623] bg-[#FFF8E1] p-4 transition-transform duration-300 ${
          flapOpen && !chuteDropped ? "cursor-crosshair" : ""
        } ${shakeActive ? "desk-stamp-shake" : ""} ${
          chuteDropped ? "translate-y-1 bg-[#FDF3D0]" : ""
        }`}
      >
        {/* Top Interactive Envelope Flap (Step 1) */}
        <div
          className={`relative mb-3 rounded-md border border-[#2B2623]/25 bg-[#FDF3D0] p-3 transition-transform duration-300 ${
            flapOpen ? "border-dashed bg-[#FFF8E1]" : "shadow-sm"
          }`}
        >
          {!flapOpen ? (
            <div className="flex flex-col items-center gap-2 py-2 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#2B2623] bg-[#B52635] text-[#FFF8E1] shadow-[0_2px_0_#2B2623]">
                <span className="font-display text-[10px] font-extrabold tracking-widest">
                  404
                </span>
              </div>
              <button
                type="button"
                onClick={handleBreakSeal}
                className="tactile-btn inline-flex items-center gap-2 rounded-md border-2 border-[#2B2623] bg-[#B52635] px-3.5 py-2 text-xs font-bold text-[#FFF8E1] shadow-[2px_2px_0_#2B2623] hover:bg-[#991E2B]"
              >
                <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.breakSealBtn}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                <span className="font-mono-code font-bold uppercase tracking-wider text-[#B52635]">
                  {copy.inspectorSlipLabel} • {excuse.slipNumber}
                </span>
                <span className="font-medium text-[#594F49]">{excuse.headline}</span>
              </div>
              {mounted && (
                <div
                  data-testid="procedural-telemetry-strip"
                  className="flex flex-wrap items-center gap-1.5 rounded border border-[#2B2623]/20 bg-[#FDF3D0] px-2.5 py-1.5 font-mono-code text-[10px] font-bold text-[#2B2623]"
                >
                  <span className="rounded bg-[#2B2623] px-1.5 py-0.5 text-[#F4C95D]">
                    {depthLabel}
                  </span>
                  <span className="rounded border border-[#2B2623]/25 bg-[#FFF8E1] px-1.5 py-0.5 text-[#B52635]">
                    {excuse.weightGrams}g • {excuse.zoneCode}
                  </span>
                  <span className="text-[#594F49]">{excuse.breadcrumb}</span>
                </div>
              )}
              <p className="font-hand text-xl leading-snug text-[#2B2623]">
                {excuse.note}
              </p>
            </div>
          )}
        </div>

        {/* Envelope Face Hint when Open & Unchuted */}
        {flapOpen && !chuteDropped && (
          <p className="pointer-events-none select-none text-center text-[11px] font-medium text-[#594F49]">
            {copy.tapEnvelopeHint}
          </p>
        )}

        {/* Placed Strawberry Rubber Stamps */}
        {placedStamps.map((mark) => (
          <div
            key={mark.id}
            style={{
              left: `${mark.xPct}%`,
              top: `${mark.yPct}%`,
              transform: `translate(-50%, -50%) rotate(${mark.rotateDeg}deg)`,
            }}
            className="pointer-events-none absolute z-10 select-none rounded border-[2.5px] border-[#D93848] bg-[#FFF8E1]/80 px-2.5 py-1 text-center shadow-sm"
          >
            <span className="font-mono-code block text-[10px] font-extrabold tracking-widest text-[#B52635]">
              {mark.label}
            </span>
            <span className="font-mono-code block text-[8px] font-semibold tracking-wider text-[#B52635]">
              PIPAL DESK 404
            </span>
          </div>
        ))}

        {/* Step 3 Chute Punched Collectible Ticket State */}
        {chuteDropped && punchedTicket && (
          <div className="mt-2 rounded-lg border-2 border-[#2B2623] bg-[#FFF8E1] p-3.5 shadow-[3px_3px_0_#2B2623]">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-[#2B2623]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D93848]" aria-hidden="true" />
                <span className="font-display text-sm font-bold">{copy.chuteDoneTitle}</span>
              </div>
              <span className="font-mono-code inline-flex items-center gap-1 rounded border border-[#2B2623] bg-[#FDF3D0] px-2 py-0.5 text-[10px] font-bold text-[#2B2623]">
                <Ticket className="h-3 w-3 text-[#D93848]" aria-hidden="true" />
                {punchedTicket.id}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#594F49]">{copy.chuteDoneDesc}</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {suggestedPath && suggestedTitle && (
                <Link
                  href={suggestedPath}
                  className="tactile-btn inline-flex items-center gap-1.5 rounded-md border-2 border-[#2B2623] bg-[#D93848] px-3 py-1.5 text-xs font-bold text-[#FFF8E1] shadow-[2px_2px_0_#2B2623] hover:bg-[#B52635]"
                >
                  <span>
                    {copy.openSuggested}: {suggestedTitle}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
              <Link
                href="/"
                className="tactile-btn inline-flex items-center gap-1.5 rounded-md border-2 border-[#2B2623] bg-[#FDF3D0] px-3 py-1.5 text-xs font-bold text-[#2B2623] shadow-[2px_2px_0_#2B2623] hover:bg-[#FFF8E1]"
              >
                <Home className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.walkHome}</span>
              </Link>
              <button
                type="button"
                onClick={handleReset}
                className="tactile-btn inline-flex items-center gap-1 rounded-md border border-[#2B2623]/40 bg-[#FFF8E1] px-2.5 py-1.5 text-xs font-semibold text-[#594F49] hover:border-[#2B2623] hover:text-[#2B2623]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>{copy.resetToy}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Step 2 Stamp Ink Tray + Step 3 Brass Rescue Chute Slot */}
      {!chuteDropped && (
        <div className="space-y-2.5">
          <p className="text-[11px] font-semibold text-[#594F49]">{copy.inkPadLabel}</p>
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={copy.step2}>
            {STAMP_OPTIONS.map((option) => {
              const active = selectedStamp === option.kind;
              return (
                <button
                  key={option.kind}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSelectedStamp(option.kind)}
                  className={`tactile-btn rounded-md border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "border-[#2B2623] bg-[#D93848] text-[#FFF8E1] shadow-[2px_2px_0_#2B2623]"
                      : "border-[#2B2623]/35 bg-[#FFF8E1] text-[#2B2623] hover:border-[#2B2623]"
                  }`}
                >
                  {option.label[locale]}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={handleKeyboardStamp}
              className="tactile-btn inline-flex items-center gap-1.5 rounded-md border-2 border-[#2B2623] bg-[#FFF8E1] px-3 py-2 text-xs font-bold text-[#2B2623] shadow-[2px_2px_0_#2B2623] hover:bg-[#FDF3D0]"
            >
              <Stamp className="h-3.5 w-3.5 text-[#D93848]" aria-hidden="true" />
              <span>{copy.keyboardStampBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleDropInChute}
              disabled={placedStamps.length === 0}
              className={`tactile-btn inline-flex items-center gap-1.5 rounded-md border-2 border-[#2B2623] px-3.5 py-2 text-xs font-bold shadow-[2px_2px_0_#2B2623] transition-opacity ${
                placedStamps.length > 0
                  ? "bg-[#2B2623] text-[#FFF8E1] hover:bg-[#3F3833]"
                  : "cursor-not-allowed bg-[#E5D4A3] text-[#594F49] opacity-70 shadow-none"
              }`}
            >
              <Ticket className="h-3.5 w-3.5 text-[#F4C95D]" aria-hidden="true" />
              <span>{copy.chuteBtn}</span>
            </button>
          </div>

          {placedStamps.length === 0 && (
            <p className="text-[11px] text-[#594F49]">{copy.chuteLockedHint}</p>
          )}
        </div>
      )}
    </div>
  );
}

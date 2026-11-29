"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/routes";
import { formatOdometer } from "@/lib/visitorMemory";
import {
  getLocalDutyShift,
  getProceduralChipSpeech,
  inspectMisroutedParcel,
} from "@/lib/proceduralInspector";
import { Award, Clock, KeyRound } from "lucide-react";

export type ChipMood =
  | "curious"
  | "delighted-stamp"
  | "shocked-repeat-visitor"
  | "proud-deputy";

interface PostmasterChipProps {
  locale: Locale;
  mounted?: boolean;
  pathname?: string;
  visitCount: number;
  previousPath: string | null;
  mood: ChipMood;
  drawerUnlocked: boolean;
  capClicks: number;
  onCapClick: () => void;
}

const CHIP_COPY: Record<
  Locale,
  {
    name: string;
    role: string;
    deputyBadge: string;
    odometerLabel: string;
    capButtonLabel: string;
    secretHintUnlocked: string;
    previousSawLabel: string;
    lines: {
      checking: string;
      visit1: string;
      visit2: string;
      visit3: string;
      stamped: string;
    };
  }
> = {
  en: {
    name: "Postmaster Chip",
    role: "Sorting Sparrow, Counter 404",
    deputyBadge: "Honorary Deputy Postmaster",
    odometerLabel: "LOST PARCEL",
    capButtonLabel: "Tap Postmaster Chip's strawberry cap",
    secretHintUnlocked: "Brass Drawer Unlocked",
    previousSawLabel: "Last stamped near",
    lines: {
      checking: "Checking Pipal Lane parcel ledger...",
      visit1:
        "Welcome to Counter 404! Break the wax seal, stamp your misrouted letter, and slide it home.",
      visit2:
        "Wait—didn't I just stamp your coat?! You got lost twice! Let's get this parcel sorted.",
      visit3:
        "Three detours on Pipal Lane! By brass seal decree, you are now Honorary Deputy Postmaster!",
      stamped:
        "Thump! Clean Strawberry ink! Slide that envelope down the brass chute whenever you're ready.",
    },
  },
  hi: {
    name: "पोस्टमास्टर चिप",
    role: "छँटाई गौरैया, काउंटर 404",
    deputyBadge: "मानद डिप्टी पोस्टमास्टर",
    odometerLabel: "गुम पार्सल",
    capButtonLabel: "पोस्टमास्टर चिप की टोपी पर टैप करें",
    secretHintUnlocked: "पीतल दराज़ खुली",
    previousSawLabel: "पिछली मुहर का पता",
    lines: {
      checking: "पीपल लेन की बही देखी जा रही है...",
      visit1:
        "काउंटर 404 में स्वागत है! मोहर तोड़ें, डाक टिकट लगाएँ और चिट्ठी को बचाव शूट में डालें।",
      visit2:
        "अरे रुकिए—क्या मैंने अभी आपके कोट पर मुहर नहीं लगाई थी?! आप दो बार भटक गए!",
      visit3:
        "पीपल लेन में तीन चक्कर! आज से आप हमारे मानद डिप्टी पोस्टमास्टर हैं—पीतल की दराज़ खुल गई!",
      stamped:
        "खटाक! बढ़िया स्ट्रॉबेरी स्याही लगी है! अब लिफ़ाफ़े को पीतल के शूट में खिसका दें।",
    },
  },
  gu: {
    name: "પોસ્ટમાસ્ટર ચિપ",
    role: "છંટણી ચકલી, કાઉન્ટર 404",
    deputyBadge: "માનદ ડેપ્યુટી પોસ્ટમાસ્ટર",
    odometerLabel: "ખોવાયેલ પાર્સલ",
    capButtonLabel: "પોસ્ટમાસ્ટર ચિપની ટોપી પર ટૅપ કરો",
    secretHintUnlocked: "પિત્તળ ખાનું ખૂલ્યું",
    previousSawLabel: "છેલ્લે દેખાયા",
    lines: {
      checking: "પીપળ લેનનો ચોપડો તપાસી રહ્યા છીએ...",
      visit1:
        "કાઉન્ટર 404 પર સ્વાગત છે! મીણની સીલ તોડો, સ્ટેમ્પ લગાવો અને પરબીડિયું બચાવ શૂટમાં સરકાવો.",
      visit2:
        "અરે ઊભા રહો—શું મેં હમણાં જ તમારા કોટ પર સિક્કો નહોતો માર્યો?! તમે બીજી વાર ભટકી ગયા!",
      visit3:
        "પીપળ લેનમાં ત્રણ ફેરા! હવે તમે અમારા માનદ ડેપ્યુટી પોસ્ટમાસ્ટર છો—પિત્તળનું ખાનું ખૂલી ગયું!",
      stamped:
        "ખટાક! સરસ સ્ટ્રોબેરી શાહી લાગી છે! હવે આ પરબીડિયું પિત્તળના શૂટમાં મૂકી દો.",
    },
  },
};

export function PostmasterChip({
  locale,
  mounted = true,
  pathname = "/...",
  visitCount,
  previousPath,
  mood,
  drawerUnlocked,
  capClicks,
  onCapClick,
}: PostmasterChipProps) {
  const copy = CHIP_COPY[locale];
  const svgRef = useRef<SVGSVGElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const latestPointRef = useRef<{ x: number; y: number } | null>(null);
  const [pupilOffset, setPupilOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [dutyHour, setDutyHour] = useState<number | null>(null);

  useEffect(() => {
    setDutyHour(new Date().getHours());
  }, []);

  useEffect(() => {
    const checkCapabilities = () => {
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setReducedMotion(prefersReduced);
      if (prefersReduced) {
        setPupilOffset({ x: 0, y: 0 });
      }
    };

    checkCapabilities();
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    motionMq.addEventListener("change", checkCapabilities);
    return () => {
      motionMq.removeEventListener("change", checkCapabilities);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const updatePupils = () => {
      rafRef.current = null;
      const pt = latestPointRef.current;
      const svg = svgRef.current;
      if (!pt || !svg) return;

      const rect = svg.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const eyeCenterX = rect.left + rect.width * 0.5;
      const eyeCenterY = rect.top + rect.height * 0.43;
      const dx = pt.x - eyeCenterX;
      const dy = pt.y - eyeCenterY;
      const distance = Math.hypot(dx, dy);

      if (distance < 1) {
        setPupilOffset({ x: 0, y: 0 });
        return;
      }

      const maxTravelX = 6.5;
      const maxTravelY = 4.5;
      const norm = Math.min(1, distance / 130);
      setPupilOffset({
        x: Number(((dx / distance) * norm * maxTravelX).toFixed(2)),
        y: Number(((dy / distance) * norm * maxTravelY).toFixed(2)),
      });
    };

    const handlePointerTrack = (event: { clientX: number; clientY: number }) => {
      latestPointRef.current = { x: event.clientX, y: event.clientY };
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(updatePupils);
      }
    };

    window.addEventListener("pointermove", handlePointerTrack, { passive: true });
    window.addEventListener("mousemove", handlePointerTrack, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerTrack);
      window.removeEventListener("mousemove", handlePointerTrack);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [reducedMotion]);

  const effectiveMood: ChipMood = !mounted
    ? "curious"
    : mood === "delighted-stamp"
      ? "delighted-stamp"
      : visitCount >= 3
        ? "proud-deputy"
        : visitCount === 2
          ? "shocked-repeat-visitor"
          : mood;

  const telemetry = inspectMisroutedParcel(mounted ? pathname : "/...", locale);
  const shiftInfo = dutyHour !== null ? getLocalDutyShift(dutyHour, locale) : null;

  let speechText = copy.lines.checking;
  if (mounted) {
    speechText = getProceduralChipSpeech({
      locale,
      visitCount: visitCount || 1,
      mood: effectiveMood,
      telemetry,
    });
  }

  const odometerValue = mounted ? formatOdometer(visitCount || 1) : "---";
  const isDeputy = mounted && visitCount >= 3;
  const isShocked = effectiveMood === "shocked-repeat-visitor";
  const isDelighted = effectiveMood === "delighted-stamp";

  return (
    <div className="flex flex-col gap-3 rounded-xl border-2 border-[#2B2623]/25 bg-[#FDF3D0] p-4 shadow-[0_3px_0_rgba(43,38,35,0.12)]">
      {/* Desk Counter Top Header: Name + Live Duty Shift + Mechanical Brass Odometer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2B2623]/15 pb-2.5">
        <div className="space-y-0.5">
          <p className="font-display text-base font-bold text-[#2B2623]">{copy.name}</p>
          <p className="text-[11px] font-medium text-[#594F49]">{copy.role}</p>
          {mounted && shiftInfo && (
            <div className="pt-0.5">
              <span
                data-testid="chip-duty-shift"
                className="font-mono-code inline-flex items-center gap-1 rounded border border-[#9E7316]/50 bg-[#FFF8E1] px-2 py-0.5 text-[10px] font-bold text-[#6E4D08]"
              >
                <Clock className="h-3 w-3 text-[#B52635]" aria-hidden="true" />
                <span>{shiftInfo.label}</span>
              </span>
            </div>
          )}
        </div>

        {/* Mechanical Brass Hit-Counter Odometer */}
        <div
          className="inline-flex items-center gap-1.5 rounded-md border border-[#2B2623] bg-[#2B2623] px-2.5 py-1 text-[#FFF8E1] shadow-inner"
          aria-label={`${copy.odometerLabel} #${odometerValue}`}
        >
          <span className="font-mono-code text-[10px] tracking-wider text-[#F4D58D]">
            {copy.odometerLabel}
          </span>
          <span className="font-mono-code rounded bg-[#3B332E] px-1.5 py-0.5 text-xs font-bold tracking-widest text-[#FFF8E1] ring-1 ring-[#D4A64A]/60">
            #{odometerValue}
          </span>
        </div>
      </div>

      {/* Postmaster Chip Interactive SVG Stage */}
      <div className="relative flex flex-col items-center rounded-lg border border-[#2B2623]/15 bg-[#FFF8E1] px-3 pt-3 pb-2">
        {isDeputy && (
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-[#9E7316] bg-[#F7DF9C] px-2.5 py-0.5 text-[11px] font-bold text-[#2B2623] shadow-sm">
            <Award className="h-3.5 w-3.5 text-[#9E7316]" aria-hidden="true" />
            <span>{copy.deputyBadge}</span>
          </div>
        )}

        {/* Clickable Cap Target for Keyboard & Mouse Accessibility */}
        <div className="relative flex w-full max-w-[215px] flex-col items-center">
          <button
            type="button"
            onClick={onCapClick}
            aria-label={`${copy.capButtonLabel} (${Math.min(capClicks, 3)}/3)`}
            title={copy.capButtonLabel}
            className="group relative z-10 -mb-6 flex h-9 w-24 cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D93848]"
          >
            <span className="sr-only">{copy.capButtonLabel}</span>
          </button>

          <svg
            ref={svgRef}
            viewBox="0 0 220 175"
            className="h-auto w-full max-w-[215px] select-none overflow-visible"
            role="img"
            aria-label={copy.name}
          >
            {/* Subtle Paper Halo behind Sparrow */}
            <circle cx="110" cy="84" r="60" fill="#FDF3D0" stroke="#E5D4A3" strokeWidth="1.5" strokeDasharray="4 4" />

            {/* Sparrow Tail Feathers */}
            <path d="M52 110 L28 96 L36 116 L24 122 L54 124 Z" fill="#8C674B" stroke="#2B2623" strokeWidth="2.4" strokeLinejoin="round" />

            {/* Sparrow Body */}
            <ellipse cx="110" cy="108" rx="46" ry="38" fill="#B58863" stroke="#2B2623" strokeWidth="2.6" />
            {/* Warm Cream Belly Bib */}
            <ellipse cx="112" cy="115" rx="31" ry="26" fill="#FFF8E1" stroke="#2B2623" strokeWidth="1.8" />

            {/* Left & Right Wings (lift slightly when delighted or shocked) */}
            <path
              d={
                isDelighted
                  ? "M66 98 C44 82, 42 110, 66 118 Z"
                  : isShocked
                    ? "M66 94 C42 74, 40 100, 64 114 Z"
                    : "M66 98 C50 104, 52 126, 70 124 Z"
              }
              fill="#9C714F"
              stroke="#2B2623"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d={
                isDelighted
                  ? "M154 98 C176 82, 178 110, 154 118 Z"
                  : isShocked
                    ? "M154 94 C178 74, 180 100, 156 114 Z"
                    : "M154 98 C170 104, 168 126, 150 124 Z"
              }
              fill="#9C714F"
              stroke="#2B2623"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />

            {/* Golden-Brass Deputy Collar Badge on Visit #3+ */}
            {isDeputy && (
              <g transform="translate(110, 130)">
                <path d="M-24 -8 L0 4 L24 -8 L20 2 L0 10 L-20 2 Z" fill="#D93848" stroke="#2B2623" strokeWidth="1.8" />
                <circle cx="0" cy="6" r="8" fill="#F4C95D" stroke="#2B2623" strokeWidth="2" />
                <path d="M0 1 L1.6 4.4 L5.2 4.8 L2.5 7.2 L3.2 10.8 L0 9 L-3.2 10.8 L-2.5 7.2 L-5.2 4.8 L-1.6 4.4 Z" fill="#2B2623" />
              </g>
            )}

            {/* Sparrow Head */}
            <circle cx="110" cy="66" r="34" fill="#B58863" stroke="#2B2623" strokeWidth="2.6" />
            {/* Rosy Cheeks */}
            <ellipse cx="83" cy="79" rx="6" ry="3.5" fill="#D93848" opacity={isDelighted ? "0.55" : "0.32"} />
            <ellipse cx="137" cy="79" rx="6" ry="3.5" fill="#D93848" opacity={isDelighted ? "0.55" : "0.32"} />

            {/* Bespectacled Round Brass Glasses (generous sclera room for +/-6.5px X, +/-4.5px Y pupil travel) */}
            <line x1="102.5" y1="67" x2="117.5" y2="67" stroke="#2B2623" strokeWidth="2.6" />
            <circle cx="89" cy="67" r="13.5" fill="#FFF8E1" stroke="#2B2623" strokeWidth="2.6" />
            <circle cx="131" cy="67" r="13.5" fill="#FFF8E1" stroke="#2B2623" strokeWidth="2.6" />

            {/* Left & Right Tracking Pupils / Expressions */}
            {isDelighted ? (
              <>
                <path d="M82 68 Q89 60 96 68" fill="none" stroke="#2B2623" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M124 68 Q131 60 138 68" fill="none" stroke="#2B2623" strokeWidth="2.8" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle
                  cx={89 + pupilOffset.x}
                  cy={67 + pupilOffset.y}
                  r={isShocked ? 3.8 : 4.8}
                  fill="#2B2623"
                />
                <circle
                  cx={90.7 + pupilOffset.x}
                  cy={65.2 + pupilOffset.y}
                  r="1.7"
                  fill="#FFF8E1"
                />
                <circle
                  cx={131 + pupilOffset.x}
                  cy={67 + pupilOffset.y}
                  r={isShocked ? 3.8 : 4.8}
                  fill="#2B2623"
                />
                <circle
                  cx={132.7 + pupilOffset.x}
                  cy={65.2 + pupilOffset.y}
                  r="1.7"
                  fill="#FFF8E1"
                />
              </>
            )}

            {/* Raised Shocked Eyebrows for Visit #2 */}
            {isShocked && (
              <>
                <path d="M79 49 Q89 43 97 49" fill="none" stroke="#2B2623" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M123 49 Q131 43 141 49" fill="none" stroke="#2B2623" strokeWidth="2.2" strokeLinecap="round" />
              </>
            )}

            {/* Sparrow Beak */}
            {isShocked ? (
              <ellipse cx="110" cy="80" rx="5" ry="6" fill="#E8A538" stroke="#2B2623" strokeWidth="2.2" />
            ) : (
              <path
                d="M104 75 L116 75 L110 85 Z"
                fill="#E8A538"
                stroke="#2B2623"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            )}

            {/* Strawberry-Red Visored Postal Cap (Interactive Click Target) */}
            <g className="cursor-pointer" onClick={onCapClick}>
              {/* Cap Crown */}
              <path
                d="M78 44 C78 22, 142 22, 142 44 Z"
                fill="#D93848"
                stroke="#2B2623"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              {/* Brass Stamp Crest on Cap */}
              <rect x="103" y="29" width="14" height="10" rx="2" fill="#F4C95D" stroke="#2B2623" strokeWidth="1.8" />
              <circle cx="110" cy="34" r="2.2" fill="#2B2623" />
              {/* Cap Visor */}
              <path
                d="M74 44 Q110 53 148 44 Q138 38 110 40 Q84 38 74 44 Z"
                fill="#B52635"
                stroke="#2B2623"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            </g>

            {/* Wooden Brass Postal Counter Ledge */}
            <rect x="20" y="138" width="180" height="18" rx="4" fill="#785438" stroke="#2B2623" strokeWidth="2.6" />
            <rect x="28" y="142" width="164" height="4" rx="2" fill="#D4A64A" opacity="0.55" />
            {/* Counter Nameplate */}
            <rect x="78" y="145" width="64" height="14" rx="3" fill="#F4C95D" stroke="#2B2623" strokeWidth="1.8" />
            <text
              x="110"
              y="155"
              textAnchor="middle"
              fill="#2B2623"
              fontSize="8.5"
              fontWeight="700"
              fontFamily="monospace"
            >
              DESK 404
            </text>
          </svg>
        </div>

        {/* Cap Click Progress / Secret Status Pill */}
        <div className="mt-1 flex items-center justify-center gap-2 text-[11px] font-medium text-[#594F49]">
          {drawerUnlocked ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#9E7316]/50 bg-[#F7DF9C] px-2 py-0.5 text-[10px] font-bold text-[#2B2623]">
              <KeyRound className="h-3 w-3 text-[#9E7316]" aria-hidden="true" />
              {copy.secretHintUnlocked}
            </span>
          ) : (
            <div className="flex items-center gap-1" aria-hidden="true">
              {[0, 1, 2].map((idx) => (
                <span
                  key={idx}
                  className={`h-2 w-2 rounded-full border border-[#2B2623] transition-colors ${
                    capClicks > idx ? "bg-[#D93848]" : "bg-[#FFF8E1]"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Speech Bubble Localized in EN | हिं | ગુ */}
      <div
        className="relative rounded-lg border-2 border-[#2B2623] bg-[#FFF8E1] px-3.5 py-2.5 text-sm leading-relaxed text-[#2B2623] shadow-[2px_2px_0_#2B2623]"
        aria-live="polite"
      >
        <p className="font-medium">{speechText}</p>
        {visitCount >= 2 && previousPath && (
          <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-[#594F49]">
            <span>{copy.previousSawLabel}:</span>
            <code className="font-mono-code rounded border border-[#2B2623]/25 bg-[#FDF3D0] px-1.5 py-0.5 text-[11px] font-semibold text-[#B52635]">
              {previousPath}
            </code>
          </p>
        )}
      </div>
    </div>
  );
}

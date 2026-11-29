"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Feather, Volume2, VolumeX } from "lucide-react";
import { usePostOffice } from "./PostOfficeProvider";
import type { Locale } from "@/lib/routes";

const NAV_ROUTES = [
  { path: "/archive", key: "Archive" },
  { path: "/stamps", key: "Stamps" },
  { path: "/dispatch", key: "Dispatch" },
] as const;

const LOCALES: { code: Locale; label: string; aria: string }[] = [
  { code: "en", label: "EN", aria: "EN — Switch language to English" },
  { code: "hi", label: "हिं", aria: "हिं — Switch language to Hindi" },
  { code: "gu", label: "ગુ", aria: "ગુ — Switch language to Gujarati" },
];

export function TopPostBar() {
  const pathname = usePathname();
  const { locale, setLocale, soundMuted, toggleSound, t } = usePostOffice();
  const [mounted, setMounted] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setMounted(true);
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const routeLabel = (path: string) => {
    if (path === "/archive") {
      return locale === "hi" ? "बही" : locale === "gu" ? "નોંધવહી" : "Archive";
    }
    if (path === "/stamps") {
      return locale === "hi" ? "टिकट" : locale === "gu" ? "ટિકિટ" : "Stamps";
    }
    return locale === "hi" ? "प्रेषण" : locale === "gu" ? "રવાનગી" : "Dispatch";
  };

  return (
    <header className="sticky top-0 z-30 border-b-2 border-[#2B2623] bg-[#FFF8E1]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand link */}
        <Link
          href="/"
          className="group inline-flex min-h-[44px] items-center gap-2.5 rounded-md pr-2 text-[#2B2623] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93848]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border-2 border-[#2B2623] bg-[#FDF3D0] shadow-[2px_2px_0_#2B2623] transition-transform group-hover:-translate-y-0.5">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 4.5C15.5 7.5 18 10.7 18 14C18 17.1 15.4 19.2 12 19.2C8.6 19.2 6 17.1 6 14C6 10.7 8.5 7.5 12 4.5Z"
                stroke="#D93848"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M12 8.5V21M12 12L15 14M12 15L9 13"
                stroke="#2B2623"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-base font-bold tracking-tight text-[#2B2623] sm:text-lg">
              {t.brandName}
            </span>
            <span className="font-mono-code text-[11px] font-semibold tracking-wider text-[#B52635] uppercase">
              {t.brandTag}
            </span>
          </span>
        </Link>

        {/* Working route pills */}
        <nav aria-label="Post office counters" className="flex flex-wrap items-center gap-2">
          {NAV_ROUTES.map((item) => {
            const active = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`tactile-btn inline-flex min-h-[40px] items-center rounded-full border-2 px-3.5 py-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93848] ${
                  active
                    ? "border-[#2B2623] bg-[#2B2623] text-[#FFF8E1] shadow-[2px_2px_0_#D93848]"
                    : "border-[#2B2623] bg-[#FDF3D0] text-[#2B2623] hover:bg-[#FFF8E1]"
                }`}
              >
                <span className="font-mono-code mr-1.5 text-xs opacity-75">/</span>
                {routeLabel(item.path)}
              </Link>
            );
          })}
        </nav>

        {/* Right utility pills: Offline indicator + Sound toggle + Language switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {mounted && !isOnline ? (
            <span
              role="status"
              data-testid="offline-post-badge"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border-2 border-[#2B2623] bg-[#F4C95D] px-2.5 py-1 font-mono-code text-[11px] font-bold text-[#2B2623] shadow-[2px_2px_0_#2B2623]"
            >
              <Feather className="h-3.5 w-3.5 text-[#D93848]" aria-hidden="true" />
              <span>{t.offlineBadge}</span>
            </span>
          ) : null}

          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={!soundMuted}
            title={t.soundToggleTitle}
            data-testid="sound-toggle-btn"
            className={`tactile-btn inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border-2 border-[#2B2623] px-3 py-1.5 font-mono-code text-xs font-semibold shadow-[2px_2px_0_#2B2623] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93848] ${
              soundMuted
                ? "bg-[#FDF3D0] text-[#2B2623]"
                : "bg-[#2B2623] text-[#FFF8E1]"
            }`}
          >
            {soundMuted ? (
              <VolumeX className="h-3.5 w-3.5 text-[#D93848]" aria-hidden="true" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-[#F4C95D]" aria-hidden="true" />
            )}
            <span>[{soundMuted ? t.soundMuted : t.soundReady}]</span>
          </button>

          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex min-h-[40px] items-center rounded-md border-2 border-[#2B2623] bg-[#FDF3D0] p-0.5 shadow-[2px_2px_0_#2B2623]"
          >
            {LOCALES.map((item) => {
              const selected = locale === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLocale(item.code)}
                  aria-label={item.aria}
                  aria-pressed={selected}
                  className={`min-h-[34px] cursor-pointer rounded px-2.5 font-mono-code text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#B52635] ${
                    selected
                      ? "bg-[#B52635] text-[#FFF8E1]"
                      : "text-[#2B2623] hover:bg-[#FFF8E1]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}

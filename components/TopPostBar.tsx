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
  { code: "en", label: "EN", aria: "Switch language to English" },
  { code: "hi", label: "हिं", aria: "Switch language to Hindi" },
  { code: "gu", label: "ગુ", aria: "Switch language to Gujarati" },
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
                d="M12 11.5C12 8.8 9.8 6.5 7.5 6.5C5.6 6.5 4.2 8 4.2 9.8C4.2 11.8 6.1 13 8.8 12.6C6.1 13 4.2 14.2 4.2 16.2C4.2 18 5.6 19.5 7.5 19.5C9.8 19.5 12 17.2 12 14.5C12 17.2 14.2 19.5 16.5 19.5C18.4 19.5 19.8 18 19.8 16.2C19.8 14.2 17.9 13 15.2 12.6C17.9 13 19.8 11.8 19.8 9.8C19.8 8 18.4 6.5 16.5 6.5C14.2 6.5 12 8.8 12 11.5Z"
                stroke="#D93848"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12 14.5V21"
                stroke="#2B2623"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-base font-bold tracking-tight text-[#2B2623] sm:text-lg">
              {t.brandName}
            </span>
            <span className="font-mono-code text-[11px] font-semibold tracking-wider text-[#D93848] uppercase">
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
                  className={`min-h-[34px] cursor-pointer rounded px-2.5 font-mono-code text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D93848] ${
                    selected
                      ? "bg-[#D93848] text-[#FFF8E1]"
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

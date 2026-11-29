"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { DICTIONARY, type Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/routes";
import {
  playSoundEffect,
  readStoredSoundMuted,
  setSoundEnabled,
  syncAmbientTone,
  writeStoredSoundMuted,
} from "@/lib/soundEngine";

interface PostOfficeContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  soundMuted: boolean;
  toggleSound: () => void;
  t: Dictionary;
}

const PostOfficeContext = createContext<PostOfficeContextValue | null>(null);

export function PostOfficeProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en");
  const [soundMuted, setSoundMuted] = useState<boolean>(true);

  useEffect(() => {
    const initialMuted = readStoredSoundMuted();
    setSoundMuted(initialMuted);
    setSoundEnabled(!initialMuted);

    const handleSfxEvent = (event: Event) => {
      const custom = event as CustomEvent<{ type?: string }>;
      if (custom.detail?.type) {
        playSoundEffect(custom.detail.type);
      }
    };

    const handleVisibility = () => {
      syncAmbientTone();
    };

    window.addEventListener("post404:sfx", handleSfxEvent);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("post404:sfx", handleSfxEvent);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const toggleSound = () => {
    const nextMuted = !soundMuted;
    setSoundMuted(nextMuted);
    writeStoredSoundMuted(nextMuted);
    setSoundEnabled(!nextMuted);
    if (!nextMuted) {
      playSoundEffect("flip");
    }
  };

  return (
    <PostOfficeContext.Provider
      value={{
        locale,
        setLocale,
        soundMuted,
        toggleSound,
        t: DICTIONARY[locale],
      }}
    >
      {children}
    </PostOfficeContext.Provider>
  );
}

export function usePostOffice() {
  const ctx = useContext(PostOfficeContext);
  if (!ctx) {
    throw new Error("usePostOffice must be used inside PostOfficeProvider");
  }
  return ctx;
}

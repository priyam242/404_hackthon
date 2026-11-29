"use client";

import React, { createContext, useContext, useState } from "react";
import { DICTIONARY, type Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/routes";

interface PostOfficeContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  soundMuted: boolean;
  toggleSound: () => void;
  t: Dictionary;
}

const PostOfficeContext = createContext<PostOfficeContextValue | null>(null);

export function PostOfficeProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en");
  const [soundMuted, setSoundMuted] = useState<boolean>(true);

  const toggleSound = () => {
    setSoundMuted((prev) => !prev);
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

export function usePostOffice(): PostOfficeContextValue {
  const ctx = useContext(PostOfficeContext);
  if (!ctx) {
    throw new Error("usePostOffice must be used inside PostOfficeProvider");
  }
  return ctx;
}

import type { Metadata } from "next";
import {
  Caveat,
  Fraunces,
  JetBrains_Mono,
  Outfit,
} from "next/font/google";
import "./globals.css";
import { PostOfficeProvider } from "@/components/PostOfficeProvider";
import { TopPostBar } from "@/components/TopPostBar";
import { ServiceWorkerRegistrar } from "@/components/ServiceWorkerRegistrar";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Clover & Stamp — Counter 404 | The Pocket Dead-Letter Desk",
  description:
    "A warm tactile pocket post office on Clover Lane featuring real HTTP 404 recovery, pencilled route forwarding, and surviving dispatches.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${caveat.variable} ${jetbrainsMono.variable} ${outfit.variable}`}
    >
      <body className="flex min-h-[100dvh] flex-col antialiased">
        <PostOfficeProvider>
          <ServiceWorkerRegistrar />
          <TopPostBar />
          <main className="flex-1">{children}</main>
          <footer className="border-t-2 border-[#2B2623]/20 bg-[#FDF3D0]/70 py-5 text-center text-xs text-[#594F49]">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
              <span className="font-mono-code font-semibold text-[#2B2623]">
                CLOVER &amp; STAMP • POSTAL DISTRICT 404
              </span>
              <span className="font-hand text-base text-[#2B2623]">
                Sealed with butter-yellow paper &amp; strawberry ink.
              </span>
            </div>
          </footer>
        </PostOfficeProvider>
      </body>
    </html>
  );
}

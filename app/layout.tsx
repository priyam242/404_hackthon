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
import { PostalColophon } from "@/components/PostalColophon";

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
  title: "Pipal & Stamp — Counter 404 | The Pocket Dead-Letter Desk",
  description:
    "A warm tactile pocket post office on Pipal Lane featuring real HTTP 404 recovery, pencilled route forwarding, and surviving dispatches.",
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
          <PostalColophon />
        </PostOfficeProvider>
      </body>
    </html>
  );
}

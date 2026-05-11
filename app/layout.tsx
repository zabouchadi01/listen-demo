import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Fragment_Mono, Inter } from "next/font/google";
import "./globals.css";
import { PrototypeInfo } from "@/components/PrototypeInfo";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const familjen = Familjen_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
const fragmentMono = Fragment_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Listen — voice notes that compound",
  description: "Demo prototype: capture, transcription, semantic retrieval.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${inter.variable} ${familjen.variable} ${fragmentMono.variable}`}
    >
      <body className="min-h-screen bg-neutral-200 sm:flex sm:items-center sm:justify-center sm:p-6 lg:items-stretch lg:justify-start lg:p-0">
        <div className="lg:flex lg:min-h-screen lg:flex-1 lg:items-center lg:justify-center lg:bg-neutral-200">
          <div className="relative mx-auto flex h-[100dvh] w-full max-w-[440px] flex-col overflow-hidden bg-white sm:h-[844px] sm:w-[390px] sm:max-w-none sm:rounded-[44px] sm:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3),0_18px_36px_-18px_rgba(0,0,0,0.2)] sm:ring-1 sm:ring-black/10">
            <div className="pointer-events-none absolute left-1/2 top-2 hidden h-[30px] w-[110px] -translate-x-1/2 rounded-full bg-black sm:block" />
            {children}
          </div>
        </div>
        <PrototypeInfo />
      </body>
    </html>
  );
}

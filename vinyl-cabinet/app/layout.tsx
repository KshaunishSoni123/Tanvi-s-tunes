import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { Press_Start_2P, Silkscreen, Space_Mono } from "next/font/google";
import RoomBackground from "@/components/RoomBackground";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const arcade = Press_Start_2P({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-arcade",
});

const pixel = Silkscreen({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-pixel",
});

const monoBody = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono-body",
});

export const metadata: Metadata = {
  title: "Tanvi's Tunes",
  description: "Explore our vinyl collection",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${arcade.variable} ${pixel.variable} ${monoBody.variable}`}
    >
      <body className="min-h-screen antialiased">
        <RoomBackground />

        {/* Top navigation bar featuring your corner pixel turntable */}
        <nav className="mx-auto flex max-w-4xl items-center justify-between px-4 pt-4">
          <Link
            href="/"
            className="pixel-btn inline-flex items-center gap-2.5 bg-cream px-2.5 py-1.5 text-xs font-bold text-ink"
          >
            <img
              src="/images/turntable-icon.png"
              alt="Vinyl Cabinet Home"
              className="pixel-art h-7 w-7 border border-ink bg-[#463D3B] object-cover"
            />
            <span>Cabinet</span>
          </Link>

          <span className="border-2 border-ink bg-cream px-2.5 py-1 font-pixel text-[11px] uppercase tracking-wider text-ink shadow-[2px_2px_0_#1F1815]">
            33 RPM · Live
          </span>
        </nav>

        {children}
      </body>
    </html>
  );
}

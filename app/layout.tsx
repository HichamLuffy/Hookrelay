import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HookRelay",
  description: "Reliable webhook delivery: receive an event, store it, deliver it to your endpoints with retries, signatures, dead-letter and replay, and a dashboard.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="flex gap-5 p-4 border-b">
          <Link href="/">Home</Link>
          <Link href="/about"> About</Link>
          <Link href="/sources">Sources</Link>
          <Link href="/destinations">Destinations</Link>
        </header>
        <main className="flex flex-1 flex-col">{children}</main>
        
        <footer className="flex gap-1 border-t text-sm">
          HookRelay 2026
        </footer>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "WONK"],
});

export const metadata: Metadata = {
  title: "Weekend Escape Poland",
  description: "Discover weekend getaways across Polish voivodeships.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full`}
    >
      <body className="min-h-svh">
        <div className="relative min-h-svh">
          <div
            className="fixed inset-0 z-0 bg-muted/40"
            aria-hidden
          />
          <div className="relative z-10 flex min-h-svh flex-col">
            <main className="flex flex-1 flex-col px-4 pb-6 pt-4 sm:px-6">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}

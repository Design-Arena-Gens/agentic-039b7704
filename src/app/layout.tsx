import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Pattern Maker Agent",
  description:
    "Design precise geometric patterns with a deterministic agent orchestrating color, variance, and symmetry.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} bg-slate-950 text-slate-100`}>
        <div className="min-h-screen px-4 py-10 sm:px-8 lg:px-12">{children}</div>
      </body>
    </html>
  );
}

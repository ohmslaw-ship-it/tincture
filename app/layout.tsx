import type { Metadata } from "next";
import { Geist, Instrument_Serif } from "next/font/google";
import "./globals.css";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-display",
  preload: true,
  display: "swap",
});

const sans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  preload: true,
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tincture — Small-batch fragrance",
  description:
    "Small-batch fragrance, steeped for months. Five eaux de parfum, bottled by hand.",
  openGraph: {
    title: "Tincture — Small-batch fragrance",
    description:
      "Small-batch fragrance, steeped for months. Five eaux de parfum, bottled by hand.",
    images: [{ url: "/og.jpg", width: 1200, height: 630 }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}

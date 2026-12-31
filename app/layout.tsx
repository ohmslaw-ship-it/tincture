import type { Metadata } from "next";
import { Fraunces, Geist } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-display",
  preload: true,
  display: "swap",
});

const sans = Geist({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-sans",
  preload: true,
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://tincture-ebon.vercel.app"),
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

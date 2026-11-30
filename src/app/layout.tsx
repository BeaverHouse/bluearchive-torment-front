import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { ClientProviders } from "@/components/providers/client-providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "BA Torment",
  description:
    "블루 아카이브 총력전/대결전 파티 찾기, 영상 분석, 통계 도우미. Blue Archive Raid Party Finder, Video Analysis, Statistics.",
  keywords: [
    "블루 아카이브",
    "Blue Archive",
    "총력전",
    "대결전",
    "파티",
    "공략",
    "Raid",
    "Party",
  ],
  openGraph: {
    title: "BA Torment",
    description: "블루 아카이브 총력전/대결전 도우미",
    type: "website",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  // Android Chrome otherwise lays the keyboard over the page, hiding the chat input.
  interactiveWidget: "resizes-content",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID || "G-XXXXXXXXXX";

  return (
    <html lang="ko">
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body>
        <GoogleAnalytics gaId={gaId} />
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}

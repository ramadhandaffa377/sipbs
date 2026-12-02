import type { Metadata } from "next";
import { Public_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SipbsProvider } from "@/lib/sipbs-store";

const publicSans = Public_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-public-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SIPBS — Sistem Informasi Pengelolaan Bank Sampah",
  description:
    "Aplikasi operasional Bank Sampah untuk pencatatan setoran, saldo tabungan nasabah, penarikan tunai, dan laporan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${publicSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#F8FAFC] text-[#0F223D]">
        <SipbsProvider>{children}</SipbsProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Geist, Geist_Mono, Bebas_Neue } from "next/font/google";
import "./globals.css";
import { ThemeHydration } from "@/components/ThemeHydration";
import { Navbar } from "@/components/Navbar";
import { SessionProvider } from "@/components/SessionProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bebasNeue = Bebas_Neue({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Joshclxx Digital Solution — Smart Print Shop POS",
  description: "Local-first printing Point-of-Sale terminal. Auto-detect pages, size, and ink coverage. Fast pricing, bulk discounts, and receipt generation.",
  icons: {
    icon: "/printLogo.png",
    apple: "/printLogo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${bebasNeue.variable} antialiased`}
      >
        <SessionProvider>
          <ThemeHydration />
          <Navbar />
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}


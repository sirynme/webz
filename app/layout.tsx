import React from "react";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar, type NavUser } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getSessionFromCookies } from "@/lib/auth";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://dwtor.cloud"),
  title: {
    default: "DWTor.cloud — Open, Deep & Dark Web Data APIs for AI & Intelligence",
    template: "%s | DWTor.cloud",
  },
  description:
    "Structured Open Web, Deep Web, and Dark Web intelligence APIs for cybersecurity, threat triage, breach monitoring, NHI discovery, and enterprise AI pipelines.",
  openGraph: {
    title: "DWTor.cloud — Open, Deep & Dark Web Data APIs",
    description:
      "Real-time JSON feeds across Open News, Blogs, Forums, Tor, I2P, Telegram, Breaches, NHI secrets, and MFA Bypass Cookies.",
    url: "https://dwtor.cloud",
    siteName: "DWTor.cloud",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DWTor.cloud — Web Data for AI & Intelligence Products",
    description:
      "Self-service Open Web and Dark Web intelligence APIs with $5 free sandbox credits.",
  },
  alternates: {
    canonical: "https://dwtor.cloud",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSessionFromCookies();
  const initialUser: NavUser | null = session
    ? {
        id: session.userId,
        fullName: session.fullName,
        email: session.email,
        role: session.role,
      }
    : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "DWTor.cloud",
        url: "https://dwtor.cloud",
        email: "contact@dwtor.cloud",
      },
      {
        "@type": "SoftwareApplication",
        name: "DWTor.cloud Threat & Web Data APIs",
        applicationCategory: "SecurityApplication",
        operatingSystem: "Cloud",
        url: "https://dwtor.cloud/api/v1/",
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-slate-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Navbar key={initialUser?.id ?? "anon"} initialUser={initialUser} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

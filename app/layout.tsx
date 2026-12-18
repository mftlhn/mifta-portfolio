import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { cn } from "@/lib/utils";
import { SITE_URL } from "@/lib/site";
import SiteControls from "@/components/site-controls";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Miftakhussolikhin's Portfolio",
  // title: "MIFTAKHUSSOLIKHIN PORTFOLIO",
  description: "Miftakhussolikhin's Portfolio - A showcase of my projects, skills, and experience as a software developer. Explore my work and get in touch!",
  alternates: {
    types: {
      "application/rss+xml": [{ url: "/rss.xml", title: "Blog RSS" }],
    },
  },
  openGraph: {
    type: "website",
    siteName: "Miftakhussolikhin's Portfolio",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
  },
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="id" className={cn("font-sans", geist.variable)} suppressHydrationWarning>
      <body>
        <script src="/theme.js" />
        <SiteControls />
        {children}
        <Analytics />
      </body>
    </html>
  );
}

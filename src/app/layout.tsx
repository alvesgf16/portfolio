import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";

import { resume } from "@/content/resume/resume";

import type { Intro } from "@/types/domain/intro";

import "./globals.css";
import "./print.css";

function documentMetadataFromIntro(intro: Intro) {
  return {
    title: `${intro.name} · ${intro.title}`,
    description: `${intro.title} based in ${intro.location}.`,
  };
}

const sourceSans = localFont({
  src: "./fonts/source-sans-3-latin-wght-normal.woff2",
  variable: "--font-source-sans",
  weight: "200 900",
});

const sourceSerif = localFont({
  src: "./fonts/source-serif-4-latin-wght-normal.woff2",
  variable: "--font-source-serif",
  weight: "200 900",
});

const documentMetadata = documentMetadataFromIntro(resume.intro);
const publicSiteUrl = "https://alvesgf.com";

export const metadata: Metadata = {
  metadataBase: new URL(publicSiteUrl),
  title: documentMetadata.title,
  description: documentMetadata.description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: documentMetadata.title,
    description: documentMetadata.description,
    type: "website",
    url: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sourceSans.variable} ${sourceSerif.variable}`}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}

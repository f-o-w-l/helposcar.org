import "./globals.css";
import "lenis/dist/lenis.css";

import type { Metadata } from "next";
import { Mulish, Titan_One } from "next/font/google";
import ReactLenis from "lenis/react";

import { baseUrl } from "./constants";

const mulish = Mulish({
  subsets: ["latin"],
  variable: "--font-mulish",
});

const titanOne = Titan_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-titan",
});

export const metadata: Metadata = {
  title: "The OSCAR Foundation | Help Oscar help New Mexico pets",
  description:
    "The OSCAR Foundation gives New Mexico pet owners financial help, based on need, for surgery and physical rehabilitation. Apply for help or donate.",
  keywords:
    "financial help for pet rehabilitation, Oscar, OSCAR Foundation, rehabilitation, dog rehabilitation, cat rehab",
  robots: "index, follow",
  verification: {
    google: [
      "1vvnB44QrOa91kgYIsYc1dbpV9kb8sWfBjoTcLPn1d8",
      "3Cr6AejD5sGucb8mgXXQW6mXrFtlMRDAXvXdk6zU1hE",
    ],
    other: {
      "msvalidate.01": "684705DD8FC42BAC09FCFFB2FD1928E8",
    },
  },
  alternates: {
    canonical: baseUrl,
  },
  openGraph: {
    type: "website",
    url: baseUrl,
    title: "The OSCAR Foundation",
    description: "Help us give hope to other pets like Oscar that need it.",
    images: [`${baseUrl}/assets/happy-face.webp`],
  },
  twitter: {
    card: "summary_large_image",
    title: "The OSCAR Foundation",
    description:
      "Financial help for New Mexico pets that need surgery or physical rehabilitation.",
    images: [`${baseUrl}/assets/happy-face.webp`],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#b18bd5" />
      </head>
      <body
        suppressHydrationWarning
        className={`${mulish.variable} ${titanOne.variable}`}
      >
        <ReactLenis
          root
          options={{
            anchors: true,
          }}
        />
        {children}
      </body>
    </html>
  );
}

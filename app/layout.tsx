import type { Metadata } from "next";
import { DM_Sans, Syne } from "next/font/google";
import "./globals.css";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "ROI Rechner Roboterautomation | VKE Solutions",
    template: "%s | VKE Solutions",
  },
  description:
    "Berechnen Sie Amortisation, Einsparpotenzial und ROI einer Roboterzelle für Ihre Fertigung. Kostenloser ROI Rechner für Roboterautomation von VKE.",
  keywords: [
    "ROI Rechner Roboterautomation",
    "Roboterzelle ROI",
    "Amortisation Roboter",
    "Automatisierung Rechner",
    "Fertigung automatisieren",
    "VKE Solutions",
  ],
  openGraph: {
    title: "ROI Rechner Roboterautomation | VKE Solutions",
    description:
      "Berechnen Sie Amortisation, Einsparpotenzial und ROI einer Roboterzelle für Ihre Fertigung.",
    type: "website",
    locale: "de_DE",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="de"
      className={`${syne.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-body">{children}</body>
    </html>
  );
}

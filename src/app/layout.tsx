import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getSiteUrl } from "@/lib/site-url";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#08090D",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Creative Tanks | Award-Winning Digital Agency & Innovation Team",
    template: "%s | Creative Tanks",
  },
  description:
    "We Build. We Innovate. We Deliver. Creative Tanks is a premier technology innovation collective building high-speed websites starting from ₹1,399, mobile apps, SaaS, and AI-driven platforms.",
  keywords: [
    "Creative Tanks",
    "Digital Agency",
    "Website Development",
    "Mobile Apps",
    "AI & Machine Learning",
    "SaaS Development",
    "Hackathon Winners",
    "Custom Software",
    "Next.js Development",
    "Three.js 3D Web",
  ],
  authors: [{ name: "Creative Tanks Team" }],
  icons: {
    icon: "/images/logo.png",
    shortcut: "/images/logo.png",
    apple: "/images/logo.png",
  },
  openGraph: {
    title: "Creative Tanks | Award-Winning Digital Agency & Innovation Team",
    description:
      "Turning bold ideas into powerful digital experiences. Explore our hackathon achievements, client projects, and interactive 3D requirement builder.",
    url: "https://creativetanks.com",
    siteName: "Creative Tanks",
    images: [
      {
        url: "/images/ui-reference.jpg",
        width: 1200,
        height: 630,
        alt: "Creative Tanks - Digital Agency & Innovation Team",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Creative Tanks | We Build. We Innovate. We Deliver.",
    description:
      "From hackathon victories to enterprise digital platforms. Custom websites starting from ₹1,399.",
    images: ["/images/ui-reference.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-[#08090D] text-white selection:bg-[#FF6B35] selection:text-white">
        {children}
      </body>
    </html>
  );
}

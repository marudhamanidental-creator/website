import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import { clinic } from "@/lib/clinic";
import { shareImage } from "@/lib/seo";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const sora = Sora({ variable: "--font-sora", subsets: ["latin"], display: "swap", weight: ["300", "400", "500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL(clinic.url),
  title: {
    default: `${clinic.name} | Dentist in ${clinic.address.city}`,
    template: `%s | ${clinic.name}`,
  },
  description: `Implants, root canals, braces, aligners, oral surgery and family dentistry in ${clinic.address.city}. Request an appointment online.`,
  applicationName: clinic.name,
  openGraph: { type: "website", siteName: clinic.name, locale: "en_IN", images: [shareImage] },
  twitter: { card: "summary_large_image", images: [shareImage.url] },
  icons: { icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/icon.png", type: "image/png", sizes: "512x512" }], apple: "/apple-touch-icon.png" },
  verification: clinic.integrations.searchConsole ? { google: clinic.integrations.searchConsole } : undefined,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#F7F5F0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${sora.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

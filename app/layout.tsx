import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import { StoreProvider } from "@/lib/store";
import Shell from "@/components/Shell";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-outfit", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://sharewardrobebd.com"),
  title: { default: "ShareWardrobe BD – buy, sell and rent clothes", template: "%s · ShareWardrobe BD" },
  description: "Buy, sell and rent pre-loved dresses, sarees, wedding wear and more in Bangladesh.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#201D2E" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={outfit.variable}>
      <body>
        <StoreProvider>
          <Shell>{children}</Shell>
        </StoreProvider>
      </body>
    </html>
  );
}

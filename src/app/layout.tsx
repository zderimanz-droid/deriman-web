import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter, JetBrains_Mono } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#F6F6F3",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: "Deriman Santos Santana · 3000 m obstáculos",
    template: "%s · Deriman Santos Santana",
  },
  description:
    "Web oficial de Deriman Santos Santana, atleta sub-23 español de 3000 m obstáculos (Las Palmas de Gran Canaria / Valencia, club Tenerife CajaCanarias). Traductor de ritmos, marcas oficiales, entrenos y media kit.",
  keywords: [
    "Deriman Santos Santana",
    "3000 m obstáculos",
    "atletismo sub-23",
    "Tenerife CajaCanarias",
    "Las Palmas de Gran Canaria",
    "Valencia",
    "pista corta",
    "récord de Canarias",
  ],
  authors: [{ name: "Deriman Santos Santana" }],
  openGraph: {
    type: "website",
    locale: "es_ES",
    title: "Deriman Santos Santana · Atleta sub-23 de 3000 m obstáculos",
    description:
      "Traductor editorial de ritmos, marcas oficiales (8:22.07 · 8:58 · 14:58), resultados y media kit.",
    siteName: "Deriman Santos Santana",
  },
  twitter: {
    card: "summary",
    title: "Deriman Santos Santana · 3000 m obstáculos",
    description:
      "Atleta sub-23 español de 3000 m obstáculos · Tenerife CajaCanarias. Traductor de ritmos, marcas y media kit.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${barlowCondensed.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg-base text-text-primary pb-24 md:pb-0">
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}

import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: {
    default: "Deriman Santos Santana · 3000 m obstáculos",
    template: "%s · Deriman Santos Santana",
  },
  description:
    "Web oficial de Deriman Santos Santana, atleta sub-23 español de 3000 m obstáculos (Las Palmas de Gran Canaria, entrenando en Valencia, club Tenerife CajaCanarias). Marcas oficiales, historial, simulador de pista y media kit.",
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
      "Marcas oficiales (8:22.07 en 3000 m PC · 8:58 en 3000 m obstáculos · 14:58 en 5000 m), historial deportivo, laboratorio técnico y media kit para marcas.",
    siteName: "Deriman Santos Santana",
  },
  twitter: {
    card: "summary",
    title: "Deriman Santos Santana · 3000 m obstáculos",
    description:
      "Atleta sub-23 español de 3000 m obstáculos · Tenerife CajaCanarias. Marcas oficiales, resultados y media kit.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${barlowCondensed.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg-base text-text-primary">
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}

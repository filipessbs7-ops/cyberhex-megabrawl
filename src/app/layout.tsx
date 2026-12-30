import type { Metadata } from "next";
import { Anton, Archivo } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo" });

export const metadata: Metadata = {
  title: "MegaBrawl: Guardiões da Cidade — Auto-Battler Tático",
  description:
    "Auto-battler tático com coleta de mascotes, sinergias de combate e a mais brilhante sátira do universo Pay-to-Win!",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={`${anton.variable} ${archivo.variable} bg-slate-950 font-sans antialiased text-slate-100`}>
        {children}
      </body>
    </html>
  );
}

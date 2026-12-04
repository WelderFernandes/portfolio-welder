import type { Metadata, Viewport } from "next";
import { Inter_Tight, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "800"],
  variable: "--font-inter-tight",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

const description =
  "Portfólio de Welder Nascimento Fernandes, desenvolvedor fullstack especializado em React, Node.js, TypeScript e desenvolvimento mobile.";

export const metadata: Metadata = {
  title: "Welder Nascimento Fernandes - Desenvolvedor Fullstack",
  description,
  keywords: ["desenvolvedor", "fullstack", "react", "nodejs", "typescript", "javascript", "portfolio"],
  authors: [{ name: "Welder Nascimento Fernandes" }],
  openGraph: {
    title: "Welder Nascimento Fernandes - Desenvolvedor Fullstack",
    description,
    type: "website",
    locale: "pt_BR",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e9eceb" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1517" },
  ],
};

// Roda antes da pintura: liga as animações e aplica o tema salvo (ou o do sistema) sem piscar
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))d.classList.add('dark')}catch(e){}})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${interTight.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <head>
        {/* Liga os estados iniciais das animações só quando há JS (sem JS, tudo aparece) e aplica o tema */}
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

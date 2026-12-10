import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Outfit, Figtree } from "next/font/google";
import "./globals.css";
import ObservatoryBridge from "@/components/common/ObservatoryBridge";
import NavigationProgress from "@/components/common/NavigationProgress";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { ThemeBootstrap, ThemeProvider } from "@/components/theme";
import { publicEnv } from "@/shared/config/env";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-h",
  display: "swap",
});

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-b",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#15524D",
};

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.appUrl),
  title: {
    default: "MOVEN · Núcleo de Missões · Igreja UNASP-HT",
    template: "%s | MOVEN · UNASP-HT",
  },
  description:
    "Escola de Missões e Missão Amazonas 2027. Movidos pelo amor. Enviados para servir.",
  applicationName: "MOVEN · Núcleo de Missões",
  authors: [{ name: "MOVEN · Igreja UNASP-HT" }],
  creator: "MOVEN · UNASP-HT",
  keywords: [
    "MOVEN",
    "Missões",
    "UNASP",
    "UNASP-HT",
    "Escola de Missões",
    "Missão Amazonas 2027",
    "Salva-Vidas Amazônia",
    "SVA",
    "Voluntariado Adventista",
    "Lojinha MOVEN",
  ],
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${outfit.variable} ${figtree.variable}`}
    >
      <head>
        <ThemeBootstrap />
      </head>
      <body className="min-h-screen flex flex-col antialiased selection:bg-moven-olive selection:text-[#0B2422]">
        <ThemeProvider>
          <Suspense fallback={null}>
            <NavigationProgress />
            <ObservatoryBridge />
          </Suspense>
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

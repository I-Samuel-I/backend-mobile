import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const outfit = localFont({ src: "../../public/assets/fonts/outfit-bold.ttf", variable: "--font-heading", display: "swap", weight: "700" });
const jakarta = localFont({ src: "../../public/assets/fonts/plus-jakarta-sans-regular.ttf", variable: "--font-body", display: "swap", weight: "400" });

export const metadata: Metadata = {
  title: { default: "ComeAí — Grandes sabores, perto de você", template: "%s | ComeAí" },
  description: "Encontre restaurantes, explore cardápios e escolha seus favoritos com o ComeAí. Patos - PB.",
  icons: { icon: "/assets/comeai-logo.png" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#FF6B35" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body className={`${outfit.variable} ${jakarta.variable}`}><a href="#main-content" className="skip-link">Pular para o conteúdo</a>{children}</body></html>;
}

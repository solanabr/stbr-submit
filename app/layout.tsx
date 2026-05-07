import type { Metadata } from "next";
import { Bricolage_Grotesque, Silkscreen } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const silkscreen = Silkscreen({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-silkscreen",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Demo Day — Superteam Brasil × The Garage",
  description:
    "Submeta seu pitch deck pro Demo Day do The Garage. Solana × Brasil.",
  openGraph: {
    title: "Demo Day — Superteam Brasil × The Garage",
    description:
      "Submeta seu pitch deck pro Demo Day do The Garage. Solana × Brasil.",
    locale: "pt_BR",
    type: "website",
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
      className={`${bricolage.variable} ${silkscreen.variable}`}
    >
      <body className="font-sans">{children}</body>
    </html>
  );
}

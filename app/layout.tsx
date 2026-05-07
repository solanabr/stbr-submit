import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Submeter Projeto — Superteam Brasil",
  description:
    "Envie seu pitch deck e mostre seu projeto pra equipe do Superteam Brasil.",
  openGraph: {
    title: "Submeter Projeto — Superteam Brasil",
    description: "Envie seu pitch deck e mostre seu projeto pra gente.",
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
    <html lang="pt-BR" className={bricolage.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}

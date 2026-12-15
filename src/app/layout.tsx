import type { Metadata } from "next";

import "./globals.css";
import { Inter } from 'next/font/google'
const inter = Inter({ subsets: ['latin'] });

// Páginas estáticas (/ e /obrigado) saíam com s-maxage de 1 ano, e a CDN
// guardava esse HTML pelo mesmo tempo. Com 1 hora (e expireTime no
// next.config), uma página adulterada fica no cache da CDN por no máximo 2 horas.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Pesquisa de Satisfação",
  description: "Mart Minas",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
    <head>
      <meta name="google" content="notranslate" />
    </head>
    <body className={inter.className}>{children}</body>
  </html>
  );
}

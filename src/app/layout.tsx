import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "mepresento | Tu trabajo habla por ti",
    template: "%s | mepresento",
  },
  description:
    "Crea tu perfil profesional, muestra tus trabajos y conecta con nuevos clientes.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-CL" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}

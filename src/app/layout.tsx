import type { Metadata } from "next";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pablo Miguel Ilustración — Libros Infantiles y Acuarela Digital",
  description:
    "Portafolio de Pablo Miguel, ilustrador editorial y de libros infantiles especializado en acuarela digital y creación de personajes. Consulta el costo estimado de tu proyecto.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="font-sans bg-white text-ink selection:bg-accent-soft selection:text-accent-dark">
        {children}
      </body>
    </html>
  );
}

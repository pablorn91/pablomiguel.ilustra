import type { Metadata } from "next";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pablo Miguel Illustration — Children's Books & Digital Watercolor",
  description:
    "Portfolio of Pablo Miguel, editorial and children's book illustrator specializing in digital watercolor, character design and complete picture books. Estimate your project cost.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans bg-white text-ink selection:bg-accent-soft selection:text-accent-dark">
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "./globals.css";

const SITE_URL = "https://pablomiguel-ilustra.vercel.app";
const TITLE =
  "Pablo Miguel Illustration — Children's Books & Digital Watercolor";
const DESCRIPTION =
  "Portfolio of Pablo Miguel, editorial and children's book illustrator specializing in digital watercolor, character design and complete picture books. Estimate your project cost.";
const HERO_IMAGE = "/illustrations/illus.%20of%20page%2016-17.jpg";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  verification: {
    google: "p1teP8twOPR8pZSbodZtk1v455ZgrHlBIe-CfhMqzEY",
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Pablo Miguel Illustration",
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_US",
    images: [
      {
        url: HERO_IMAGE,
        alt: "Puppies Chasing Light in the Meadow — Digital watercolor double-page spread by Pablo Miguel",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [HERO_IMAGE],
  },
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

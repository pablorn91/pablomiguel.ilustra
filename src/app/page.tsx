import PortfolioExperience from "@/components/PortfolioExperience";
import { getPublicContent } from "@/lib/content";
import { COPY } from "@/data/i18n";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { items, usingSamples, heroItem, processVisuals } =
    await getPublicContent();
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": "https://pablomiguel-ilustra.vercel.app/#pablo-miguel",
        name: "Pablo Miguel",
        jobTitle: "Editorial and children's book illustrator",
        url: "https://pablomiguel-ilustra.vercel.app/",
        email: "pablomiguel.ilustra@gmail.com",
        sameAs: [
          "https://www.instagram.com/pablomiguel.ilustra/",
          "https://www.facebook.com/pablomiguel.ilustra",
          "https://www.tiktok.com/@pablomiguel.ilustra",
        ],
      },
      {
        "@type": "Service",
        name: "Complete picture book illustration",
        serviceType: "Children's book illustration",
        provider: {
          "@id": "https://pablomiguel-ilustra.vercel.app/#pablo-miguel",
        },
        areaServed: "Worldwide",
        description:
          "Complete picture book illustration in digital watercolor, with character design, storyboard and print-ready files. Typical timeline: 5–8 weeks.",
        offers: {
          "@type": "Offer",
          priceCurrency: "USD",
          priceSpecification: {
            "@type": "PriceSpecification",
            minPrice: 950,
            maxPrice: 1200,
            priceCurrency: "USD",
          },
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: COPY.en.faq.items.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <PortfolioExperience
      items={items}
      usingSamples={usingSamples}
      heroItem={heroItem}
        processVisuals={processVisuals}
      />
    </>
  );
}

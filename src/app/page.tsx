import PortfolioExperience from "@/components/PortfolioExperience";
import { getPublicContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { items, usingSamples, heroItem, processVisuals } =
    await getPublicContent();
  return (
    <PortfolioExperience
      items={items}
      usingSamples={usingSamples}
      heroItem={heroItem}
      processVisuals={processVisuals}
    />
  );
}

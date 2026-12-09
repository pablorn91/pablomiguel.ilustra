import PortfolioExperience from "@/components/PortfolioExperience";
import { getPortfolioGallery } from "@/lib/gallery";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const { items, usingSamples } = getPortfolioGallery();
  return <PortfolioExperience items={items} usingSamples={usingSamples} />;
}

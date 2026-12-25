import type { Metadata } from "next";
import DashboardClient from "@/components/DashboardClient";
import { isAdminConfigured, isAuthenticatedAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [authenticated, adminConfigured] = await Promise.all([
    isAuthenticatedAdmin(),
    Promise.resolve(isAdminConfigured()),
  ]);

  return (
    <DashboardClient
      initialAuthenticated={authenticated}
      adminConfigured={adminConfigured}
    />
  );
}

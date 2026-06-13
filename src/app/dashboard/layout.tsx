import { redirect } from "next/navigation";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { getCurrentProfile } from "@/lib/data/loan";

export default async function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, email } = await getCurrentProfile();

  if (!email) {
    redirect("/login");
  }

  return (
    <DashboardLayout fullName={profile?.full_name ?? null} email={email}>
      {children}
    </DashboardLayout>
  );
}

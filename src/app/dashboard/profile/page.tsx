import { User } from "lucide-react";
import { EmptyState } from "@/components/dashboard/empty-state";
import { getCurrentProfile, getPrimaryLoan } from "@/lib/data/loan";
import { ProfileForm } from "./profile-form";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function ProfilePage() {
  const { profile } = await getCurrentProfile();

  if (!profile) {
    return <EmptyState icon={User} title="We couldn't load your profile" />;
  }

  const loan = await getPrimaryLoan(profile.id);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Profile</h1>
      <ProfileForm profile={profile} />

      {loan ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Your Team</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase text-slate-500">
                  Loan Officer
                </dt>
                <dd className="text-sm font-medium text-slate-900">
                  {loan.assigned_loan_officer ?? "Not yet assigned"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase text-slate-500">
                  Processor
                </dt>
                <dd className="text-sm font-medium text-slate-900">
                  {loan.assigned_processor ?? "Not yet assigned"}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Profile } from "@/types/database";

export function ProfileCard({ profile }: { profile: Profile }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Your Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase text-slate-500">
              Full Name
            </dt>
            <dd className="text-sm font-medium text-slate-900">
              {profile.full_name ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-slate-500">
              Email
            </dt>
            <dd className="text-sm font-medium text-slate-900">
              {profile.email ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-slate-500">
              Phone
            </dt>
            <dd className="text-sm font-medium text-slate-900">
              {profile.phone ?? "—"}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}

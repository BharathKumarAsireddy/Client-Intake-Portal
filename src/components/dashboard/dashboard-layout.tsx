import { Sidebar } from "./sidebar";
import { TopNav } from "./top-nav";

export function DashboardLayout({
  fullName,
  email,
  children,
}: {
  fullName: string | null;
  email: string | null;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex min-h-screen flex-1 flex-col">
        <TopNav fullName={fullName} email={email} />
        <main className="flex-1 px-4 py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

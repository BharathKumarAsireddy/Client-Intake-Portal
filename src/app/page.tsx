import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-slate-50 px-6 text-center">
      <div className="max-w-md space-y-6">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Borrower Portal
        </h1>
        <p className="text-slate-600">
          Track your loan application status, see what documents are needed,
          and securely upload files — all in one place.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild size="lg">
            <Link href="/login">Log in</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/register">Create an account</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

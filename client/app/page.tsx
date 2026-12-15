import Link from "next/link";
import { BrandLogo } from "@/components/shared/brand-logo";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <BrandLogo className="h-12 w-auto" />
      <h1 className="text-brand-navy text-3xl font-bold">Your Next Career Starts Here.</h1>
      <p className="text-text-body max-w-xl">
        The application foundation is in place. Product features are added in later phases.
      </p>
      <Link
        href="/health"
        className="text-brand-emerald-text font-medium underline underline-offset-4"
      >
        Check system health
      </Link>
    </main>
  );
}

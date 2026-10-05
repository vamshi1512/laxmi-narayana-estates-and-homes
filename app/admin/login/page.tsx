import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin";
import { Wordmark } from "@/components/chrome";
import { isAdmin } from "@/lib/auth";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  if (await isAdmin()) redirect("/admin");
  return (
    <main id="main" className="login-page">
      <div className="login-brand">
        <Link href="/">
          <Wordmark />
        </Link>
        <h1>
          A clear view
          <br />
          of your business.
        </h1>
        <p>Property management and private customer enquiries.</p>
      </div>
      <div className="login-panel">
        <span className="eyebrow">AUTHORISED TEAM MEMBERS</span>
        <h2>Welcome back.</h2>
        <p>Sign in to manage your properties and enquiries.</p>
        <LoginForm sessionExpired={(await searchParams).reason === "session"} />
        <Link href="/" className="text-link">
          Return to website
        </Link>
      </div>
    </main>
  );
}

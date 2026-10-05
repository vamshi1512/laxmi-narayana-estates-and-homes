"use client";
import { business } from "@/lib/contact";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="not-found">
      <h1>We couldn’t load this page.</h1>
      <p>Please try again. Rajeev is also available directly.</p>
      <div className="button-row">
        <button className="button navy" onClick={reset}>
          Try again
        </button>
        <a className="button outline" href={business.tel}>
          Call Rajeev
        </a>
      </div>
    </main>
  );
}

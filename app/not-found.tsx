import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="not-found">
      <p className="eyebrow">404 · A DIFFERENT DIRECTION</p>
      <h1>
        This page has moved
        <br />
        out of view.
      </h1>
      <p>Explore the project collection or speak with us for help.</p>
      <div className="button-row">
        <Link className="button navy" href="/">
          Back to home
        </Link>
        <Link className="button outline" href="/properties">
          Explore properties
        </Link>
      </div>
    </main>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <main className="error-screen">
      <p className="micro-label">EstatePilot</p>
      <h1>Page not found</h1>
      <p>
        This address does not exist in the fictional demonstration workspace.
        Your saved work stays in this browser.
      </p>
      <div className="error-actions">
        <Link className="btn primary" href="/">
          Return to EstatePilot
        </Link>
      </div>
    </main>
  );
}

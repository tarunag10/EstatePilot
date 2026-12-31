"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorScreen({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("EstatePilot screen error", error);
  }, [error]);

  return (
    <main className="error-screen">
      <p className="micro-label">EstatePilot</p>
      <h1>This screen could not be displayed</h1>
      <p>
        An unexpected problem stopped the workspace from rendering. Saved
        fictional work stays in this browser. Reload the workspace to continue,
        or export a backup from Practice overview after reloading.
      </p>
      <div className="error-actions">
        <button className="btn primary" onClick={() => retry()}>
          Try again
        </button>
        <Link className="btn" href="/">
          Reload workspace
        </Link>
      </div>
    </main>
  );
}

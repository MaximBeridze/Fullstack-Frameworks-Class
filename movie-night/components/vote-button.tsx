"use client";

import { useState } from "react";

export function VoteButton({ movieId }: { movieId: number }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function vote() {
    setPending(true);
    setMessage(null);

    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId }),
      });

      const body = await res.json();

      if (res.status === 201) {
        setMessage(`Thanks! ${body.count} votes now.`);
      } else {
        setMessage(body.error);
      }
    } catch {
      setMessage("Network error: try again.");
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={vote}
        disabled={pending}
        className="rounded border px-4 py-2 disabled:opacity-60"
      >
        {pending ? "Voting..." : "Vote for tonight"}
      </button>

      <p aria-live="polite" className="mt-2 text-sm">
        {message}
      </p>
    </div>
  );
}
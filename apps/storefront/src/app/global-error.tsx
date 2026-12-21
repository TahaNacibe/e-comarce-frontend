"use client";
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en"><body style={{ fontFamily: "system-ui", display: "grid", placeItems: "center", minHeight: "100dvh", textAlign: "center" }}>
      <div><h1>The store is unavailable right now</h1><p>Try again in a moment.</p><button onClick={reset} style={{ padding: "10px 20px", borderRadius: 999 }}>Try again</button></div>
    </body></html>
  );
}

"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="wrap page">
      <h1>This page stopped working</h1>
      <p className="lead">Try again. If it keeps happening, reload the page.</p>
      <div className="mt-8"><button type="button" className="btn btn-brand" onClick={reset}>Try again</button></div>
    </main>
  );
}

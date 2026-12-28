"use client";

import { useState } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */

type FeedbackState = "idle" | "thumbs-up-done" | "thumbs-down-form" | "submitting" | "done";

interface FeedbackWidgetProps {
  blocks: any[];
  sourceHtml?: string;
  inputSource?: string;
  pageUrl?: string;
}

export function FeedbackWidget({ blocks, sourceHtml, inputSource, pageUrl }: FeedbackWidgetProps) {
  const [state, setState] = useState<FeedbackState>("idle");
  const [comment, setComment] = useState("");

  const submit = async (rating: "up" | "down", commentText?: string) => {
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          comment: commentText || undefined,
          blocksJson: rating === "down" ? blocks : undefined,
          sourceHtml: rating === "down" ? sourceHtml : undefined,
          inputSource,
          pageUrl: pageUrl || window.location.pathname,
        }),
      });
    } catch {
      // Silently fail — feedback is best-effort
    }
  };

  const handleThumbsUp = async () => {
    setState("thumbs-up-done");
    await submit("up");
  };

  const handleThumbsDown = () => {
    setState("thumbs-down-form");
  };

  const handleSubmitComment = async () => {
    setState("submitting");
    await submit("down", comment);
    setState("done");
  };

  if (state === "thumbs-up-done" || state === "done") {
    return <p className="py-2.5" role="status">Thanks, that helps.</p>;
  }

  if (state === "thumbs-down-form" || state === "submitting") {
    return (
      <div className="w-full py-3">
        <label htmlFor="feedback" className="font-semibold text-foreground">What went wrong?</label>
        <textarea
          id="feedback"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="mt-2 block min-h-[90px] w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
          autoFocus
          disabled={state === "submitting"}
        />
        <p className="mt-2">Your converted content is sent along so we can find the problem.</p>
        <div className="mt-3 flex items-center gap-5">
          <button type="button" className="btn btn-brand" onClick={handleSubmitComment} disabled={state === "submitting"}>
            {state === "submitting" ? "Sending" : "Send"}
          </button>
          <button type="button" className="btn-plain" onClick={() => setState("idle")} disabled={state === "submitting"}>Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <span>Did it come out right?</span>
      <button type="button" className="btn-plain" onClick={handleThumbsUp}>Yes</button>
      <button type="button" className="btn-plain" onClick={handleThumbsDown}>No</button>
    </div>
  );
}

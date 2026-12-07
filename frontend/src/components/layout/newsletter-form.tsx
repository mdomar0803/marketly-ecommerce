"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import { getApiErrorMessage } from "@/lib/api-error";
import { subscribeNewsletter } from "@/lib/content-api";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setError("Enter your email address to subscribe.");
      setMessage(null);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setMessage(null);

    try {
      const response = await subscribeNewsletter(trimmed);
      setMessage(
        response?.msg ?? "You're subscribed! Watch your inbox for updates.",
      );
      setEmail("");
    } catch (submitError) {
      setError(
        getApiErrorMessage(
          submitError,
          "We could not subscribe you. Please try again.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <form
        className="flex w-full items-center overflow-hidden rounded-full bg-background shadow-sm ring-1 ring-border"
        onSubmit={onSubmit}
        noValidate
      >
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Your email address"
          aria-label="Email address"
          aria-invalid={Boolean(error)}
          disabled={isSubmitting}
          className="h-14 flex-1 bg-transparent px-6 text-sm outline-none placeholder:text-muted-foreground disabled:opacity-70"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-14 shrink-0 items-center gap-2 rounded-full bg-primary px-8 font-heading text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Subscribing…
            </>
          ) : (
            "Subscribe"
          )}
        </button>
      </form>

      {message && (
        <p className="mt-2 px-2 text-xs font-medium text-primary" role="status">
          {message}
        </p>
      )}
      {error && (
        <p className="mt-2 px-2 text-xs font-medium text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
"use client";

import {
  type SyntheticEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Script from "next/script";

import styles from "./ContactForm.module.css";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!;

export default function ContactForm() {
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [turnstileReady, setTurnstileReady] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  const renderWidget = useCallback(() => {
    if (!window.turnstile || !widgetRef.current || widgetIdRef.current) {
      return;
    }
    const widgetId = window.turnstile.render(widgetRef.current, {
      sitekey: SITE_KEY,
      action: "contact",
      callback: () => setTurnstileReady(true),
      "expired-callback": () => setTurnstileReady(false),
      "error-callback": () => setTurnstileReady(false),
      "timeout-callback": () => setTurnstileReady(false),
    });
    if (typeof widgetId === "string") {
      widgetIdRef.current = widgetId;
    }
  }, []);

  useEffect(() => {
    renderWidget();

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
        setTurnstileReady(false);
      }
    };
  }, [renderWidget]);

  async function submit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    setIsSubmitting(true);
    setStatus("Sending...");
    try {
      const formData = new FormData(form);
      const body = new URLSearchParams(
        formData as unknown as Record<string, string>,
      );

      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });

      if (response.ok) {
        form.reset();
        setStatus("Your message has been sent.");
      } else {
        setStatus("Your message could not be sent. Please try again.");
      }
    } catch {
      setStatus("Your message could not be sent. Please try again.");
    } finally {
      // Reset the widget after submission attempt to allow a fresh challenge on retry
      if (window.turnstile && widgetIdRef.current) {
        setTurnstileReady(false);
        window.turnstile.reset(widgetIdRef.current);
      }
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={renderWidget}
      />
      <form action="/api/contact" method="post" onSubmit={submit}>
        <div className={styles.grid}>
          <label>
            Name
            <input name="name" autoComplete="name" maxLength={100} required />
          </label>
          <label>
            Email
            <input
              name="email"
              type="email"
              autoComplete="email"
              maxLength={200}
              required
            />
          </label>
          <label>
            Message
            <textarea name="message" maxLength={5000} required />
          </label>
          <label className={styles.honeypot} aria-hidden="true">
            Check this for priority processing.
            <input name="enablefastpriority" tabIndex={-1} autoComplete="off" />
          </label>
          <div ref={widgetRef} />
          <button
            className="btn"
            type="submit"
            disabled={!turnstileReady || isSubmitting}
          >
            {isSubmitting ? "Sending..." : "Send message"}
          </button>
          <p className={styles.status} role="status" aria-live="polite">
            {status}
          </p>
        </div>
      </form>
    </>
  );
}

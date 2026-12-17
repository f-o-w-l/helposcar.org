"use client";

import { type SyntheticEvent, useState } from "react";

import styles from "./ContactForm.module.css";

export default function ContactForm() {
  const [status, setStatus] = useState("");

  async function submit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const body = new URLSearchParams();
    body.set("name", String(fields.get("name") ?? ""));
    body.set("email", String(fields.get("email") ?? ""));
    body.set("message", String(fields.get("message") ?? ""));
    body.set(
      "enablefastpriority",
      String(fields.get("enablefastpriority") ?? ""),
    );

    setStatus("Sending...");
    try {
      const response = await fetch(form.action, { method: "POST", body });
      setStatus(
        response.ok
          ? "Your message has been sent."
          : "Your message could not be sent. Please try again.",
      );
    } catch {
      setStatus("Your message could not be sent. Please try again.");
    }
  }

  return (
    <form
      id="contact-form"
      action="/api/contact"
      method="post"
      onSubmit={submit}
    >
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
        <button className="btn" type="submit">
          Send message
        </button>
        <p
          className={styles.status}
          id="form-status"
          role="status"
          aria-live="polite"
        >
          {status}
        </p>
      </div>
    </form>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Page not found | The OSCAR Foundation",
  alternates: {
    canonical: null,
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link
          className={styles.mark}
          href="/"
          aria-label="The OSCAR Foundation, home"
        >
          <Image
            className="b"
            src="/assets/logo-black.svg"
            alt="The OSCAR Foundation"
            width="1096"
            height="416"
          />
        </Link>
      </header>
      <main className={styles.content}>
        <div className={styles.paw} aria-hidden="true">
          <svg viewBox="0 0 24 24" role="img" aria-label="OSCAR paw">
            <title>OSCAR paw</title>
            <ellipse
              cx="6"
              cy="7"
              rx="2.4"
              ry="3.2"
              transform="rotate(-28 6 7)"
            />
            <ellipse cx="12" cy="5" rx="2.4" ry="3.2" />
            <ellipse
              cx="18"
              cy="7"
              rx="2.4"
              ry="3.2"
              transform="rotate(28 18 7)"
            />
            <ellipse
              cx="21"
              cy="12"
              rx="2.2"
              ry="3"
              transform="rotate(45 21 12)"
            />
            <path d="M12 10.2c-4.2 0-7.2 3.4-7.2 7.1 0 2.2 1.7 3.2 3.5 2.3 1.1-.6 2.3-.8 3.7-.8s2.6.2 3.7.8c1.8.9 3.5-.1 3.5-2.3 0-3.7-3-7.1-7.2-7.1Z" />
          </svg>
        </div>
        <p className={styles.code}>404</p>
        <h1>We couldn&apos;t find that page</h1>
        <p className={styles.lead}>
          The page may have moved, or the address may be incorrect.
        </p>
        <Link className="btn" href="/">
          Return home
        </Link>
      </main>
    </div>
  );
}

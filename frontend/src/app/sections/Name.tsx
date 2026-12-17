"use client";

import { forwardRef, useEffect, useRef, useState } from "react";

import styles from "./Name.module.css";

const Name = forwardRef<HTMLElement>(function Name(_, forwardedRef) {
  const [revealed, setRevealed] = useState(false);
  const firstParagraphRef = useRef<HTMLParagraphElement>(null);
  const secondParagraphRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const paragraphs = [
      firstParagraphRef.current,
      secondParagraphRef.current,
    ].filter(
      (paragraph): paragraph is HTMLParagraphElement => paragraph !== null,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setRevealed(true);
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    paragraphs.forEach((paragraph) => observer.observe(paragraph));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={forwardedRef}
      className={styles.name}
      id="name"
      aria-label="What OSCAR stands for"
    >
      <h2 className="sr-only">What OSCAR stands for</h2>
      <p className={styles.acronym}>
        <span>
          <b>O</b>rganization
        </span>
        <span>for</span>
        <span>
          <b>S</b>pecialized
        </span>
        <span>
          <b>C</b>are
        </span>
        <span>in</span>
        <span>
          <b>A</b>nimal
        </span>
        <span>
          <b>R</b>ehabilitation
        </span>
      </p>
      <div className={styles.columns}>
        <p
          ref={firstParagraphRef}
          className={`rise${revealed ? " in" : ""}`}
          data-rise
        >
          <strong>The OSCAR Foundation is a non-profit corporation</strong> that
          provides New Mexico pet owners financial assistance based on need so
          their pets can access surgery and physical rehabilitation to optimize
          mobility and quality of life.
        </p>
        <p
          ref={secondParagraphRef}
          className={`rise${revealed ? " in" : ""}`}
          data-rise
        >
          When pets require surgery or physical rehabilitation, sometimes the
          cost is beyond what many can bear. For many, pets are like members of
          the family. The OSCAR Foundation was created because of such
          circumstances.
        </p>
      </div>
    </section>
  );
});

export default Name;

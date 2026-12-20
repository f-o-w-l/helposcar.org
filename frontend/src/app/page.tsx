"use client";

import { useRef } from "react";

import styles from "./page.module.css";
import Apply from "./sections/Apply";
import Donate from "./sections/Donate";
import Footer from "./sections/Footer";
import Header from "./sections/Header";
import Hero from "./sections/Hero";
import Name from "./sections/Name";
import Story from "./sections/Story";
import Successes from "./sections/Successes";

export default function Home() {
  const nameRef = useRef<HTMLElement>(null);
  const storyRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);

  return (
    <div className={styles.page}>
      <Header nameRef={nameRef} storyRef={storyRef} footerRef={footerRef} />
      <main>
        <Hero />
        <Name ref={nameRef} />
        <Story ref={storyRef} />
        <Successes />
        <Apply />
        <Donate />
      </main>
      <Footer ref={footerRef} />
    </div>
  );
}

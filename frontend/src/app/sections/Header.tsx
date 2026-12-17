"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import Image from "next/image";

import styles from "./Header.module.css";

interface HeaderProps {
  nameRef: RefObject<HTMLElement | null>;
  storyRef: RefObject<HTMLElement | null>;
  footerRef: RefObject<HTMLElement | null>;
}

export default function Header({ nameRef, storyRef, footerRef }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [paw, setPaw] = useState<{ left: number; top: number } | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);

  const movePaw = (link: HTMLAnchorElement) => {
    const menu = menuRef.current;
    if (!menu) return;
    const text = link.firstElementChild;
    if (!(text instanceof HTMLElement)) return;
    const menuRect = menu.getBoundingClientRect();
    const textRect = text.getBoundingClientRect();
    setPaw({
      left: textRect.right - menuRect.left + 10,
      top: textRect.top - menuRect.top + textRect.height / 2,
    });
  };

  const onNavClick = () => {
    setOpen(false);
    setPaw(null);
  };

  useEffect(() => {
    const update = () => {
      const headerHeight =
        headerRef.current?.getBoundingClientRect().height ?? 74;

      const isDark = [
        nameRef.current,
        storyRef.current,
        footerRef.current,
      ].some((section) => {
        if (!section) return false;

        const rect = section.getBoundingClientRect();

        return rect.top <= headerHeight && rect.bottom > headerHeight;
      });

      setDark(isDark);
    };

    update();

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [nameRef, storyRef, footerRef]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header ref={headerRef} className={styles.bar} id="bar" data-dark={dark}>
      <a
        className={styles.mark}
        href="#top"
        aria-label="The OSCAR Foundation, home"
      >
        <Image
          className={styles.black}
          src="assets/logo-black.svg"
          alt="The OSCAR Foundation"
          width="1096"
          height="416"
        />
        <Image
          className={styles.white}
          src="assets/logo-white.svg"
          alt=""
          width="1096"
          height="416"
        />
      </a>
      <nav className={styles.nav} aria-label="Main navigation">
        <a href="#about-oscar">About Oscar</a>
        <a href="#successes">Rehab successes</a>
        <a href="#apply">Apply for help</a>
        <a className="btn" href="#donate">
          Donate
        </a>
      </nav>
      <button
        ref={toggleRef}
        className={styles.menuToggle}
        id="menu-toggle"
        type="button"
        aria-label="Open navigation menu"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((value) => !value)}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
        </svg>
      </button>
      <nav
        ref={menuRef}
        className={styles.mobileMenu}
        id="mobile-menu"
        aria-label="Mobile navigation"
        hidden={!open}
        onMouseLeave={() => setPaw(null)}
      >
        <a
          href="#about-oscar"
          onClick={onNavClick}
          onMouseEnter={(event) => movePaw(event.currentTarget)}
          onFocus={(event) => movePaw(event.currentTarget)}
        >
          <span>About Oscar</span>
        </a>
        <a
          href="#successes"
          onClick={onNavClick}
          onMouseEnter={(event) => movePaw(event.currentTarget)}
          onFocus={(event) => movePaw(event.currentTarget)}
        >
          <span>Rehab successes</span>
        </a>
        <a
          href="#apply"
          onClick={onNavClick}
          onMouseEnter={(event) => movePaw(event.currentTarget)}
          onFocus={(event) => movePaw(event.currentTarget)}
        >
          <span>Apply for help</span>
        </a>
        <a
          href="#donate"
          onClick={onNavClick}
          onMouseEnter={(event) => movePaw(event.currentTarget)}
          onFocus={(event) => movePaw(event.currentTarget)}
        >
          <span>Donate</span>
        </a>
        <span
          className={styles.mobileMenuPaw}
          id="mobile-menu-paw"
          data-visible={paw !== null}
          style={paw ? { left: paw.left, top: paw.top } : undefined}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" role="presentation">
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
        </span>
      </nav>
    </header>
  );
}

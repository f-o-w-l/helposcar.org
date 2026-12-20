// Cloudflare Turnstile Global Types
// Extends window interface to include turnstile global

declare global {
  interface Window {
    turnstile: typeof turnstile;
  }
}

export {};

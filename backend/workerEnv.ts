export interface Env {
  FASTMAIL_TOKEN: string;
  TURNSTILE_SECRET: string; // Cloudflare Turnstile secret
  TURNSTILE_HOSTNAMES: string; // e.g. "helposcar.org,www.helposcar.org"
  ASSETS?: Fetcher; // needed when the Worker also serves the site
}

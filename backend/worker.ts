import type { Submission } from "@helposcar/shared";

import type { TurnstileVerifyResponse } from "./turnstile";

const ADDRESS = "info@helposcar.org";
const USING = [
  "urn:ietf:params:jmap:core",
  "urn:ietf:params:jmap:mail",
  "urn:ietf:params:jmap:submission",
];

interface Env {
  FASTMAIL_TOKEN: string;
  TURNSTILE_SECRET: string; // Cloudflare Turnstile secret
  TURNSTILE_HOSTNAMES: string; // e.g. "helposcar.org,www.helposcar.org"
  ASSETS?: Fetcher; // needed when the Worker also serves the site
}

interface JmapSession {
  apiUrl: string;
  primaryAccounts: Record<string, string>;
}

// Only the response fields this Worker reads
interface JmapResult {
  ids?: string[];
  list?: { id: string; email: string }[];
  created?: Record<string, unknown> | null;
}

type MethodCall = [
  method: string,
  args: Record<string, unknown>,
  callId: string,
];
type MethodResponse = [method: string, result: JmapResult, callId: string];

function permanentRedirect(location: string): Response {
  return new Response(null, {
    status: 301,
    headers: { Location: location },
  });
}

async function serveNotFound(request: Request, env: Env): Promise<Response> {
  if (!env.ASSETS) return new Response("Not found", { status: 404 });

  const notFoundUrl = new URL("/404.html", request.url);
  const notFoundResponse = await env.ASSETS.fetch(notFoundUrl);
  const headers = new Headers(notFoundResponse.headers);
  headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(notFoundResponse.body, { status: 404, headers });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (url.hostname === "www.helposcar.org") {
      url.hostname = "helposcar.org";
      url.protocol = "https:";
      return permanentRedirect(url.toString());
    }
    if (pathname === "/index.html") {
      url.pathname = "/";
      return permanentRedirect(url.toString());
    }
    if (pathname !== "/" && pathname.endsWith("/")) {
      url.pathname = pathname.slice(0, -1);
      return permanentRedirect(url.toString());
    }
    if (
      url.protocol === "http:" &&
      (url.hostname === "helposcar.org" || url.hostname === "www.helposcar.org")
    ) {
      url.protocol = "https:";
      return permanentRedirect(url.toString());
    }
    if (pathname === "/404.html" || pathname === "/404") {
      return serveNotFound(request, env);
    }

    if (pathname === "/api/contact") {
      if (request.method !== "POST")
        return new Response("Method not allowed", { status: 405 });

      if (request.headers.get("Origin") !== url.origin)
        return Response.json({ success: false }, { status: 403 });

      // Check for Turnstile token - Cloudflare Workers don't have .get() on body
      const form = new URLSearchParams(await request.text());
      const cfTurnstileResponse = form.get("cf-turnstile-response");

      if (!cfTurnstileResponse || !env.TURNSTILE_SECRET) {
        return Response.json({ success: false }, { status: 403 });
      }

      try {
        const ip =
          request.headers.get("CF-Connecting-IP") ??
          request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim();

        const verifyBody = new URLSearchParams({
          secret: env.TURNSTILE_SECRET,
          response: cfTurnstileResponse,
          ...(ip && { remoteip: ip }),
        });

        const verifyResponse = await fetch(
          "https://challenges.cloudflare.com/turnstile/v0/siteverify",
          {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            signal: AbortSignal.timeout(10_000),
            body: verifyBody,
          },
        );

        if (!verifyResponse.ok) {
          const error = await verifyResponse.json().catch(() => ({}));
          return Response.json({ success: false, error }, { status: 403 });
        }

        const verifyResult: TurnstileVerifyResponse =
          await verifyResponse.json();
        const allowedHostnames = new Set(
          (env.TURNSTILE_HOSTNAMES ?? "").split(",").map((h) => h.trim()),
        );
        if (
          !verifyResult.success ||
          !allowedHostnames.has(verifyResult.hostname) ||
          verifyResult.action !== "contact"
        ) {
          return Response.json({ success: false }, { status: 403 });
        }
      } catch (err) {
        console.error(err);
        return Response.json({ success: false }, { status: 403 });
      }

      try {
        // Check for bot honeypot
        if (form.get("enablefastpriority"))
          return Response.json({ success: true });

        const getField = (key: string, max: number) =>
          String(form.get(key) ?? "")
            .trim()
            .slice(0, max);

        const name = getField("name", 100).replace(/[\r\n]+/g, " ");
        const email = getField("email", 200);
        const message = getField("message", 5000);

        if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return Response.json({ success: false }, { status: 400 });
        }

        await sendMail(env.FASTMAIL_TOKEN, { name, email, message });
        return Response.json({ success: true });
      } catch (err) {
        console.error(err);
        return Response.json({ success: false }, { status: 500 });
      }
    }

    // Serve static assets if available, otherwise return 404
    if (!env.ASSETS) return serveNotFound(request, env);

    const assetResponse = await env.ASSETS.fetch(request);
    if (assetResponse.status !== 404) return assetResponse;
    return serveNotFound(request, env);
  },
} satisfies ExportedHandler<Env>;

async function sendMail(
  token: string,
  { name, email, message }: Submission,
): Promise<void> {
  const auth = { Authorization: `Bearer ${token}` };

  const sessionRes = await fetch("https://api.fastmail.com/jmap/session", {
    headers: auth,
  });
  if (!sessionRes.ok)
    throw new Error(`JMAP session failed: ${sessionRes.status}`);

  const session = await sessionRes.json<JmapSession>();
  const accountId = session.primaryAccounts["urn:ietf:params:jmap:mail"];

  const call = async (methodCalls: MethodCall[]): Promise<MethodResponse[]> => {
    const res = await fetch(session.apiUrl, {
      method: "POST",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify({ using: USING, methodCalls }),
    });
    if (!res.ok) throw new Error(`JMAP request failed: ${res.status}`);
    return (await res.json<{ methodResponses: MethodResponse[] }>())
      .methodResponses;
  };

  const [mailboxes, identities] = await call([
    ["Mailbox/query", { accountId, filter: { role: "drafts" } }, "m"],
    ["Identity/get", { accountId }, "i"],
  ]);
  const draftsId = mailboxes?.[1].ids?.[0];
  const identity = identities?.[1].list?.find(
    (i) => i.email === ADDRESS || i.email === "*@helposcar.org",
  );
  if (!draftsId || !identity)
    throw new Error("Missing drafts mailbox or sending identity");

  const results = await call([
    [
      "Email/set",
      {
        accountId,
        create: {
          draft: {
            mailboxIds: { [draftsId]: true },
            keywords: { $draft: true },
            from: [{ name: "helposcar.org form", email: ADDRESS }],
            to: [{ email: ADDRESS }],
            replyTo: [{ name, email }],
            subject: `Website message from ${name}`,
            textBody: [{ partId: "body", type: "text/plain" }],
            bodyValues: {
              body: { value: `Name: ${name}\nEmail: ${email}\n\n${message}` },
            },
          },
        },
      },
      "e",
    ],
    [
      "EmailSubmission/set",
      {
        accountId,
        create: { send: { emailId: "#draft", identityId: identity.id } },
        onSuccessDestroyEmail: ["#send"],
      },
      "s",
    ],
  ]);

  const submission = results.find(
    ([method, , id]) => method === "EmailSubmission/set" && id === "s",
  );
  if (!submission?.[1].created?.send) {
    throw new Error(`Send failed: ${JSON.stringify(results)}`);
  }
}

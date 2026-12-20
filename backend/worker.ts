import { ApplicationSchema } from "@helposcar/shared/application";
import { ContactSchema } from "@helposcar/shared/contact";

import {
  readProtectedForm,
  renderApplication,
  validationErrorResponse,
} from "./formValidation";
import { mailErrorResponse, sendMail } from "./sendMail";
import type { Env } from "./workerEnv";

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
      const form = await readProtectedForm(request, env, "contact");
      if (form instanceof Response) return form;

      const parsed = ContactSchema.safeParse(Object.fromEntries(form));
      if (!parsed.success) return validationErrorResponse(parsed.error);
      const { name, email, message } = parsed.data;

      try {
        await sendMail(env.FASTMAIL_TOKEN, {
          fromName: "helposcar.org form",
          replyTo: { name, email },
          subject: `Website message from ${name}`,
          body: `Name: ${name}\nEmail: ${email}\n\n${message}`,
        });
        return Response.json({ success: true });
      } catch (err) {
        return mailErrorResponse(err);
      }
    }

    if (pathname === "/api/application-submission") {
      const form = await readProtectedForm(request, env, "application");
      if (form instanceof Response) return form;

      const parsed = ApplicationSchema.safeParse({
        ...Object.fromEntries(form),
        // an empty file input submits a zero-byte File, so drop those
        attachments: form
          .getAll("attachments")
          .filter((v) => typeof v !== "string" && v.size > 0),
      });
      if (!parsed.success) return validationErrorResponse(parsed.error);
      const app = parsed.data;

      try {
        await sendMail(env.FASTMAIL_TOKEN, {
          fromName: "helposcar.org application form",
          replyTo: { name: app.ownerName, email: app.ownerEmail },
          subject: `Assistance application for ${app.petName} from ${app.ownerName}`,
          body: renderApplication(app),
          files: app.attachments,
        });
        return Response.json({ success: true });
      } catch (err) {
        return mailErrorResponse(err);
      }
    }

    // Serve static assets if available, otherwise return 404
    if (!env.ASSETS) return serveNotFound(request, env);

    const assetResponse = await env.ASSETS.fetch(request);
    if (assetResponse.status !== 404) return assetResponse;
    return serveNotFound(request, env);
  },
} satisfies ExportedHandler<Env>;

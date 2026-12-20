import type { Env } from "./workerEnv";

export type TurnstileErrorCode =
  | "missing-input-secret"
  | "invalid-input-secret"
  | "missing-input-response"
  | "invalid-input-response"
  | "bad-request"
  | "timeout-or-duplicate"
  | "internal-error";

export interface TurnstileSuccessResponse {
  success: true;
  /** ISO 8601 timestamp of when the challenge was solved */
  challenge_ts: string;
  /** Hostname where the challenge was served */
  hostname: string;
  /** Empty array on success */
  "error-codes": [];
  /** Customer-defined action identifier passed to the widget */
  action?: string;
  /** Customer-defined opaque payload passed to the widget */
  cdata?: string;
  /** Enterprise-only metadata */
  metadata?: {
    ephemeral_id?: string;
  };
}

export interface TurnstileErrorResponse {
  success: false;
  /** List of error codes explaining why validation failed */
  "error-codes": TurnstileErrorCode[] | string[];
}

export type TurnstileVerifyResponse =
  TurnstileSuccessResponse | TurnstileErrorResponse;

export const verifyTurnstile = async (
  request: Request,
  env: Env,
  token: string,
  action: string,
): Promise<boolean> => {
  try {
    const ip =
      request.headers.get("CF-Connecting-IP") ??
      request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim();

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: AbortSignal.timeout(10_000),
        body: new URLSearchParams({
          secret: env.TURNSTILE_SECRET,
          response: token,
          ...(ip && { remoteip: ip }),
        }),
      },
    );
    if (!res.ok) return false;

    const result: TurnstileVerifyResponse = await res.json();
    const allowedHostnames = new Set(
      (env.TURNSTILE_HOSTNAMES ?? "").split(",").map((h) => h.trim()),
    );
    return (
      result.success &&
      allowedHostnames.has(result.hostname) &&
      result.action === action
    );
  } catch (err) {
    console.error(err);
    return false;
  }
};

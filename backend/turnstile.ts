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

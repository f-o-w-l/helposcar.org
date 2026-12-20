import type { FormResponse } from "@helposcar/shared/api";
import type { Application } from "@helposcar/shared/application";
import * as z from "zod";

import { verifyTurnstile } from "./turnstile";
import type { Env } from "./workerEnv";

// Labels and order for the email body
const APPLICATION_LAYOUT = [
  {
    title: "Owner",
    fields: [
      ["ownerName", "Name"],
      ["ownerPhone", "Phone"],
      ["ownerAddress", "Address"],
      ["ownerEmail", "Email"],
      ["ownerIncome", "Income"],
      ["reasonForApplication", "Reason for application"],
      ["hasLookedIntoCareCredit", "Looked into CareCredit"],
      ["ownerReferences", "References"],
    ],
  },
  {
    title: "Pet",
    fields: [
      ["petName", "Name"],
      ["petAge", "Age"],
      ["petSex", "Sex"],
      ["petBreed", "Breed"],
      ["spayedOrNeutered", "Spayed/neutered"],
      ["petDiagnosis", "Diagnosis"],
    ],
  },
  {
    title: "Veterinarian",
    fields: [
      ["vetName", "Vet name"],
      ["vetClinic", "Clinic"],
    ],
  },
  {
    title: "Request",
    fields: [
      ["requestedAmount", "Requested amount"],
      ["requestedAmountIsDifferent", "Requested amount differs from estimate"],
      ["additionalNotes", "Additional notes"],
    ],
  },
] as const satisfies readonly {
  title: string;
  fields: readonly (readonly [keyof Application, string])[];
}[];

// Propogate error if you add a type to the schema but forget to add it to the layout
type LaidOut = (typeof APPLICATION_LAYOUT)[number]["fields"][number][0];
type Missing = Exclude<keyof Application, LaidOut | "attachments">;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _allFieldsLaidOut: [Missing] extends [never] ? true : never = true;

export const renderApplication = (app: Application): string => {
  // the only number is requestedAmount, the only boolean is hasLookedIntoCareCredit
  const display = (v: unknown) =>
    typeof v === "boolean"
      ? v
        ? "Yes"
        : "No"
      : typeof v === "number"
        ? `$${v.toFixed(2)}`
        : String(v ?? "");

  return APPLICATION_LAYOUT.map(({ title, fields }) => {
    const lines = fields.flatMap(([key, label]) => {
      const v = display(app[key]);
      if (!v) return [];
      return [v.includes("\n") ? `${label}:\n${v}\n` : `${label}: ${v}`];
    });
    return `=== ${title} ===\n${lines.join("\n")}`;
  }).join("\n\n");
};

export const formResponseToJson = (body: FormResponse, status = 200) =>
  Response.json(body, { status });

export const validationErrorResponse = (error: z.ZodError): Response =>
  formResponseToJson(
    { success: false, errors: z.flattenError(error).fieldErrors },
    400,
  );

/**
 * Method check, Origin check, form parsing, Turnstile, honeypot.
 * Returns the FormData to continue with, or a Response to return immediately
 * (this includes the fake-success response for honeypot hits).
 */
export const readProtectedForm = async (
  request: Request,
  env: Env,
  turnstileAction: string,
): Promise<FormData | Response> => {
  if (request.method !== "POST")
    return new Response("Method not allowed", { status: 405 });

  if (request.headers.get("Origin") !== new URL(request.url).origin)
    return formResponseToJson({ success: false }, 403);

  const form = await request.formData().catch(() => null);
  if (!form) return formResponseToJson({ success: false }, 400);

  const token = form.get("cf-turnstile-response");
  if (typeof token !== "string" || !token || !env.TURNSTILE_SECRET)
    return formResponseToJson({ success: false }, 403);

  if (!(await verifyTurnstile(request, env, token, turnstileAction)))
    return formResponseToJson({ success: false }, 403);

  if (form.get("enablefastpriority"))
    return formResponseToJson({ success: true });

  return form;
};

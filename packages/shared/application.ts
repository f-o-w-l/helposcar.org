import * as z from "zod";

import { email, longText, shortText } from "./formHelpers";

export const MAX_APPLICATION_FILES = 15;

const fileSchema = z.custom<File>(
  (v) => v instanceof File,
  "Expected a file upload",
);

// Everything except files, so the frontend can validate text fields on their own
export const ApplicationFieldsSchema = z.object({
  ownerName: shortText(100),
  ownerPhone: shortText(50),
  ownerAddress: shortText(300),
  ownerEmail: email,
  ownerIncome: shortText(200),
  reasonForApplication: longText(5000),
  // unchecked checkbox sends nothing -> false; accepts "on"/"true"/"yes"/"1" etc.
  hasLookedIntoCareCredit: z.stringbool().default(false),
  ownerReferences: longText(2000),

  petName: shortText(100),
  petAge: shortText(50),
  petSex: shortText(50),
  petBreed: shortText(100),
  spayedOrNeutered: longText(500),
  petDiagnosis: longText(5000),

  vetName: shortText(100),
  vetClinic: shortText(200),

  requestedAmount: z.coerce.number().positive().max(1_000_000),
  requestedAmountIsDifferent: z.string().trim().max(1000).optional(),
  additionalNotes: z.string().trim().max(5000).optional(),

  attachments: z.array(fileSchema).min(1).max(MAX_APPLICATION_FILES),
});

export const ApplicationSchema = ApplicationFieldsSchema.extend({
  attachments: z.array(fileSchema).min(1).max(MAX_APPLICATION_FILES),
});

export type ApplicationFieldsInput = z.input<typeof ApplicationFieldsSchema>; // what the form holds (strings)
export type Application = z.output<typeof ApplicationSchema>; // what the Worker uses

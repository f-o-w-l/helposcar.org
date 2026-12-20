import * as z from "zod";

export const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ");
export const shortText = (max: number) =>
  z.string().trim().min(1).max(max).transform(oneLine);
export const longText = (max: number) => z.string().trim().min(1).max(max);
export const email = z.string().trim().pipe(z.email().max(200));

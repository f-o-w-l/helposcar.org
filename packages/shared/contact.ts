import * as z from "zod";

import { email, longText, shortText } from "./formHelpers";

export const ContactSchema = z.object({
  name: shortText(100),
  email: email,
  message: longText(5000),
});

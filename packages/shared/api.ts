export type FormResponse =
  | { success: true }
  | {
      success: false;
      /**
       * Per-field validation errors (400)
       */
      errors?: Record<string, string[] | undefined>;
      /**
       * Error msg from Fastmail, e.g. file too large (413/502)
       */
      error?: string;
    };

import { formResponseToJson } from "./formValidation";

const ADDRESS = "info@helposcar.org";
const USING = [
  "urn:ietf:params:jmap:core",
  "urn:ietf:params:jmap:mail",
  "urn:ietf:params:jmap:submission",
];

interface JmapSession {
  apiUrl: string;
  uploadUrl: string; // "https://api.fastmail.com/jmap/upload/{accountId}/"
  primaryAccounts: Record<string, string>;
}

interface JmapSetError {
  type: string;
  description?: string;
}

interface JmapResult {
  ids?: string[];
  list?: { id: string; email: string }[];
  created?: Record<string, { id: string }> | null;
  notCreated?: Record<string, JmapSetError> | null;
  // present when the whole method response is ["error", {...}, id]
  type?: string;
  description?: string;
}

/** An error whose message is safe to show the submitter (comes from Fastmail). */
class UpstreamError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type MethodCall = [
  method: string,
  args: Record<string, unknown>,
  callId: string,
];
type MethodResponse = [method: string, result: JmapResult, callId: string];

interface OutgoingMail {
  fromName: string;
  replyTo: { name: string; email: string };
  subject: string;
  body: string;
  files?: File[];
}

const safeFilename = (name: string) =>
  name.replace(/[\r\n\\/"]+/g, "_").slice(-100) || "attachment"; // slice(-100) keeps the extension

export const sendMail = async (
  token: string,
  mail: OutgoingMail,
): Promise<void> => {
  const auth = { Authorization: `Bearer ${token}` };

  const sessionRes = await fetch("https://api.fastmail.com/jmap/session", {
    headers: auth,
  });
  if (!sessionRes.ok)
    throw new Error(`JMAP session failed: ${sessionRes.status}`);

  const session = await sessionRes.json<JmapSession>();
  const accountId = session.primaryAccounts["urn:ietf:params:jmap:mail"];
  if (!accountId) throw new Error("JMAP session has no mail account");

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

  // Look up the drafts mailbox + sending identity first so config errors fail
  // fast, before any uploads.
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

  // Upload each file as a blob; Fastmail's errors (e.g. 413) are propagated.
  const uploadUrl = session.uploadUrl.replace("{accountId}", accountId);
  const attachments = await Promise.all(
    (mail.files ?? []).map(async (file) => {
      const res = await fetch(uploadUrl, {
        method: "POST",
        headers: {
          ...auth,
          "Content-Type": file.type || "application/octet-stream",
        },
        body: file, // pass the File directly; avoids an extra arrayBuffer copy
      });
      if (!res.ok) {
        const detail = (await res.text().catch(() => "")).slice(0, 300);
        throw new UpstreamError(
          `Fastmail rejected "${safeFilename(file.name)}" (${res.status})${detail ? `: ${detail}` : ""}`,
          res.status === 413 ? 413 : 502,
        );
      }
      const { blobId, type } = await res.json<{
        blobId: string;
        type: string;
      }>();
      return {
        blobId,
        type,
        name: safeFilename(file.name),
        disposition: "attachment",
      };
    }),
  );

  const results = await call([
    [
      "Email/set",
      {
        accountId,
        create: {
          draft: {
            mailboxIds: { [draftsId]: true },
            keywords: { $draft: true },
            from: [{ name: mail.fromName, email: ADDRESS }],
            to: [{ email: ADDRESS }],
            replyTo: [mail.replyTo],
            subject: mail.subject,
            textBody: [{ partId: "body", type: "text/plain" }],
            bodyValues: { body: { value: mail.body } },
            ...(attachments.length > 0 && { attachments }),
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

  // Check Email/set first: if it fails, EmailSubmission/set fails too.
  const draftId = requireCreated(results, "e", "draft");
  try {
    requireCreated(results, "s", "send");
  } catch (err) {
    // The draft is still in Drafts; remove it so a resubmit doesn't leave duplicates.
    await call([["Email/set", { accountId, destroy: [draftId] }, "d"]]).catch(
      (e) => console.error("Failed to destroy orphaned draft", e),
    );
    throw err;
  }
};

/** Throws `UpstreamError` with Fastmail's own error text if a /set call didn't create the object. */
function requireCreated(
  responses: MethodResponse[],
  callId: string,
  key: string,
): string {
  const response = responses.find(([, , id]) => id === callId);
  if (!response) throw new UpstreamError("Missing response from Fastmail", 502);

  const [method, result] = response;
  const describe = (e: { type?: string; description?: string }) =>
    `${e.type ?? "unknown"}${e.description ? `: ${e.description}` : ""}`;

  if (method === "error")
    throw new UpstreamError(`Fastmail error (${describe(result)})`, 502);

  const setError = result.notCreated?.[key];
  if (setError) {
    throw new UpstreamError(
      `Fastmail could not create the message (${describe(setError)})`,
      setError.type === "tooLarge" ? 413 : 502,
    );
  }

  const created = result.created?.[key];
  if (!created)
    throw new UpstreamError("Fastmail did not confirm the message", 502);
  return created.id;
}

export const mailErrorResponse = (err: unknown): Response => {
  console.error(err);
  if (err instanceof UpstreamError)
    return formResponseToJson(
      { success: false, error: err.message },
      err.status,
    );
  return formResponseToJson({ success: false }, 500);
};

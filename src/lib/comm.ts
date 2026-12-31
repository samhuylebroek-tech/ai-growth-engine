// Communication from the control center: who a message can go to and what a valid message is. Pure, shared by the
// screen, the server and the e-mail template. The database repeats every rule (0122); this only gives early feedback.
export const AUDIENCES = ["all", "trial", "trial_ending", "paying", "one"] as const;
export type Audience = (typeof AUDIENCES)[number];
export const COMM_SETTINGS = ["welcome_customer", "notify_owner_new_customer"] as const;
export type CommSetting = (typeof COMM_SETTINGS)[number];
/** One server call sends at most this many e-mails, so a large group goes out in steps. */
export const MESSAGE_BATCH = 20;

export type MessageProblem = "subject" | "body" | "audience" | "organization";

export function messageProblem(input: {
  subject: string;
  body: string;
  audience: string;
  orgId?: string | null | undefined;
}): MessageProblem | null {
  const subject = input.subject.trim();
  const body = input.body.trim();
  if (subject.length < 3 || subject.length > 150) return "subject";
  if (body.length < 10 || body.length > 5000) return "body";
  if (!(AUDIENCES as readonly string[]).includes(input.audience)) return "audience";
  if (input.audience === "one" && !input.orgId) return "organization";
  return null;
}

/** Paragraphs of a plain-text message: blank lines separate them, single line breaks stay inside. */
export function messageParagraphs(body: string): string[] {
  return body
    .replace(/\r\n?/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Addresses on reserved test domains can never receive mail, so nothing is sent to them. */
export function deliverable(email: string | null | undefined): boolean {
  const domain = (email ?? "").trim().toLowerCase().split("@")[1] ?? "";
  if (!domain || !domain.includes(".")) return false;
  return !/(^|\.)(example\.(com|org|net)|test|invalid|localhost|local)$/.test(domain);
}

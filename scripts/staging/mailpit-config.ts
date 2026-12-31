// Local capture only. Never inherit Mailpit forwarding, relay or webhook configuration.
export const MAILPIT_BINARY_SHA256 =
  "8756bfce5f97d5ff7d0ac588b8b9df3ed78290bd6acf482a27a5efdddd1ef7b4";
export function mailpitConfig(emails: string[], env: Record<string, string | undefined>) {
  if (!emails.length || emails.some((e) => !/^[a-z0-9._+-]+@staging\.example\.com$/.test(e)))
    throw new Error("Only explicitly marked staging QA recipients are allowed");
  const recipients = [...new Set(emails)].map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return {
    args: [
      "--listen",
      "127.0.0.1:8025",
      "--smtp",
      "127.0.0.1:1025",
      "--allowed-hosts",
      "127.0.0.1,localhost",
      "--smtp-allowed-recipients",
      `(?i)^(?:${recipients.join("|")})$`,
      "--database",
      "/tmp/upnova-mailpit/capture.db",
      "--label",
      "UPNOVA STAGING — LOCAL CAPTURE ONLY",
      "--disable-version-check",
      "--block-remote-css-and-fonts",
      "--smtp-disable-rdns",
      "--hide-delete-all-button",
      "--quiet",
    ],
    env: Object.fromEntries(
      ["PATH", "HOME", "TMPDIR"].flatMap((k) => (env[k] ? [[k, env[k]!]] : [])),
    ),
  };
}

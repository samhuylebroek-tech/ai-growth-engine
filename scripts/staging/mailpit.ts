// Starts a loopback-only Mailpit server; no auth settings or database rows are changed.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, openSync } from "node:fs";
import { spawn } from "node:child_process";
import { connectStaging } from "./db";
import { mailpitConfig, MAILPIT_BINARY_SHA256 } from "./mailpit-config";
const binary = "/tmp/upnova-mailpit-bin/mailpit";
if (createHash("sha256").update(readFileSync(binary)).digest("hex") !== MAILPIT_BINARY_SHA256)
  throw new Error("Mailpit binary checksum mismatch; refusing to start");
const { sql } = await connectStaging();
let emails: string[];
try {
  emails = await sql.begin(async (tx) => {
    await tx`set transaction read only`;
    const rows =
      await tx`select email from auth.users where raw_app_meta_data->>'staging_test_user'='true' order by email`;
    return rows.map((r) => String(r.email));
  });
} finally {
  await sql.end();
}
const config = mailpitConfig(emails, process.env);
mkdirSync("/tmp/upnova-mailpit", { recursive: true, mode: 0o700 });
const log = openSync("/tmp/upnova-mailpit/server.log", "a", 0o600);
const child = spawn(binary, config.args, {
  env: config.env,
  stdio: ["ignore", log, log],
  detached: true,
});
child.unref();
console.log(
  JSON.stringify({
    pid: child.pid,
    capture: "http://127.0.0.1:8025",
    smtp: "127.0.0.1:1025",
    allowedMarkedQaRecipients: emails.length,
    authSmtpConnected: false,
    externalDelivery: false,
  }),
);

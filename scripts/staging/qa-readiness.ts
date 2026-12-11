// Aggregates only: no identities, passwords, sessions, auth tokens or writes.
import { connectStaging } from "./db";
import { STAGING_URL } from "./app-env";
const { sql } = await connectStaging();
try {
  const inventory = await sql.begin(async (tx) => {
    await tx`set transaction read only`;
    const accounts =
      await tx`select count(*)::int marked, count(*) filter (where email_confirmed_at is not null)::int confirmed from auth.users where raw_app_meta_data->>'staging_test_user'='true'`;
    const orgRoles =
      await tx`select m.role, count(*)::int memberships from public.organization_members m join auth.users u on u.id=m.user_id where u.raw_app_meta_data->>'staging_test_user'='true' group by m.role order by m.role`;
    const workspaceRoles =
      await tx`select m.role, count(*)::int memberships from public.workspace_members m join auth.users u on u.id=m.user_id where u.raw_app_meta_data->>'staging_test_user'='true' group by m.role order by m.role`;
    return { accounts: accounts[0], orgRoles, workspaceRoles };
  });
  const key = process.env["STAGING_SUPABASE_PUBLISHABLE_KEY"];
  if (!key) throw new Error("Staging publishable key is missing");
  const r = await fetch(`${STAGING_URL}/auth/v1/settings`, {
    headers: { apikey: key },
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) throw new Error(`Staging auth settings probe failed (${r.status})`);
  const settings = await r.json();
  console.log(
    JSON.stringify(
      {
        environment: "isolated staging",
        readOnly: true,
        ...inventory,
        emailSignInEnabled: settings.external?.email === true,
        emailAutoconfirm: settings.mailer_autoconfirm === true,
        normalQaCredentialsPresent: Object.keys(process.env).some(
          (k) => /^QA_.+_PASSWORD$/.test(k) && !!process.env[k],
        ),
        stagingMailManagementAccessPresent: !!process.env["STAGING_MANAGEMENT_TOKEN"],
        note: "Public auth settings do not prove isolated SMTP delivery; no auth POST was sent.",
      },
      null,
      2,
    ),
  );
} finally {
  await sql.end();
}

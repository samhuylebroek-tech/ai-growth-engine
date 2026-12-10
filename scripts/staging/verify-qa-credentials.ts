// No auth calls or passwords queried. Used before the browser ever signs in.
import { connectStaging } from "./db";
import { verifyMarkedQaCredentials } from "./qa-credentials";
const { sql } = await connectStaging();
try {
  const emails = await sql.begin(async (tx) => {
    await tx`set transaction read only`;
    const rows =
      await tx`select email from auth.users where raw_app_meta_data->>'staging_test_user'='true'`;
    return rows.map((r) => String(r.email));
  });
  console.log(
    JSON.stringify({
      verifiedMarkedQaCredentials: verifyMarkedQaCredentials(process.env, emails),
      readOnly: true,
    }),
  );
} finally {
  await sql.end();
}

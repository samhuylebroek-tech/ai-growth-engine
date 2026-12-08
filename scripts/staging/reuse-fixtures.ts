/** Replace only simple auth-user fixtures with existing, explicitly marked QA identities.
 * No passwords, confirmations or auth rows are changed, even inside rollback tests. */
export function reuseQaFixtures(body: string, ids: readonly string[]) {
  let inserts = 0;
  const result = body.replace(
    /insert\s+into\s+auth\.users\s*\([^;]+?\)\s*values\s*([\s\S]*?);/gi,
    (_statement, values: string) => {
      inserts++;
      const names = [...values.matchAll(/\(\s*([a-z_][a-z_0-9]*)\s*,\s*'/gi)].map((m) => m[1]!);
      if (!names.length || new Set(names).size !== names.length || names.length > ids.length)
        throw new Error("Unsupported auth fixture; refusing");
      return names
        .map((name, i) => {
          const id = ids[i];
          if (!id || !/^[0-9a-f-]{36}$/.test(id)) throw new Error("Invalid QA identity");
          return `${name} := '${id}'::uuid;`;
        })
        .join("\n");
    },
  );
  if (inserts > 1) throw new Error("Multiple auth fixture statements; refusing");
  if (/\b(insert\s+into|update|delete\s+from|alter\s+table|truncate)\s+auth\./i.test(result))
    throw new Error("Auth mutation remains; refusing");
  return result;
}

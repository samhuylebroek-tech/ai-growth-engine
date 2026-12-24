import { describe, expect, it } from "vitest";
import { reuseQaFixtures } from "../../scripts/staging/reuse-fixtures";

const ids = ["11111111-1111-1111-1111-111111111111", "22222222-2222-2222-2222-222222222222"];
describe("staging tests never mutate auth accounts", () => {
  it("reuses distinct existing identities instead of inserting users", () => {
    const result = reuseQaFixtures(
      "insert into auth.users(id,email) values (u,'one'),(x,'two'); perform check_role(u,x);",
      ids,
    );
    expect(result).toContain(`u := '${ids[0]}'::uuid;`);
    expect(result).toContain(`x := '${ids[1]}'::uuid;`);
    expect(result).not.toContain("insert into auth.users");
    expect(result).toContain("perform check_role(u,x)");
  });
  it("refuses remaining auth writes and missing identities", () => {
    expect(() => reuseQaFixtures("update auth.users set email_confirmed_at=now();", ids)).toThrow(
      "Auth mutation",
    );
    expect(() => reuseQaFixtures("delete from auth.users where id=u;", ids)).toThrow(
      "Auth mutation",
    );
    expect(() =>
      reuseQaFixtures(
        "insert into auth.users(id,email) values (u,'one'),(x,'two');",
        ids.slice(0, 1),
      ),
    ).toThrow("Unsupported");
  });
});

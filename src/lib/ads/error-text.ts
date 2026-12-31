// The advertising adapters record a short English reason; screens show it in the user's language. The provider's
// own words (after "refused:") are kept as given, because they name the exact field or rule that was refused.
const NAME = "(Google Ads|Meta|ChatGPT Ads|Google)";
const RULES: [RegExp, string][] = [
  [new RegExp(`^${NAME} refused: (.*)$`), "xa.p.refused"],
  [new RegExp(`^${NAME} no longer accepts the saved access\\.$`), "xa.p.expired"],
  [new RegExp(`^${NAME} access was revoked or expired\\. Reconnect it\\.$`), "xa.p.expired"],
  [new RegExp(`^${NAME} gave no answer\\.$`), "xa.p.noAnswer"],
  [new RegExp(`^${NAME} returned an unreadable answer\\.$`), "xa.p.noAnswer"],
  [new RegExp(`^${NAME} had an internal error \\(\\d+\\)\\.$`), "xa.p.noAnswer"],
  [new RegExp(`^${NAME} could not be reached\\.$`), "xa.p.unreachable"],
];

export function adErrorText(
  error: string,
  t: (key: string, vars?: Record<string, string>) => string,
) {
  for (const [pattern, key] of RULES) {
    const m = pattern.exec(error);
    if (m) return t(key, { name: m[1] ?? "", reason: m[2] ?? "" });
  }
  if (error.startsWith("Details missing: "))
    return t("xa.adDetails", {
      list: error
        .slice(17)
        .split(", ")
        .map((k) => t(`xa.problem.${k}`))
        .join(", "),
    });
  if (error.startsWith("No campaign with this name was created through Upnova"))
    return t("xa.gate.campaign_not_created");
  if (error === "No definite answer from the provider.") return t("xa.p.noAnswer", { name: "" });
  return error;
}

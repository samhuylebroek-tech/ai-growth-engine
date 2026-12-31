// Language of the two sign-in emails the app itself triggers (confirm address, new password).
// The auth hook carries no user language, so the app adds `lang` to the return address it asks for
// and the template reads it back from the confirmation link. Unknown or missing means Dutch.
export type MailLocale = "nl" | "fr" | "en";

export function mailLocaleFromUrl(url: string | null | undefined): MailLocale {
  let text = url ?? "";
  for (let i = 0; i < 2; i++) {
    const m = /[?&]lang=(nl|fr|en)(?:[&#]|$)/.exec(text);
    if (m) return m[1] as MailLocale;
    try {
      text = decodeURIComponent(text);
    } catch {
      return "nl";
    }
  }
  const m = /[?&]lang=(nl|fr|en)(?:[&#]|$)/.exec(text);
  return m ? (m[1] as MailLocale) : "nl";
}

/** Adds the reader's language to a return address without touching its other parameters. */
export function withMailLocale(url: string, locale: string): string {
  if (!["nl", "fr", "en"].includes(locale)) return url;
  const [base, hash] = url.split("#", 2);
  const clean = (base ?? "").replace(/([?&])lang=[^&]*&?/, "$1").replace(/[?&]$/, "");
  return `${clean}${clean.includes("?") ? "&" : "?"}lang=${locale}${hash ? `#${hash}` : ""}`;
}

export const SIGNUP_COPY: Record<
  MailLocale,
  {
    subject: string;
    title: string;
    thanks: string;
    confirm: [string, string];
    cta: string;
    footer: string;
  }
> = {
  nl: {
    subject: "Bevestig je e-mailadres",
    title: "Bevestig je e-mailadres",
    thanks: "Bedankt voor je registratie bij",
    confirm: ["Bevestig je e-mailadres (", ") met de knop hieronder:"],
    cta: "E-mailadres bevestigen",
    footer: "Heb je geen account aangemaakt? Dan mag je deze e-mail negeren.",
  },
  fr: {
    subject: "Confirmez votre adresse e-mail",
    title: "Confirmez votre adresse e-mail",
    thanks: "Merci pour votre inscription sur",
    confirm: ["Confirmez votre adresse e-mail (", ") avec le bouton ci-dessous :"],
    cta: "Confirmer mon adresse",
    footer: "Vous n’avez pas créé de compte ? Vous pouvez ignorer cet e-mail.",
  },
  en: {
    subject: "Confirm your email address",
    title: "Confirm your email address",
    thanks: "Thanks for signing up for",
    confirm: ["Confirm your email address (", ") with the button below:"],
    cta: "Confirm email address",
    footer: "Didn’t create an account? You can ignore this email.",
  },
};

export const RECOVERY_COPY: Record<
  MailLocale,
  { subject: string; title: string; body: (site: string) => string; cta: string; footer: string }
> = {
  nl: {
    subject: "Kies een nieuw wachtwoord",
    title: "Kies een nieuw wachtwoord",
    body: (site) =>
      `We kregen een aanvraag om je wachtwoord voor ${site} te wijzigen. Kies een nieuw wachtwoord met de knop hieronder.`,
    cta: "Nieuw wachtwoord kiezen",
    footer:
      "Heb je dit niet aangevraagd? Dan mag je deze e-mail negeren. Je wachtwoord blijft ongewijzigd.",
  },
  fr: {
    subject: "Choisissez un nouveau mot de passe",
    title: "Choisissez un nouveau mot de passe",
    body: (site) =>
      `Nous avons reçu une demande de modification de votre mot de passe ${site}. Choisissez-en un nouveau avec le bouton ci-dessous.`,
    cta: "Choisir un nouveau mot de passe",
    footer:
      "Vous n’êtes pas à l’origine de cette demande ? Ignorez cet e-mail. Votre mot de passe reste inchangé.",
  },
  en: {
    subject: "Choose a new password",
    title: "Choose a new password",
    body: (site) =>
      `We received a request to change your ${site} password. Choose a new one with the button below.`,
    cta: "Choose a new password",
    footer: "Didn’t ask for this? You can ignore this email. Your password stays the same.",
  },
};

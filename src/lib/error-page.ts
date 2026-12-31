type ErrorLocale = "en" | "nl" | "fr";

const COPY: Record<ErrorLocale, { title: string; body: string; retry: string; home: string }> = {
  en: {
    title: "This page didn't load",
    body: "Something went wrong on our end. Nothing was changed. Try again, or go back to the start page.",
    retry: "Try again",
    home: "Start page",
  },
  nl: {
    title: "Deze pagina kon niet laden",
    body: "Er ging iets mis aan onze kant. Er is niets gewijzigd. Probeer opnieuw of ga terug naar de startpagina.",
    retry: "Opnieuw proberen",
    home: "Startpagina",
  },
  fr: {
    title: "Cette page n’a pas pu se charger",
    body: "Un problème est survenu de notre côté. Rien n’a été modifié. Réessayez ou revenez à la page d’accueil.",
    retry: "Réessayer",
    home: "Page d’accueil",
  },
};

/** The visitor's language from the app's own language cookie, else the browser's first supported language. */
export function errorLocale(headers?: Headers | null): ErrorLocale {
  const supported = (v: string | undefined): v is ErrorLocale =>
    v === "en" || v === "nl" || v === "fr";
  const cookie = headers?.get("cookie")?.match(/(?:^|;\s*)ago_lang=([a-z]{2})/)?.[1];
  if (supported(cookie)) return cookie;
  for (const part of (headers?.get("accept-language") ?? "").split(",")) {
    const code = part.trim().slice(0, 2).toLowerCase();
    if (supported(code)) return code;
  }
  return "en";
}

/**
 * Last-resort page when rendering itself failed. It has no script: "Try again" is a plain link to the same
 * address, so it also works under the strict content policy of the public site.
 */
export function renderErrorPage(headers?: Headers | null): string {
  const locale = errorLocale(headers);
  const c = COPY[locale];
  return `<!doctype html>
<html lang="${locale}">
  <head>
    <meta charset="utf-8" />
    <title>${c.title}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <style>
      body { font: 15px/1.5 system-ui, -apple-system, sans-serif; background: #fafafa; color: #111; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem; }
      h1 { font-size: 1.25rem; margin: 0 0 0.5rem; }
      p { color: #4b5563; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a { padding: 0.5rem 1rem; border-radius: 0.375rem; font: inherit; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: #111; color: #fff; }
      .secondary { background: #fff; color: #111; border-color: #d1d5db; }
    </style>
  </head>
  <body>
    <main class="card">
      <h1>${c.title}</h1>
      <p>${c.body}</p>
      <div class="actions">
        <a class="primary" href="">${c.retry}</a>
        <a class="secondary" href="/">${c.home}</a>
      </div>
    </main>
  </body>
</html>`;
}

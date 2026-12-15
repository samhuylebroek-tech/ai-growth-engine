// Generates docs/phase-1 change dossiers for proposals 0061–0095 by reading the SQL only. Never touches a database.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
const P = "docs/proposals",
  M = "drizzle/migrations",
  OUT = "docs/phase-1/stappen";
const files = readdirSync(P)
  .filter((f) => /^00(6[1-9]|[78]\d|9[0-5])[a-z]?_.*\.sql$/.test(f))
  .sort();
const liveSql = readdirSync(M)
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .map((f) => readFileSync(`${M}/${f}`, "utf8"))
  .join("\n");
const uniq = (a: string[]) => [...new Set(a)];
const all = (re: RegExp, s: string) => uniq([...s.matchAll(re)].map((m) => m[1].toLowerCase()));
const strip = (s: string) => s.replace(/\$\$[\s\S]*?\$\$/g, "$$…$$");
const rows: string[] = [];
const created: Record<string, string> = {};
for (const f of files) {
  const sql = readFileSync(`${P}/${f}`, "utf8");
  const top = strip(sql);
  const id = f.split("_")[0],
    title = f.replace(/^\d+[a-z]?_|\.sql$/g, "").replace(/_/g, " ");
  const head = sql
    .split("\n")
    .filter((l) => l.startsWith("--"))
    .slice(0, 12)
    .map((l) => l.replace(/^--\s?/, ""))
    .join(" ")
    .trim();
  const deps = uniq(
    [...head.replace(/before 0\d+/gi, "").matchAll(/\b0(0[5-9]\d[a-z]?)\b/g)].map(
      (m) => "0" + m[1],
    ),
  ).filter((d) => d !== id);
  const tables = all(/create table (?:if not exists )?(?:public\.)?([\w]+)/gi, top);
  const fns = all(/create (?:or replace )?function (?:public\.)?([\w]+)/gi, top);
  const trig = all(/create (?:or replace )?trigger ([\w]+)/gi, top);
  const pols = all(/create policy "?([^"\s]+(?: [^"\n]+?)?)"? on/gi, top);
  const types = all(/create type (?:public\.)?([\w]+)/gi, top);
  const cols = uniq(
    [
      ...top.matchAll(
        /alter table (?:only )?(?:public\.)?(\w+)\s+add column (?:if not exists )?(\w+)/gi,
      ),
    ].map((m) => `${m[1]}.${m[2]}`.toLowerCase()),
  );
  const enumAdd = all(/alter type (?:public\.)?(\w+ add value[^;]*)/gi, top);
  const replaced = fns.filter(
    (n) => new RegExp(`function (?:public\\.)?${n}\\s*\\(`, "i").test(liveSql) || created[n],
  );
  for (const n of [...tables, ...fns]) created[n] ??= id;
  const flags: [boolean, string, number][] = [
    [
      /\bdrop (table|column|schema)\b/i.test(top),
      "Verwijdert een tabel of kolom (dataverlies mogelijk)",
      3,
    ],
    [/\btruncate\b|\bdelete from\b/i.test(top), "Verwijdert rijen", 3],
    [/\bupdate (?:public\.)?\w+ set\b/i.test(top), "Wijzigt bestaande rijen (backfill)", 2],
    [/set not null/i.test(top), "Maakt een kolom verplicht; faalt als oude rijen leeg zijn", 2],
    [
      enumAdd.length > 0,
      "Voegt een enumwaarde toe; niet terug te draaien zonder het type te herbouwen",
      2,
    ],
    [
      /\brevoke (?!execute)[^;]* on (?!function)/i.test(top),
      "Trekt tabelrechten in; bestaande schermen kunnen 'permission denied' krijgen",
      2,
    ],
    [/vault\./i.test(sql), "Gebruikt de sleutelkluis (staat uit op deze omgeving)", 3],
    [/cron\./i.test(sql), "Plant terugkerende taken (kost databasecapaciteit)", 2],
    [/service_role/i.test(top), "Geeft de serverrol rechten", 1],
    [/storage\.objects/i.test(sql), "Wijzigt regels voor bestandsopslag", 2],
    [/to anon\b/i.test(top), "Opent iets voor niet-ingelogde bezoekers", 2],
    [
      replaced.length > 0,
      `Vervangt ${replaced.length} bestaande functie(s); gedrag van live schermen verandert`,
      2,
    ],
    [
      /alter table[^;]*enable row level security/i.test(top) && tables.length === 0,
      "Zet beveiliging op bestaande tabellen aan",
      2,
    ],
  ];
  const hit = flags.filter((x) => x[0]);
  const score = Math.max(1, ...hit.map((x) => x[2]));
  const level = score >= 3 ? "Hoog" : score === 2 ? "Middel" : "Laag";
  const lines = (s: string) => s.split("\n").length;
  const rb: string[] = [];
  trig.forEach((t) =>
    rb.push(`-- trigger ${t}: DROP TRIGGER IF EXISTS ${t} ON <tabel uit voorstel>;`),
  );
  fns
    .filter((n) => !replaced.includes(n))
    .forEach((n) => rb.push(`DROP FUNCTION IF EXISTS public.${n} CASCADE;`));
  replaced.forEach((n) =>
    rb.push(
      `-- ${n}: herstel de vorige definitie uit ${created[n] && created[n] !== id ? "voorstel " + created[n] : "de laatste live migratie"} (CREATE OR REPLACE met de oude tekst)`,
    ),
  );
  cols.forEach((c) => {
    const [t, k] = c.split(".");
    if (!tables.includes(t)) rb.push(`ALTER TABLE public.${t} DROP COLUMN IF EXISTS ${k};`);
  });
  tables
    .slice()
    .reverse()
    .forEach((t) => rb.push(`DROP TABLE IF EXISTS public.${t} CASCADE;`));
  types.forEach((t) => rb.push(`DROP TYPE IF EXISTS public.${t};`));
  enumAdd.forEach((e) =>
    rb.push(
      `-- ${e}: enumwaarde blijft staan; eerst rijen omzetten, dan type herbouwen (alleen met aparte toestemming)`,
    ),
  );
  const md = `# Stap ${id} — ${title}

**Status:** voorstel, niet toegepast op de gedeelde database. **Risico:** ${level}. **Omvang:** ${lines(sql)} regels SQL.
**Afhankelijk van:** ${deps.length ? deps.join(", ") : "alleen het live schema t/m 0060"}.

## Wat het doet
${head || "(geen toelichting in het voorstel)"}

## Wat er verandert
- Nieuwe tabellen: ${tables.join(", ") || "geen"}
- Nieuwe/gewijzigde functies: ${fns.join(", ") || "geen"}${replaced.length ? `\n- Waarvan bestaande functies vervangen: ${replaced.join(", ")}` : ""}
- Nieuwe kolommen op bestaande tabellen: ${cols.filter((c) => !tables.includes(c.split(".")[0])).join(", ") || "geen"}
- Triggers: ${trig.join(", ") || "geen"} · Beleidsregels: ${pols.length} · Types: ${types.join(", ") || "geen"}${enumAdd.length ? " · Enum: " + enumAdd.join("; ") : ""}

## Risico's
${hit.length ? hit.map((x) => `- ${x[1]}`).join("\n") : "- Alleen toevoegingen; geen bestaande data of rechten geraakt."}
- Draait in één transactie: faalt één statement, dan wordt niets toegepast.

## Controle vóór toepassen
1. Afhankelijkheden toegepast en in die volgorde.
2. Op staging toepassen met \`scripts/staging/apply-proposal.ts\`, daarna \`run-sql-tests.ts\` en \`verify-schema.ts\` groen.
3. Back-up/tijdstip noteren; aparte schriftelijke goedkeuring voor de gedeelde database.

## Terugdraaiplan
Voer uit als nieuwe migratie (nooit bestanden verwijderen), in deze volgorde:
\`\`\`sql
${rb.join("\n") || "-- niets aan te maken ongedaan te maken"}
\`\`\`
Rijen die na toepassen in nieuwe tabellen zijn geschreven gaan bij terugdraaien verloren; exporteer ze eerst.
`;
  writeFileSync(`${OUT}/${id}.md`, md);
  rows.push(
    `| [${id}](stappen/${id}.md) | ${title} | ${level} | ${deps.join(", ") || "—"} | ${tables.length}/${fns.length} | ${hit.map((x) => x[1].split(";")[0]).join("; ") || "alleen toevoegingen"} |`,
  );
}
writeFileSync(
  "docs/phase-1/stappen/_index.md",
  `| Stap | Onderwerp | Risico | Afhankelijk van | Tabellen/functies | Belangrijkste risico's |\n|---|---|---|---|---|---|\n${rows.join("\n")}\n`,
);
console.log(rows.length, "dossiers");

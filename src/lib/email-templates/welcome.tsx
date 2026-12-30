import * as React from "react";
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from "@react-email/components";
import type { TemplateEntry } from "./registry";
import type { MailLocale } from "./auth-copy";
import { button, container, footer, h1, main, text } from "./mail-style";

export const WELCOME_COPY: Record<
  MailLocale,
  {
    subject: string;
    title: string;
    intro: (org: string) => string;
    steps: string[];
    cta: string;
    footer: string;
  }
> = {
  nl: {
    subject: "Welkom bij Upnova",
    title: "Welkom bij Upnova",
    intro: (org) =>
      `Je gratis proefperiode voor ${org} is gestart. Je hebt geen kaart nodig en er wordt niets gepubliceerd of uitgegeven zonder jouw akkoord.`,
    steps: [
      "1. Vertel in een paar zinnen wat je bedrijf doet.",
      "2. Kies wat je wilt bereiken, bijvoorbeeld meer nieuwe klanten.",
      "3. Laat Nova je eerste plan maken en begin met de eerste taak.",
    ],
    cta: "Open Upnova",
    footer: "Een vraag? Antwoord gewoon op deze e-mail, we lezen alles.",
  },
  fr: {
    subject: "Bienvenue chez Upnova",
    title: "Bienvenue chez Upnova",
    intro: (org) =>
      `Votre essai gratuit pour ${org} a commencé. Aucune carte n’est demandée et rien n’est publié ni dépensé sans votre accord.`,
    steps: [
      "1. Décrivez votre entreprise en quelques phrases.",
      "2. Choisissez votre objectif, par exemple plus de nouveaux clients.",
      "3. Laissez Nova créer votre premier plan et commencez par la première tâche.",
    ],
    cta: "Ouvrir Upnova",
    footer: "Une question ? Répondez simplement à cet e-mail, nous lisons tout.",
  },
  en: {
    subject: "Welcome to Upnova",
    title: "Welcome to Upnova",
    intro: (org) =>
      `Your free trial for ${org} has started. No card is needed and nothing is published or spent without your approval.`,
    steps: [
      "1. Tell us in a few sentences what your business does.",
      "2. Choose what you want to achieve, for example more new customers.",
      "3. Let Nova make your first plan and start with the first task.",
    ],
    cta: "Open Upnova",
    footer: "A question? Just reply to this email, we read everything.",
  },
};

interface WelcomeProps {
  orgName?: string;
  locale?: MailLocale;
  appUrl?: string;
}

const WelcomeEmail = ({
  orgName = "",
  locale = "nl",
  appUrl = "https://upnova.be/app",
}: WelcomeProps) => {
  const c = WELCOME_COPY[locale] ?? WELCOME_COPY.nl;
  return (
    <Html lang={locale} dir="ltr">
      <Head />
      <Preview>{c.title}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{c.title}</Heading>
          <Text style={text}>{c.intro(orgName)}</Text>
          {c.steps.map((s) => (
            <Text key={s} style={{ ...text, margin: "0 0 8px" }}>
              {s}
            </Text>
          ))}
          <Button style={{ ...button, marginTop: "16px" }} href={appUrl}>
            {c.cta}
          </Button>
          <Text style={footer}>{c.footer}</Text>
        </Container>
      </Body>
    </Html>
  );
};

export const template: TemplateEntry = {
  component: WelcomeEmail as TemplateEntry["component"],
  subject: (data) =>
    WELCOME_COPY[(data as WelcomeProps).locale ?? "nl"]?.subject ?? WELCOME_COPY.nl.subject,
  displayName: "Welkomstmail nieuwe klant",
  previewData: { orgName: "Bakkerij Janssens", locale: "nl" },
};

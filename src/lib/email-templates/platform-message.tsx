import * as React from "react";
import { Body, Container, Head, Heading, Html, Preview, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { messageParagraphs } from "@/lib/comm";
import { container, footer, h1, main, text } from "./mail-style";

interface Props {
  subject?: string;
  body?: string;
}

// A message the main administrator writes in the control center. Plain text only: the body is shown as paragraphs
// and never interpreted as HTML.
const PlatformMessageEmail = ({ subject = "", body = "" }: Props) => (
  <Html lang="nl" dir="ltr">
    <Head />
    <Preview>{subject}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>{subject}</Heading>
        {messageParagraphs(body).map((p, i) => (
          <Text key={i} style={{ ...text, whiteSpace: "pre-line" as const }}>
            {p}
          </Text>
        ))}
        <Text style={footer}>Upnova · info@upnova.be</Text>
      </Container>
    </Body>
  </Html>
);

export const template: TemplateEntry = {
  component: PlatformMessageEmail as TemplateEntry["component"],
  subject: (data) => (data as Props).subject ?? "Upnova",
  displayName: "Bericht van Upnova aan klanten",
  previewData: {
    subject: "Nieuw in Upnova",
    body: "Dag,\n\nDit is een voorbeeld van een bericht dat je vanuit het controlecentrum verstuurt.\n\nGroeten,\nUpnova",
  },
};

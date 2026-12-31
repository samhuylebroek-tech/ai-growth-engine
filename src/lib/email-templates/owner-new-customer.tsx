import * as React from "react";
import { Body, Container, Head, Heading, Html, Preview, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { BRAND } from "@/lib/brand";
import { container, footer, h1, main, text } from "./mail-style";

interface Props {
  orgName?: string;
  email?: string;
  createdAt?: string;
}

// Internal notice to the main administrator; always Dutch and always to the fixed address below.
const OwnerNewCustomerEmail = ({ orgName = "", email = "", createdAt = "" }: Props) => (
  <Html lang="nl" dir="ltr">
    <Head />
    <Preview>Nieuwe klant: {orgName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Nieuwe klant gestart</Heading>
        <Text style={text}>
          <strong>{orgName}</strong> heeft net een gratis proefperiode gestart.
        </Text>
        <Text style={text}>Account: {email}</Text>
        {createdAt ? <Text style={text}>Tijdstip: {createdAt}</Text> : null}
        <Text style={footer}>
          Je ziet deze klant in het controlecentrum onder Klanten. Je zet deze melding uit onder
          Communicatie.
        </Text>
      </Container>
    </Body>
  </Html>
);

export const template: TemplateEntry = {
  component: OwnerNewCustomerEmail as TemplateEntry["component"],
  subject: (data) => `Nieuwe klant: ${(data as Props).orgName ?? ""}`.slice(0, 150),
  displayName: "Melding aan de eigenaar: nieuwe klant",
  previewData: {
    orgName: "Bakkerij Janssens",
    email: "jan@voorbeeld.be",
    createdAt: "30/12/2026 22:00",
  },
  to: BRAND.email.support,
};

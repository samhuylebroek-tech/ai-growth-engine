// Every channel a business can link, grouped the way an owner thinks about them. Pure data: the screen reads the
// real connection state separately, so a channel is only "connected" when a stored connection says so.
export const CHANNEL_GROUPS = ["ads", "social", "local", "shop", "messages", "sales"] as const;
export type ChannelGroup = (typeof CHANNEL_GROUPS)[number];
export const USES = [
  "ads",
  "posts",
  "video",
  "reviews",
  "listing",
  "orders",
  "email",
  "messages",
  "analytics",
  "payments",
  "crm",
  "website",
] as const;
export type ChannelUse = (typeof USES)[number];

export type Channel = {
  key: string;
  name: string;
  group: ChannelGroup;
  uses: readonly ChannelUse[];
  /** existing read-only import in the registry (Google Analytics, Search Console, HubSpot, Stripe) */
  readOnly?: string;
  /** simulated provider in the catalogue, so campaigns can be tried without real spend */
  sim?: string;
};
const c = (
  key: string,
  name: string,
  group: ChannelGroup,
  uses: ChannelUse[],
  extra: Pick<Channel, "readOnly" | "sim"> = {},
): Channel => ({ key, name, group, uses, ...extra });

export const CHANNELS: readonly Channel[] = [
  c("meta_ads", "Meta Ads (Facebook & Instagram)", "ads", ["ads"], { sim: "sim.meta_ads" }),
  c("google_ads", "Google Ads", "ads", ["ads"], { sim: "sim.google_ads" }),
  c("linkedin_ads", "LinkedIn Ads", "ads", ["ads"], { sim: "sim.linkedin_ads" }),
  c("tiktok_ads", "TikTok Ads", "ads", ["ads", "video"]),
  c("reddit_ads", "Reddit Ads", "ads", ["ads"]),
  c("pinterest_ads", "Pinterest Ads", "ads", ["ads"]),
  c("microsoft_ads", "Microsoft Advertising (Bing)", "ads", ["ads"]),
  c("instagram", "Instagram", "social", ["posts", "video"]),
  c("facebook", "Facebook", "social", ["posts"]),
  c("linkedin", "LinkedIn", "social", ["posts"]),
  c("tiktok", "TikTok", "social", ["video"]),
  c("youtube", "YouTube", "social", ["video"]),
  c("reddit", "Reddit", "social", ["posts"]),
  c("threads", "Threads", "social", ["posts"]),
  c("x", "X (Twitter)", "social", ["posts"]),
  c("pinterest", "Pinterest", "social", ["posts"]),
  c("google_business", "Google Bedrijfsprofiel / Maps", "local", ["listing", "reviews"]),
  c("apple_business", "Apple Business Connect", "local", ["listing"]),
  c("trustpilot", "Trustpilot", "local", ["reviews"]),
  c("tripadvisor", "Tripadvisor", "local", ["reviews", "listing"]),
  c("thefork", "TheFork", "local", ["reviews", "orders"]),
  c("google_analytics", "Google Analytics", "shop", ["analytics"], {
    readOnly: "google_analytics",
    sim: "sim.google_analytics",
  }),
  c("search_console", "Google Search Console", "shop", ["analytics"], {
    readOnly: "search_console",
    sim: "sim.search_console",
  }),
  c("wordpress", "WordPress", "shop", ["website"], { sim: "sim.wordpress" }),
  c("webflow", "Webflow", "shop", ["website"]),
  c("wix", "Wix", "shop", ["website"]),
  c("shopify", "Shopify", "shop", ["orders", "website"]),
  c("woocommerce", "WooCommerce", "shop", ["orders"]),
  c("lightspeed", "Lightspeed", "shop", ["orders"]),
  c("whatsapp", "WhatsApp Business", "messages", ["messages"]),
  c("mailchimp", "Mailchimp", "messages", ["email"], { sim: "sim.mailchimp" }),
  c("klaviyo", "Klaviyo", "messages", ["email"]),
  c("brevo", "Brevo", "messages", ["email", "messages"]),
  c("activecampaign", "ActiveCampaign", "messages", ["email"]),
  c("stripe", "Stripe", "sales", ["payments"], { readOnly: "stripe", sim: "sim.stripe" }),
  c("mollie", "Mollie", "sales", ["payments"]),
  c("hubspot", "HubSpot", "sales", ["crm"], { readOnly: "hubspot", sim: "sim.hubspot" }),
  c("pipedrive", "Pipedrive", "sales", ["crm"]),
  c("salesforce", "Salesforce", "sales", ["crm"], { sim: "sim.salesforce" }),
  c("teamleader", "Teamleader", "sales", ["crm"]),
];

export const CUSTOM_KINDS = ["automation", "webhook", "api", "other"] as const;
export type CustomKind = (typeof CUSTOM_KINDS)[number];

export type ChannelState = "connected" | "test" | "requested" | "open";
/** One state per channel: a stored live connection wins, then an open request, then test mode, else open. */
export function channelState(
  ch: Channel,
  connected: ReadonlySet<string>,
  requested: ReadonlySet<string>,
): ChannelState {
  if (ch.readOnly && connected.has(ch.readOnly)) return "connected";
  if (requested.has(ch.key)) return "requested";
  if (ch.sim) return "test";
  return "open";
}
export const requestLabel = (key: string) => `integration:${key}`;

/** Trusted planning reference, not market evidence or provider capabilities. Never supplies benchmark prices/ROI. */
export const MARKETING_CHANNELS = {
  paid: [
    "Google Ads",
    "Facebook Ads",
    "Instagram Ads",
    "LinkedIn Ads",
    "TikTok Ads",
    "Reddit Ads",
    "Pinterest Ads",
    "Microsoft Ads",
  ],
  organic: [
    "SEO",
    "Local SEO",
    "Google Business Profile",
    "Social content",
    "LinkedIn content",
    "Reddit communities",
    "Blogging",
    "Video",
    "Content distribution",
  ],
  direct: ["Email", "Newsletters", "CRM follow-up", "Customer retention", "Referral programs"],
  offline: [
    "Local newspapers",
    "Flyers",
    "Posters",
    "Billboards",
    "Events",
    "Sponsorships",
    "Partnerships",
    "Direct mail",
  ],
  other: [
    "Influencers",
    "Public relations",
    "Affiliate marketing",
    "Strategic partnerships",
    "Industry communities",
    "Reviews",
  ],
} as const;

export const INDUSTRY_FRAMEWORKS = [
  {
    industry: "hospitality",
    consider: ["Local SEO", "Google Business Profile", "Instagram Ads", "Reviews", "Partnerships"],
    measure: "reservations, attendance, repeat visits",
    guard:
      "Respect actual seat capacity, opening hours and geographic catchment. Never invent guest reviews.",
  },
  {
    industry: "fitness",
    consider: [
      "Local SEO",
      "Google Ads",
      "Instagram Ads",
      "Referral programs",
      "Customer retention",
    ],
    measure: "trial bookings, trial attendance, memberships and retention",
    guard:
      "Respect trainer capacity and trial-to-membership evidence; do not invent transformation claims.",
  },
  {
    industry: "healthcare",
    consider: ["Local SEO", "Google Business Profile", "Reviews", "Partnerships"],
    measure: "permitted enquiries and appointment attendance",
    guard:
      "Review healthcare advertising rules; never infer conditions or target sensitive health attributes.",
  },
  {
    industry: "ecommerce",
    consider: ["SEO", "Google Ads", "Instagram Ads", "Email", "Affiliate marketing"],
    measure: "orders, gross margin, repeat purchase and returns",
    guard:
      "Use real inventory, contribution margin and delivery markets before proposing paid acquisition.",
  },
  {
    industry: "saas_b2b",
    consider: ["SEO", "LinkedIn content", "Google Ads", "Industry communities", "Partnerships"],
    measure: "qualified enquiries, demos, paying accounts, churn and sales cycle",
    guard:
      "Respect geographic/language coverage, procurement time and sales capacity; no local walk-in assumptions.",
  },
  {
    industry: "local_services",
    consider: ["Local SEO", "Google Business Profile", "Google Ads", "Referral programs", "Flyers"],
    measure: "qualified calls, quotes, won jobs and job margin",
    guard: "Respect service radius, staff availability and actual quote conversion.",
  },
  {
    industry: "professional_b2b",
    consider: ["LinkedIn content", "Partnerships", "Events", "SEO", "CRM follow-up"],
    measure: "qualified enquiries, proposals, sales cycle and repeat engagements",
    guard:
      "Respect professional claims and client confidentiality; no unsolicited outbound messages.",
  },
] as const;

export const MARKETING_FRAMEWORK_INSTRUCTIONS = `Channel and industry planning reference (not evidence):
Available channel families to assess, not automatically recommend: ${Object.entries(
  MARKETING_CHANNELS,
)
  .map(([family, channels]) => `${family}: ${channels.join(", ")}`)
  .join("; ")}.
Reusable industry starting points: ${INDUSTRY_FRAMEWORKS.map((f) => `${f.industry}: consider ${f.consider.join(", ")}; measure ${f.measure}; ${f.guard}`).join("\n")}.
Infer industry suitability ONLY from supplied confirmed business information; if mixed or unknown, explain the uncertainty and adapt instead of forcing a category. Multi-location businesses need location-specific capacity, catchment and measurement. Regional, national and international businesses need language, delivery/service availability and market constraints.
Choose a small feasible set of channels by audience intent, geography, budget, available time/skills, assets, conversion readiness and legal restrictions. Consider offline options when justified; explain why selected channels fit, their effort, prerequisites and measurement. Do not recommend every channel, a universal budget split or unsupported benchmark costs. Channel share is effort, not money. When no spending budget is confirmed, recommend preparation/organic options and leave money unknown. Separate proposed allocations from actual spending. Provider connection availability is not implied by this catalogue; publishing, contacting customers and spending always need explicit authorization. Estimates require explicit assumptions and are never guaranteed.`;

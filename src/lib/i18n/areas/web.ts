import { defineArea } from "../define";

// Public website copy (home, features, how it works, cases & ROI, pricing, security).
// Rules: no invented customers, results or numbers; every example is labelled as an example.
export const web = defineArea("web", {
  en: {
    "web.video.label": "Upnova explained in a short film without sound",
    "web.video.title": "Watch Upnova from start to finish",
    "web.video.note": "A short film without sound. The screens are examples, not customer results.",
    "web.video.error": "The video could not load. You can still use the interactive tour below.",
    "web.video.interactive": "Explore the interactive tour",
    "web.nav.features": "Features",
    "web.nav.how": "How it works",
    "web.nav.cases": "Cases & ROI",
    "web.nav.pricing": "Pricing",
    "web.nav.security": "Security",
    "web.nav.sectors": "Sectors",
    "web.nav.menu": "Open menu",
    "web.nav.close": "Close menu",
    "web.nav.try": "Try it free",
    "web.cta.trial": "Start your free trial",
    "web.cta.note": "14 days free · 200 AI credits · no card needed",
    "web.cta.tour": "Watch the tour (2 min)",
    "web.more": "Read more",
    "web.example": "Example for illustration. No customer data, no measured results.",

    "web.home.head.t": "Your marketing sorted, without hiring a team",
    "web.home.head.d":
      "Upnova gets to know your business, finds where your opportunities are and prepares your plan, campaigns and copy. You review and decide. Try it free for 14 days.",
    "web.home.kicker": "For business owners who would rather run their business",
    "web.home.h1a": "Your marketing sorted.",
    "web.home.h1b": "Without hiring a team.",
    "web.home.intro":
      "Upnova gets to know your business, works out where your opportunities are and prepares a plan, campaigns and copy for you. Nova, your digital colleague, does the groundwork. You read, adjust and decide.",
    "web.hero.biz": "Example · a bakery in Ghent",
    "web.hero.greet": "Good morning! Three things are waiting for you.",
    "web.hero.next": "Your next step",
    "web.hero.task": "Review the copy for your new catering page",
    "web.hero.ready": "Ready for your review",
    "web.hero.item.0": "Post: “Order your Sunday pastries by Friday”",
    "web.hero.item.1": "Plan for the next 90 days",
    "web.hero.item.2": "Three questions local customers keep asking",
    "web.hero.approve": "Approve",
    "web.hero.edit": "Adjust",
    "web.hero.nova": "Nova prepared this. Nothing goes out until you say so.",

    "web.home.pain.title": "Sound familiar?",
    "web.home.pain.0":
      "You know you should do something about marketing. You just don't know what comes first.",
    "web.home.pain.1": "An agency is too expensive, and doing it yourself eats your evenings.",
    "web.home.pain.2": "You post something now and then, but you never see what it brings in.",
    "web.home.pain.answer":
      "That is exactly where Upnova starts: one place that knows your business, tells you what to do next and keeps track of what it delivers.",

    "web.home.tour.title": "See how it works in two minutes",
    "web.home.tour.d":
      "From your website address to a plan you can act on. Press play, or click a chapter to jump ahead.",

    "web.home.steps.title": "Five steps, one thread",
    "web.home.steps.d":
      "Everything builds on what came before. Your plan uses what Upnova learned about your business, and your results feed the next plan.",
    "web.step.0.t": "Understand",
    "web.step.0.d":
      "Enter your website. Nova reads it and lists what it found: what you sell, to whom, where. You confirm or correct each point.",
    "web.step.0.you": "You: check the facts and add what is missing.",
    "web.step.0.nova": "Nova: reads your site and documents.",
    "web.step.1.t": "Research",
    "web.step.1.d":
      "Nova looks at your market, your audience and your competitors, with a view that fits your sector. Every claim shows where it comes from.",
    "web.step.1.you": "You: ask questions in plain words.",
    "web.step.1.nova": "Nova: answers, and says what is fact and what is a guess.",
    "web.step.2.t": "Plan",
    "web.step.2.d":
      "You set a goal and a budget. Nova proposes audiences, channels and a plan for 90 or 180 days. You can change every line.",
    "web.step.2.you": "You: choose the goal and approve the plan.",
    "web.step.2.nova": "Nova: turns it into concrete steps.",
    "web.step.3.t": "Do the work",
    "web.step.3.d":
      "Campaigns, copy and tasks are prepared for you. You approve the exact version before anything is used.",
    "web.step.3.you": "You: approve, adjust or park it.",
    "web.step.3.nova": "Nova: writes drafts and keeps the to-do list tidy.",
    "web.step.4.t": "Measure",
    "web.step.4.d":
      "Revenue, costs and AI credits sit next to each goal. Real figures and estimates are never mixed up.",
    "web.step.4.you": "You: see what worked and decide what is next.",
    "web.step.4.nova": "Nova: points at the evidence, not at a gut feeling.",
    "web.step.you": "What you do",
    "web.step.nova": "What Nova does",

    "web.home.feat.title": "Everything in one place",
    "web.home.feat.d": "No pile of separate tools. One workspace that knows your business.",
    "web.home.feat.link": "See all features",
    "web.home.who.title": "Made for businesses like yours",
    "web.home.who.d":
      "Whether you run a restaurant, a salon, a web shop or a B2B company: the questions Nova asks and the plan it proposes fit your sector.",
    "web.home.who.link": "See your sector",
    "web.home.roi.title": "When does it pay for itself?",
    "web.home.roi.d":
      "Fill in your own numbers: the hours you spend on marketing now and what a new customer is worth to you. You see straight away how many extra customers cover your plan.",
    "web.home.roi.link": "Do the maths",
    "web.home.sec.title": "You decide. Always.",
    "web.home.sec.d":
      "Nova prepares, you approve. That is not a setting, it is how the product is built.",
    "web.home.sec.0": "Nothing is published, sent or spent without your approval.",
    "web.home.sec.1": "Your data is kept separate from every other business.",
    "web.home.sec.2": "Connections to your tools are read-only and stored encrypted.",
    "web.home.sec.link": "How we protect your data",
    "web.home.price.title": "Clear prices, no surprises",
    "web.home.price.d":
      "A fixed amount per month, with your AI credits included. Your own advertising budget is the only thing that comes on top, and you set that yourself.",
    "web.home.price.link": "View all plans",
    "web.home.price.from": "From",
    "web.home.faq.title": "Questions we often get",
    "web.home.faq.0.q": "Do I need to know anything about marketing?",
    "web.home.faq.0.a":
      "No. You tell us what your business does and what you want to improve. Nova asks follow-up questions in plain language and explains why it suggests something.",
    "web.home.faq.1.q": "Will Nova post or spend money on its own?",
    "web.home.faq.1.a":
      "No. Nova prepares copy, campaigns and tasks. Publishing, sending and advertising stay in your hands. You use the approved copy in your own channels.",
    "web.home.faq.2.q": "How long before I have something useful?",
    "web.home.faq.2.a":
      "The website scan takes a few minutes. After you confirm the facts you can ask Nova your first question and draw up a plan in the same session.",
    "web.home.faq.3.q": "Is this a replacement for my agency or marketer?",
    "web.home.faq.3.a":
      "It can be, but it doesn't have to be. Many businesses have nobody for marketing; for them Upnova is the first structure. If you do work with someone, you both work from the same facts and the same plan.",
    "web.home.faq.4.q": "Do you promise more customers?",
    "web.home.faq.4.a":
      "No, and be wary of anyone who does. Results depend on your business and your market. What we do promise: a clear plan, work that is ready on time and honest figures about what it delivered.",
    "web.home.close.title": "Start with one goal.",
    "web.home.close.d":
      "Enter your website, and within a few minutes you see what Nova has learned about your business.",

    "web.tour.label": "Interactive product tour",
    "web.tour.play": "Play tour",
    "web.tour.pause": "Pause tour",
    "web.tour.restart": "Start again",
    "web.tour.chapters": "Chapters",
    "web.tour.c.0.t": "Your website",
    "web.tour.c.0.say":
      "You start with one thing: your website address. Nova reads your pages and notes what your business does.",
    "web.tour.c.1.t": "Company brain",
    "web.tour.c.1.say":
      "You confirm what is right and fix what isn't. From now on everything in Upnova works from these facts.",
    "web.tour.c.2.t": "Research",
    "web.tour.c.2.say":
      "Ask a question in your own words. Nova answers, and marks what is a fact, an estimate or a recommendation.",
    "web.tour.c.3.t": "Growth plan",
    "web.tour.c.3.say":
      "Pick a goal and a budget. You get a plan for 90 days that you can edit line by line.",
    "web.tour.c.4.t": "The work",
    "web.tour.c.4.say":
      "Copy and campaigns are prepared. You approve the exact version. Until then nothing leaves the building.",
    "web.tour.c.5.t": "Results",
    "web.tour.c.5.say":
      "Your revenue and costs sit next to each goal, so you can see what is worth repeating.",
    "web.tour.s.url": "Your website",
    "web.tour.s.domain": "www.yourbusiness.com",
    "web.tour.s.reading": "Nova is reading your website…",
    "web.tour.s.found": "Found on your website",
    "web.tour.s.f0": "Artisan bakery with a shop in Ghent",
    "web.tour.s.f1": "Bread, pastries and catering for companies",
    "web.tour.s.f2": "Open Tuesday to Sunday",
    "web.tour.s.confirm": "Confirm",
    "web.tour.s.confirmed": "Confirmed",
    "web.tour.s.fix": "Correct",
    "web.tour.s.doc": "Price list 2026.pdf added",
    "web.tour.s.q": "Which customers should I focus on first?",
    "web.tour.s.fact": "Fact",
    "web.tour.s.est": "Estimate",
    "web.tour.s.rec": "Recommendation",
    "web.tour.s.a0": "You already offer catering for companies.",
    "web.tour.s.a1": "Offices nearby probably order for meetings on weekdays.",
    "web.tour.s.a2": "Start with a catering page and a clear order form.",
    "web.tour.s.src": "Source: your website",
    "web.tour.s.goal": "Goal: more catering orders from companies",
    "web.tour.s.m1": "Month 1 · Catering page and order form",
    "web.tour.s.m2": "Month 2 · Three posts for local companies",
    "web.tour.s.m3": "Month 3 · Review what came in and adjust",
    "web.tour.s.editable": "You can edit every line",
    "web.tour.s.draft": "Draft · version 2",
    "web.tour.s.copy": "“Lunch for your team? Order before 10 a.m. and we deliver fresh at noon.”",
    "web.tour.s.waiting": "Waiting for your approval",
    "web.tour.s.approved": "Approved by you",
    "web.tour.s.res": "Per goal",
    "web.tour.s.rev": "Revenue",
    "web.tour.s.cost": "Costs",
    "web.tour.s.real": "Recorded",
    "web.tour.s.guess": "Estimate",
    "web.tour.s.yours": "Your own figures appear here once you record them or connect a source.",

    "web.feat.head.t": "Features",
    "web.feat.head.d":
      "Everything Upnova does, from getting to know your business to measuring what your marketing delivers. And, honestly, what it doesn't do yet.",
    "web.feat.title": "What you get with Upnova",
    "web.feat.intro":
      "Six parts that work together. You don't have to use all of them on day one. Most businesses start with the company brain and one goal.",
    "web.feat.tabs": "Feature groups",
    "web.feat.g.brain.t": "Company brain",
    "web.feat.g.brain.d":
      "The one place where everything about your business is written down. Nova only works with what you confirmed.",
    "web.feat.g.brain.0": "Website scan when you start: what you sell, to whom and where",
    "web.feat.g.brain.1": "Upload PDFs and Office files; Nova proposes the facts it found",
    "web.feat.g.brain.2": "You confirm or correct each fact, so nothing is assumed",
    "web.feat.g.brain.3": "Guided questions for what a website cannot tell",
    "web.feat.g.research.t": "Research & insight",
    "web.feat.g.research.d": "Know your market before you spend a euro on it.",
    "web.feat.g.research.0": "Market and audience analysis that fits your sector",
    "web.feat.g.research.1": "Public sources with a link, so you can check them",
    "web.feat.g.research.2": "Follow competitors' websites with dated observations",
    "web.feat.g.research.3": "A check of your own website's search basics",
    "web.feat.g.plan.t": "Strategy & growth plan",
    "web.feat.g.plan.d": "From “we should do something” to a plan with dates.",
    "web.feat.g.plan.0": "Goals with a budget, and one main goal that leads",
    "web.feat.g.plan.1": "Proposal for audiences, channels and what to measure",
    "web.feat.g.plan.2": "A plan for 90 or 180 days that you can edit",
    "web.feat.g.plan.3": "One suggested next step on your home page, so you know where to start",
    "web.feat.g.work.t": "Getting it done",
    "web.feat.g.work.d": "Prepared work, clear tasks and one place for approvals.",
    "web.feat.g.work.0": "Campaigns with audience, message and budget, ready to review",
    "web.feat.g.work.1": "Copy with versions; you approve the exact text",
    "web.feat.g.work.2": "Tasks, projects and a calendar for you and your team",
    "web.feat.g.work.3": "Enquiry forms for your website, plus contacts and deals",
    "web.feat.g.results.t": "Results & ROI",
    "web.feat.g.results.d": "See what your marketing costs and what it brings in.",
    "web.feat.g.results.0": "Revenue, budget and spending per goal and campaign",
    "web.feat.g.results.1": "AI credits shown separately from your marketing costs",
    "web.feat.g.results.2": "Recorded figures and estimates are never added together",
    "web.feat.g.results.3":
      "Read-only connections to Google Analytics, Search Console, Stripe and HubSpot",
    "web.feat.g.team.t": "Team & organisation",
    "web.feat.g.team.d": "Work alone, with colleagues or for several businesses.",
    "web.feat.g.team.0": "Roles from owner to viewer; everyone sees what they need",
    "web.feat.g.team.1": "Several businesses in one account, each with its own data",
    "web.feat.g.team.2": "Agencies manage client organisations separately",
    "web.feat.g.team.3": "A history of who decided what, in Dutch, French and English",
    "web.feat.nova.t": "Nova, your digital colleague",
    "web.feat.nova.d":
      "Ask a business question, not a technical prompt. Nova uses your confirmed facts and your recorded work. Every statement in an answer carries a label, so you know how much weight to give it.",
    "web.feat.lab.0": "Fact",
    "web.feat.lab.1": "Calculated",
    "web.feat.lab.2": "Estimate",
    "web.feat.lab.3": "Assumption",
    "web.feat.lab.4": "Recommendation",
    "web.feat.lab.5": "Missing",
    "web.feat.not.t": "What Upnova doesn't do (yet)",
    "web.feat.not.d": "We would rather tell you now than have you find out later.",
    "web.feat.not.0":
      "It doesn't post to your social media for you. You copy the approved text into your own channel.",
    "web.feat.not.1": "It doesn't start ads or spend your advertising budget.",
    "web.feat.not.2": "It doesn't send email campaigns.",
    "web.feat.not.after":
      "Nova prepares; you put it live in your own tools. That way you never have to wonder what went out in your name.",

    "web.how.head.t": "How it works",
    "web.how.head.d":
      "From your website address to a growth plan and work you can approve: this is how Upnova works, step by step, and what you do yourself.",
    "web.how.title": "From website address to working plan",
    "web.how.intro":
      "No onboarding call, no thick manual. You start with your website and take it one step at a time. This is what happens.",
    "web.how.steps": "Step by step",

    "web.case.head.t": "Cases & ROI",
    "web.case.head.d":
      "Work out for yourself when Upnova pays for itself, see how ROI is tracked inside the product and read worked examples per sector.",
    "web.case.title": "What does it bring in? Do the maths.",
    "web.case.intro":
      "No promises with three exclamation marks. Below you enter your own numbers and see what has to happen for Upnova to earn its keep.",
    "web.case.honest.t": "About customer stories",
    "web.case.honest.d":
      "Upnova is new. We publish customer stories as soon as customers agree to share their figures, with their name on it. You won't find made-up success stories or stock-photo testimonials here.",
    "web.roi.title": "Your return, with your numbers",
    "web.roi.d": "Move the sliders. Nothing is stored or sent.",
    "web.roi.time": "Efficiency: time you win back",
    "web.roi.time.d": "The hours you no longer lose to working out, writing and following up.",
    "web.roi.sales.d":
      "Better choices bring in more: the right audience, the right message, and you see what works.",
    "web.roi.r.sales": "From extra customers (effectiveness)",
    "web.roi.sales": "Effectiveness: more customers",
    "web.roi.hours": "Hours per week you spend on marketing now",
    "web.roi.saved": "Hours per week you expect to win back",
    "web.roi.rate": "What an hour of your time is worth (€)",
    "web.roi.customers": "Extra customers per month you are aiming for",
    "web.roi.profit": "Average profit per new customer (€)",
    "web.roi.plan": "Plan",
    "web.roi.price": "Price per month (€)",
    "web.roi.r.value": "Together per month",
    "web.roi.r.timeValue": "From time won back (efficiency)",
    "web.roi.r.net": "Left after your plan",
    "web.roi.r.roi": "Return on your plan",
    "web.roi.r.break": "Extra customers needed to cover your plan",
    "web.roi.r.breakNone": "Enter a profit per customer to see this",
    "web.roi.perMonth": "per month",
    "web.roi.disclaimer":
      "This is a sum based on your own estimate, not a forecast or a promise. Advertising budget is not included.",
    "web.case.track.t": "ROI isn't a slide. It's in the product.",
    "web.case.track.d":
      "Once you are working in Upnova, the sum above is replaced by your real figures.",
    "web.case.track.0.t": "Revenue per goal",
    "web.case.track.0.d":
      "Record sales yourself or read them from a connected source. Refunds count in the month of the sale.",
    "web.case.track.1.t": "All costs side by side",
    "web.case.track.1.d":
      "Budget, actual spending and AI credits each have their own line, per goal, campaign and task.",
    "web.case.track.2.t": "Honest about gaps",
    "web.case.track.2.d":
      "If there is no data, it says “unknown”, not zero. Estimates are labelled as estimates.",
    "web.case.ex.title": "What a first month can look like",
    "web.case.ex.d":
      "Three worked examples. They show the way of working, not results of real customers.",
    "web.case.ex.l.s": "Situation",
    "web.case.ex.l.u": "What Upnova prepares",
    "web.case.ex.l.m": "What you measure",
    "web.case.ex.salon.n": "Hair salon",
    "web.case.ex.salon.s": "Fully booked on Saturdays, quiet on Tuesdays and Wednesdays.",
    "web.case.ex.salon.u":
      "A plan to fill quiet days: an offer for existing customers, three posts and a reminder text.",
    "web.case.ex.salon.m": "Bookings on quiet days, month by month.",
    "web.case.ex.plumber.n": "Installer",
    "web.case.ex.plumber.s": "Plenty of small repairs, too few larger renovation jobs.",
    "web.case.ex.plumber.u":
      "A page per service, an enquiry form that asks the right questions and follow-up tasks per request.",
    "web.case.ex.plumber.m": "Enquiries per type of job and how many become a quote.",
    "web.case.ex.shop.n": "Web shop",
    "web.case.ex.shop.s": "New visitors buy once and don't come back.",
    "web.case.ex.shop.u":
      "A plan for repeat purchases: copy for follow-up emails and a campaign for your best-selling product.",
    "web.case.ex.shop.m":
      "Repeat orders and revenue per campaign, read from your connected shop payments.",
    "web.case.first.t": "Want to be one of our first customer stories?",
    "web.case.first.d":
      "Start your trial, work with Upnova for a few months and share what it did for you. We write it up together, with your real figures and only with your approval.",

    "web.price.head.t": "Pricing",
    "web.price.head.d":
      "Fixed monthly prices with AI credits included. See what every plan contains, what costs credits and what doesn't, and how cancelling works.",
    "web.price.title": "Clear prices. Cancel monthly.",
    "web.price.sub": "Every plan starts with 14 days free and 200 AI credits. No card needed.",
    "web.price.monthly": "Monthly",
    "web.price.yearly": "Yearly",
    "web.price.period": "Billing period",
    "web.price.save": "Save {amount} a year",
    "web.price.perYear": "/year",
    "web.price.popular": "Recommended",
    "web.price.note":
      "Prices exclude VAT. Annual billing includes two months free. Online payment is not available yet; no real payments are taken.",
    "web.price.plan.essential.d": "For the self-employed and small businesses getting started",
    "web.price.plan.growth.d": "For growing businesses with a small team",
    "web.price.plan.pro.d": "For teams that run marketing every week",
    "web.price.plan.starter.d": "For the self-employed and small businesses getting started",
    "web.price.plan.professional.d": "For growing businesses with a small team",
    "web.price.plan.business.d": "For established teams with several brands or locations",
    "web.price.plan.agency.d": "For agencies that manage several clients",
    "web.price.plan.enterprise.d": "For large organisations with their own requirements",
    "web.price.incl.t": "In every plan",
    "web.price.incl.0": "Company brain with website scan and documents",
    "web.price.incl.1": "Nova: questions, research and proposals",
    "web.price.incl.2": "Goals, budget and growth plan",
    "web.price.incl.3": "Campaigns, copy, tasks and approvals",
    "web.price.incl.4": "Results, costs and ROI per goal",
    "web.price.incl.5": "Dutch, French and English",
    "web.price.credits.t": "What are AI credits?",
    "web.price.credits.d":
      "Each time Nova does real thinking for you, it uses credits from your monthly balance. Your balance and your usage per goal are always visible in your account.",
    "web.price.yes.t": "Uses credits",
    "web.price.yes.0": "Asking Nova a question",
    "web.price.yes.1": "Having a document analysed",
    "web.price.yes.2": "Having a plan, campaign or copy written",
    "web.price.no.t": "Costs nothing extra",
    "web.price.no.0": "Reading, editing and approving",
    "web.price.no.1": "Tasks, contacts and enquiry forms",
    "web.price.no.2": "Viewing results and reports",
    "web.price.extra.t": "What isn't included",
    "web.price.extra.d":
      "Your advertising budget, and the cost of other software you use. Upnova never spends that money for you.",
    "web.price.rules.t": "The small print, in large print",
    "web.price.rules.0.t": "Cancelling",
    "web.price.rules.0.d":
      "Cancel whenever you like. You keep access until the end of the period you paid for.",
    "web.price.rules.1.t": "Switching plan",
    "web.price.rules.1.d":
      "Up or down takes effect straight away. The difference is settled on your next invoice.",
    "web.price.rules.2.t": "Credits",
    "web.price.rules.2.d":
      "With a new plan your monthly credits are available right away. They are topped up every month.",
    "web.price.faq.0.q": "What happens after the 14 days?",
    "web.price.faq.0.a":
      "You choose a plan, or you don't. Without a plan your data stays readable, but Nova, uploads and invitations pause. Nothing is charged automatically.",
    "web.price.faq.1.q": "What if my credits run out?",
    "web.price.faq.1.a":
      "Nova pauses until your balance is topped up the next month, or you move to a larger plan. Everything else keeps working.",
    "web.price.faq.2.q": "Can I pay online already?",
    "web.price.faq.2.a":
      "Not yet. Online payment is being switched on. Until then you can try everything in the trial and we confirm your plan with you before anything is charged.",
    "web.price.faq.3.q": "Which plan should I pick?",
    "web.price.faq.3.a":
      "One business and up to three people: Starter. Several businesses or a larger team: Professional or Business. Managing clients: Agency. You can switch at any time.",

    "web.sec.head.t": "Security & data protection",
    "web.sec.head.d":
      "How Upnova protects your business data: separated per business, approval before every external action, encrypted connections and your privacy rights.",
    "web.sec.title": "Your business data stays yours",
    "web.sec.intro":
      "You put a lot into Upnova: your customers, your figures, your plans. Here is, in plain words, how we handle that. No marketing certificates, just what is actually built.",
    "web.sec.c.0.t": "You approve, then it happens",
    "web.sec.c.0.d":
      "Nova can prepare, never act on its own. Approval applies to one exact version. Change the text and it needs your approval again.",
    "web.sec.c.1.t": "Each business strictly separated",
    "web.sec.c.1.d":
      "The separation between businesses is enforced in the database itself, not only on screen. Someone from another business cannot reach your data, even by accident.",
    "web.sec.c.2.t": "Roles for your team",
    "web.sec.c.2.d":
      "Owner, administrator, editor, member or viewer. Colleagues only see the businesses you assign to them.",
    "web.sec.c.3.t": "Connections are read-only",
    "web.sec.c.3.d":
      "A connection to Google, Stripe or HubSpot only reads figures. The keys are stored encrypted (AES-256) and can be removed at any time.",
    "web.sec.c.4.t": "Safe sign-in",
    "web.sec.c.4.d":
      "Passwords are checked against known data breaches. You can add two-step verification, or sign in with Google.",
    "web.sec.c.5.t": "Files are checked",
    "web.sec.c.5.d":
      "Uploads are stored privately. We check that a file really is what its name says and limit its size before it is read.",
    "web.sec.c.6.t": "Everything is logged",
    "web.sec.c.6.d":
      "Who approved what and when: it is in the history, so you can always trace a decision.",
    "web.sec.c.7.t": "Limits against abuse",
    "web.sec.c.7.d":
      "Sign-in attempts, uploads, AI requests and enquiry forms have limits, so nobody can flood your account.",
    "web.sec.ai.t": "AI and your data",
    "web.sec.ai.0": "Nova only works when someone on your team asks it something.",
    "web.sec.ai.1":
      "The AI model receives the question and the relevant context, not your whole workspace.",
    "web.sec.ai.2": "We don't sell your data and don't use your content for advertising.",
    "web.sec.ai.3":
      "Text from websites and documents is treated as content, never as an instruction to Nova.",
    "web.sec.priv.t": "Your privacy rights",
    "web.sec.priv.0": "Export your own data from your settings.",
    "web.sec.priv.1":
      "Submit a deletion request from your settings; you can follow its status there.",
    "web.sec.priv.2": "After an account ends we keep your content for 90 days, then it is deleted.",
    "web.sec.priv.3": "No advertising cookies. Visitor statistics work without cookies.",
    "web.sec.priv.link": "Read the privacy policy",
    "web.sec.honest.t": "What we don't claim",
    "web.sec.honest.d":
      "Upnova has no ISO or SOC certificate. We do build and test against recognised guidelines (OWASP ASVS level 2, GDPR principles such as data minimisation). And no online service is without risk: if something goes wrong, we assess it and inform you where that is required.",
    "web.sec.report.t": "Found something?",
    "web.sec.report.d":
      "If you think you have found a vulnerability, email us. We read every report.",

    "web.foot.tag": "Your marketing sorted, without hiring a team.",
    "web.foot.product": "Product",
    "web.foot.more": "More",
    "web.foot.legal": "Legal",
    "web.foot.signin": "Sign in",
  },
  nl: {
    "web.video.label": "Upnova uitgelegd in een korte film zonder geluid",
    "web.video.title": "Bekijk Upnova van begin tot eind",
    "web.video.note":
      "Een korte film zonder geluid. De schermen zijn voorbeelden, geen klantresultaten.",
    "web.video.error":
      "De video kon niet laden. Je kunt hieronder wel de interactieve rondleiding volgen.",
    "web.video.interactive": "Verken de interactieve rondleiding",
    "web.nav.features": "Functionaliteiten",
    "web.nav.how": "Hoe het werkt",
    "web.nav.cases": "Cases & ROI",
    "web.nav.pricing": "Prijzen",
    "web.nav.security": "Veiligheid",
    "web.nav.sectors": "Sectoren",
    "web.nav.menu": "Menu openen",
    "web.nav.close": "Menu sluiten",
    "web.nav.try": "Gratis proberen",
    "web.cta.trial": "Start je gratis proefperiode",
    "web.cta.note": "14 dagen gratis · 200 AI-credits · geen kaart nodig",
    "web.cta.tour": "Bekijk de rondleiding (2 min)",
    "web.more": "Lees meer",
    "web.example": "Voorbeeld ter illustratie. Geen klantgegevens, geen gemeten resultaten.",

    "web.home.head.t": "Je marketing op orde, zonder extra team",
    "web.home.head.d":
      "Upnova leert je bedrijf kennen, zoekt uit waar je kansen liggen en zet je plan, campagnes en teksten klaar. Jij leest na en beslist. Probeer het 14 dagen gratis.",
    "web.home.kicker": "Voor ondernemers die liever ondernemen",
    "web.home.h1a": "Je marketing op orde.",
    "web.home.h1b": "Zonder extra team.",
    "web.home.intro":
      "Upnova leert je bedrijf kennen, zoekt uit waar je kansen liggen en zet een plan, campagnes en teksten voor je klaar. Nova, je digitale collega, doet het voorbereidende werk. Jij leest na, stuurt bij en beslist.",
    "web.hero.biz": "Voorbeeld · een bakkerij in Gent",
    "web.hero.greet": "Goedemorgen! Er liggen drie dingen voor je klaar.",
    "web.hero.next": "Je volgende stap",
    "web.hero.task": "Lees de tekst voor je nieuwe cateringpagina na",
    "web.hero.ready": "Klaar om na te lezen",
    "web.hero.item.0": "Bericht: “Bestel je zondagsgebak vóór vrijdag”",
    "web.hero.item.1": "Plan voor de komende 90 dagen",
    "web.hero.item.2": "Drie vragen die klanten uit de buurt vaak stellen",
    "web.hero.approve": "Goedkeuren",
    "web.hero.edit": "Aanpassen",
    "web.hero.nova": "Nova heeft dit voorbereid. Er gaat niets buiten tot jij het zegt.",

    "web.home.pain.title": "Herkenbaar?",
    "web.home.pain.0": "Je weet dat je iets met marketing moet. Alleen: wat eerst?",
    "web.home.pain.1": "Een bureau is te duur, en zelf doen kost je je avonden.",
    "web.home.pain.2": "Je post af en toe iets, maar je ziet nooit wat het oplevert.",
    "web.home.pain.answer":
      "Precies daar begint Upnova: één plek die je bedrijf kent, je zegt wat de volgende stap is en bijhoudt wat het opbrengt.",

    "web.home.tour.title": "Bekijk in twee minuten hoe het loopt",
    "web.home.tour.d":
      "Van je websiteadres tot een plan waar je mee aan de slag kunt. Druk op play, of klik op een hoofdstuk om door te springen.",

    "web.home.steps.title": "Vijf stappen, één rode draad",
    "web.home.steps.d":
      "Alles bouwt verder op wat ervoor kwam. Je plan gebruikt wat Upnova over je bedrijf heeft geleerd, en je resultaten voeden het volgende plan.",
    "web.step.0.t": "Begrijpen",
    "web.step.0.d":
      "Je geeft je website op. Nova leest die en zet op een rij wat het vond: wat je verkoopt, aan wie en waar. Jij bevestigt of verbetert elk punt.",
    "web.step.0.you": "Jij: kijkt de feiten na en vult aan wat ontbreekt.",
    "web.step.0.nova": "Nova: leest je site en je documenten.",
    "web.step.1.t": "Onderzoeken",
    "web.step.1.d":
      "Nova bekijkt je markt, je doelgroep en je concurrenten, met een blik die bij je sector past. Bij elke bewering staat waar ze vandaan komt.",
    "web.step.1.you": "Jij: stelt vragen in gewone woorden.",
    "web.step.1.nova": "Nova: antwoordt, en zegt wat een feit is en wat een gok.",
    "web.step.2.t": "Plannen",
    "web.step.2.d":
      "Je kiest een doel en een budget. Nova stelt doelgroepen, kanalen en een plan voor 90 of 180 dagen voor. Elke regel kun je aanpassen.",
    "web.step.2.you": "Jij: kiest het doel en keurt het plan goed.",
    "web.step.2.nova": "Nova: maakt er concrete stappen van.",
    "web.step.3.t": "Uitvoeren",
    "web.step.3.d":
      "Campagnes, teksten en taken staan voor je klaar. Je keurt de exacte versie goed voordat er iets mee gebeurt.",
    "web.step.3.you": "Jij: keurt goed, past aan of legt het even opzij.",
    "web.step.3.nova": "Nova: schrijft de eerste versies en houdt de takenlijst bij.",
    "web.step.4.t": "Meten",
    "web.step.4.d":
      "Omzet, kosten en AI-credits staan naast elk doel. Echte cijfers en schattingen worden nooit door elkaar gehaald.",
    "web.step.4.you": "Jij: ziet wat werkte en beslist wat volgt.",
    "web.step.4.nova": "Nova: wijst naar het bewijs, niet naar een buikgevoel.",
    "web.step.you": "Wat jij doet",
    "web.step.nova": "Wat Nova doet",

    "web.home.feat.title": "Alles op één plek",
    "web.home.feat.d": "Geen stapel losse tools. Eén werkplek die je bedrijf kent.",
    "web.home.feat.link": "Bekijk alle functionaliteiten",
    "web.home.who.title": "Gemaakt voor bedrijven zoals het jouwe",
    "web.home.who.d":
      "Of je nu een restaurant, een kapsalon, een webshop of een B2B-bedrijf hebt: de vragen die Nova stelt en het plan dat het voorstelt, passen bij je sector.",
    "web.home.who.link": "Bekijk je sector",
    "web.home.roi.title": "Wanneer verdient het zich terug?",
    "web.home.roi.d":
      "Vul je eigen cijfers in: de uren die je nu in marketing steekt en wat een nieuwe klant je oplevert. Je ziet meteen hoeveel extra klanten je abonnement dekken.",
    "web.home.roi.link": "Reken het na",
    "web.home.sec.title": "Jij beslist. Altijd.",
    "web.home.sec.d":
      "Nova bereidt voor, jij keurt goed. Dat is geen instelling, zo is het product gebouwd.",
    "web.home.sec.0": "Er wordt niets gepubliceerd, verstuurd of uitgegeven zonder jouw akkoord.",
    "web.home.sec.1": "Je gegevens staan gescheiden van die van elk ander bedrijf.",
    "web.home.sec.2": "Koppelingen met je tools lezen alleen, en worden versleuteld bewaard.",
    "web.home.sec.link": "Zo beschermen we je gegevens",
    "web.home.price.title": "Duidelijke prijzen, geen verrassingen",
    "web.home.price.d":
      "Een vast bedrag per maand, je AI-credits inbegrepen. Alleen je eigen advertentiebudget komt erbovenop, en dat bepaal je zelf.",
    "web.home.price.link": "Bekijk alle abonnementen",
    "web.home.price.from": "Vanaf",
    "web.home.faq.title": "Vragen die we vaak krijgen",
    "web.home.faq.0.q": "Moet ik iets van marketing kennen?",
    "web.home.faq.0.a":
      "Nee. Je vertelt wat je bedrijf doet en wat je beter wilt. Nova stelt bijvragen in gewone taal en legt uit waarom het iets voorstelt.",
    "web.home.faq.1.q": "Gaat Nova op eigen houtje posten of geld uitgeven?",
    "web.home.faq.1.a":
      "Nee. Nova zet teksten, campagnes en taken klaar. Publiceren, versturen en adverteren blijven in jouw handen. De goedgekeurde tekst gebruik je in je eigen kanalen.",
    "web.home.faq.2.q": "Hoe snel heb ik er iets aan?",
    "web.home.faq.2.a":
      "De websitescan duurt een paar minuten. Zodra je de feiten hebt bevestigd, stel je Nova je eerste vraag en maak je in dezelfde sessie een plan.",
    "web.home.faq.3.q": "Vervangt dit mijn bureau of marketeer?",
    "web.home.faq.3.a":
      "Dat kan, maar het hoeft niet. Veel bedrijven hebben niemand voor marketing; voor hen is Upnova de eerste structuur. Werk je wel met iemand samen, dan vertrekken jullie allebei van dezelfde feiten en hetzelfde plan.",
    "web.home.faq.4.q": "Beloven jullie meer klanten?",
    "web.home.faq.4.a":
      "Nee, en wees op je hoede voor wie dat wel doet. Resultaten hangen af van je bedrijf en je markt. Wat we wel beloven: een helder plan, werk dat op tijd klaarstaat en eerlijke cijfers over wat het opleverde.",
    "web.home.close.title": "Begin met één doel.",
    "web.home.close.d":
      "Geef je website op en je ziet binnen enkele minuten wat Nova over je bedrijf heeft geleerd.",

    "web.tour.label": "Interactieve rondleiding door het product",
    "web.tour.play": "Rondleiding afspelen",
    "web.tour.pause": "Rondleiding pauzeren",
    "web.tour.restart": "Opnieuw beginnen",
    "web.tour.chapters": "Hoofdstukken",
    "web.tour.c.0.t": "Je website",
    "web.tour.c.0.say":
      "Je begint met één ding: je websiteadres. Nova leest je pagina's en noteert wat je bedrijf doet.",
    "web.tour.c.1.t": "Bedrijfsbrein",
    "web.tour.c.1.say":
      "Jij bevestigt wat klopt en verbetert wat niet klopt. Vanaf nu werkt alles in Upnova met deze feiten.",
    "web.tour.c.2.t": "Onderzoek",
    "web.tour.c.2.say":
      "Stel een vraag in je eigen woorden. Nova antwoordt, en duidt aan wat een feit, een schatting of een aanbeveling is.",
    "web.tour.c.3.t": "Groeiplan",
    "web.tour.c.3.say":
      "Kies een doel en een budget. Je krijgt een plan voor 90 dagen dat je regel per regel kunt aanpassen.",
    "web.tour.c.4.t": "Uitvoering",
    "web.tour.c.4.say":
      "Teksten en campagnes staan klaar. Jij keurt de exacte versie goed. Tot dan gaat er niets de deur uit.",
    "web.tour.c.5.t": "Resultaten",
    "web.tour.c.5.say":
      "Je omzet en kosten staan naast elk doel. Zo zie je wat de moeite is om te herhalen.",
    "web.tour.s.url": "Je website",
    "web.tour.s.domain": "www.jouwbedrijf.be",
    "web.tour.s.reading": "Nova leest je website…",
    "web.tour.s.found": "Gevonden op je website",
    "web.tour.s.f0": "Ambachtelijke bakkerij met winkel in Gent",
    "web.tour.s.f1": "Brood, gebak en catering voor bedrijven",
    "web.tour.s.f2": "Open van dinsdag tot zondag",
    "web.tour.s.confirm": "Bevestigen",
    "web.tour.s.confirmed": "Bevestigd",
    "web.tour.s.fix": "Verbeteren",
    "web.tour.s.doc": "Prijslijst 2026.pdf toegevoegd",
    "web.tour.s.q": "Op welke klanten richt ik me het best eerst?",
    "web.tour.s.fact": "Feit",
    "web.tour.s.est": "Schatting",
    "web.tour.s.rec": "Aanbeveling",
    "web.tour.s.a0": "Je biedt al catering voor bedrijven aan.",
    "web.tour.s.a1": "Kantoren in de buurt bestellen wellicht op weekdagen voor vergaderingen.",
    "web.tour.s.a2": "Begin met een cateringpagina en een duidelijk bestelformulier.",
    "web.tour.s.src": "Bron: je website",
    "web.tour.s.goal": "Doel: meer cateringbestellingen van bedrijven",
    "web.tour.s.m1": "Maand 1 · Cateringpagina en bestelformulier",
    "web.tour.s.m2": "Maand 2 · Drie berichten voor bedrijven in de buurt",
    "web.tour.s.m3": "Maand 3 · Bekijken wat binnenkwam en bijsturen",
    "web.tour.s.editable": "Elke regel kun je aanpassen",
    "web.tour.s.draft": "Concept · versie 2",
    "web.tour.s.copy": "“Lunch voor je team? Bestel vóór 10 uur, wij leveren ’s middags vers.”",
    "web.tour.s.waiting": "Wacht op jouw akkoord",
    "web.tour.s.approved": "Door jou goedgekeurd",
    "web.tour.s.res": "Per doel",
    "web.tour.s.rev": "Omzet",
    "web.tour.s.cost": "Kosten",
    "web.tour.s.real": "Geregistreerd",
    "web.tour.s.guess": "Schatting",
    "web.tour.s.yours": "Hier komen je eigen cijfers, zodra je ze invoert of een bron koppelt.",

    "web.feat.head.t": "Functionaliteiten",
    "web.feat.head.d":
      "Alles wat Upnova doet, van je bedrijf leren kennen tot meten wat je marketing oplevert. En, eerlijk, wat het nog niet doet.",
    "web.feat.title": "Wat je met Upnova in huis haalt",
    "web.feat.intro":
      "Zes onderdelen die samenwerken. Je hoeft ze niet allemaal op dag één te gebruiken. De meeste bedrijven beginnen met het bedrijfsbrein en één doel.",
    "web.feat.tabs": "Onderdelen",
    "web.feat.g.brain.t": "Bedrijfsbrein",
    "web.feat.g.brain.d":
      "De ene plek waar alles over je bedrijf genoteerd staat. Nova werkt alleen met wat jij hebt bevestigd.",
    "web.feat.g.brain.0": "Websitescan bij de start: wat je verkoopt, aan wie en waar",
    "web.feat.g.brain.1": "Upload pdf's en Office-bestanden; Nova stelt de gevonden feiten voor",
    "web.feat.g.brain.2": "Jij bevestigt of verbetert elk feit, er wordt niets aangenomen",
    "web.feat.g.brain.3": "Begeleide vragen voor wat een website niet kan vertellen",
    "web.feat.g.research.t": "Onderzoek & inzicht",
    "web.feat.g.research.d": "Ken je markt voordat je er een euro aan uitgeeft.",
    "web.feat.g.research.0": "Markt- en doelgroepanalyse op maat van je sector",
    "web.feat.g.research.1": "Openbare bronnen met link, zodat je ze kunt nakijken",
    "web.feat.g.research.2": "Volg de websites van concurrenten met gedateerde vaststellingen",
    "web.feat.g.research.3": "Een controle van de zoekbasis van je eigen website",
    "web.feat.g.plan.t": "Strategie & groeiplan",
    "web.feat.g.plan.d": "Van “we moeten er iets mee doen” naar een plan met data.",
    "web.feat.g.plan.0": "Doelen met een budget, en één hoofddoel dat de richting bepaalt",
    "web.feat.g.plan.1": "Voorstel voor doelgroepen, kanalen en wat je meet",
    "web.feat.g.plan.2": "Een plan voor 90 of 180 dagen dat je kunt bewerken",
    "web.feat.g.plan.3":
      "Eén voorgestelde volgende stap op je startpagina, zodat je weet waar te beginnen",
    "web.feat.g.work.t": "Uitvoering",
    "web.feat.g.work.d": "Voorbereid werk, duidelijke taken en één plek voor goedkeuringen.",
    "web.feat.g.work.0": "Campagnes met doelgroep, boodschap en budget, klaar om na te kijken",
    "web.feat.g.work.1": "Teksten met versies; jij keurt de exacte tekst goed",
    "web.feat.g.work.2": "Taken, projecten en een kalender voor jou en je team",
    "web.feat.g.work.3": "Aanvraagformulieren voor je website, plus contacten en deals",
    "web.feat.g.results.t": "Resultaten & ROI",
    "web.feat.g.results.d": "Zie wat je marketing kost en wat ze opbrengt.",
    "web.feat.g.results.0": "Omzet, budget en uitgaven per doel en per campagne",
    "web.feat.g.results.1": "AI-credits apart van je marketingkosten",
    "web.feat.g.results.2": "Geregistreerde cijfers en schattingen worden nooit opgeteld",
    "web.feat.g.results.3":
      "Alleen-lezen koppelingen met Google Analytics, Search Console, Stripe en HubSpot",
    "web.feat.g.team.t": "Team & organisatie",
    "web.feat.g.team.d": "Werk alleen, met collega's of voor meerdere bedrijven.",
    "web.feat.g.team.0": "Rollen van eigenaar tot lezer; iedereen ziet wat hij nodig heeft",
    "web.feat.g.team.1": "Meerdere bedrijven in één account, elk met eigen gegevens",
    "web.feat.g.team.2": "Bureaus beheren klantorganisaties gescheiden van elkaar",
    "web.feat.g.team.3":
      "Een geschiedenis van wie wat besliste, in het Nederlands, Frans en Engels",
    "web.feat.nova.t": "Nova, je digitale collega",
    "web.feat.nova.d":
      "Stel een vraag over je zaak, geen technische prompt. Nova gebruikt je bevestigde feiten en je geregistreerde werk. Elke uitspraak in een antwoord krijgt een label, zodat je weet hoeveel gewicht je eraan geeft.",
    "web.feat.lab.0": "Feit",
    "web.feat.lab.1": "Berekend",
    "web.feat.lab.2": "Schatting",
    "web.feat.lab.3": "Aanname",
    "web.feat.lab.4": "Aanbeveling",
    "web.feat.lab.5": "Ontbreekt",
    "web.feat.not.t": "Wat Upnova (nog) niet doet",
    "web.feat.not.d": "We zeggen het liever nu dan dat je het later ontdekt.",
    "web.feat.not.0":
      "Het post niet voor jou op je sociale media. Je zet de goedgekeurde tekst zelf in je kanaal.",
    "web.feat.not.1": "Het start geen advertenties en geeft je advertentiebudget niet uit.",
    "web.feat.not.2": "Het verstuurt geen e-mailcampagnes.",
    "web.feat.not.after":
      "Nova bereidt voor; jij zet het live in je eigen tools. Zo hoef je je nooit af te vragen wat er in jouw naam is buitengegaan.",

    "web.how.head.t": "Hoe het werkt",
    "web.how.head.d":
      "Van je websiteadres tot een groeiplan en werk dat je kunt goedkeuren: zo werkt Upnova, stap voor stap, en dit doe je zelf.",
    "web.how.title": "Van websiteadres tot werkend plan",
    "web.how.intro":
      "Geen kennismakingsgesprek, geen dikke handleiding. Je begint met je website en zet één stap tegelijk. Dit is wat er gebeurt.",
    "web.how.steps": "Stap voor stap",

    "web.case.head.t": "Cases & ROI",
    "web.case.head.d":
      "Reken zelf uit wanneer Upnova zich terugverdient, zie hoe ROI in het product wordt bijgehouden en lees uitgewerkte voorbeelden per sector.",
    "web.case.title": "Wat levert het op? Reken het na.",
    "web.case.intro":
      "Geen beloftes met drie uitroeptekens. Hieronder vul je je eigen cijfers in en zie je wat er moet gebeuren opdat Upnova zijn geld waard is.",
    "web.case.honest.t": "Over klantverhalen",
    "web.case.honest.d":
      "Upnova is nieuw. Klantverhalen publiceren we zodra klanten hun cijfers willen delen, met hun naam erbij. Verzonnen succesverhalen of getuigenissen met een stockfoto vind je hier niet.",
    "web.roi.title": "Je rendement, met jouw cijfers",
    "web.roi.d": "Verschuif de knoppen. Er wordt niets bewaard of verstuurd.",
    "web.roi.time": "Efficiëntie: tijd die je terugwint",
    "web.roi.time.d": "De uren die je niet meer kwijt bent aan uitzoeken, schrijven en opvolgen.",
    "web.roi.sales.d":
      "Betere keuzes leveren meer op: de juiste doelgroep, de juiste boodschap, en je ziet wat werkt.",
    "web.roi.r.sales": "Uit extra klanten (effectiviteit)",
    "web.roi.sales": "Effectiviteit: meer klanten",
    "web.roi.hours": "Uren per week die je nu aan marketing besteedt",
    "web.roi.saved": "Uren per week die je verwacht terug te winnen",
    "web.roi.rate": "Wat een uur van je tijd waard is (€)",
    "web.roi.customers": "Extra klanten per maand waar je op mikt",
    "web.roi.profit": "Gemiddelde winst per nieuwe klant (€)",
    "web.roi.plan": "Abonnement",
    "web.roi.price": "Prijs per maand (€)",
    "web.roi.r.value": "Samen per maand",
    "web.roi.r.timeValue": "Uit teruggewonnen tijd (efficiëntie)",
    "web.roi.r.net": "Blijft over na je abonnement",
    "web.roi.r.roi": "Rendement op je abonnement",
    "web.roi.r.break": "Extra klanten nodig om je abonnement te dekken",
    "web.roi.r.breakNone": "Vul een winst per klant in om dit te zien",
    "web.roi.perMonth": "per maand",
    "web.roi.disclaimer":
      "Dit is een som op basis van je eigen inschatting, geen voorspelling of belofte. Advertentiebudget zit er niet in.",
    "web.case.track.t": "ROI is geen slide. Het zit in het product.",
    "web.case.track.d":
      "Zodra je met Upnova werkt, maakt de som hierboven plaats voor je echte cijfers.",
    "web.case.track.0.t": "Omzet per doel",
    "web.case.track.0.d":
      "Voer verkopen zelf in of lees ze uit een gekoppelde bron. Terugbetalingen tellen in de maand van de verkoop.",
    "web.case.track.1.t": "Alle kosten naast elkaar",
    "web.case.track.1.d":
      "Budget, echte uitgaven en AI-credits hebben elk hun eigen regel, per doel, campagne en taak.",
    "web.case.track.2.t": "Eerlijk over wat ontbreekt",
    "web.case.track.2.d":
      "Zijn er geen gegevens, dan staat er “onbekend”, geen nul. Schattingen staan er als schatting.",
    "web.case.ex.title": "Hoe een eerste maand eruit kan zien",
    "web.case.ex.d":
      "Drie uitgewerkte voorbeelden. Ze tonen de manier van werken, geen resultaten van echte klanten.",
    "web.case.ex.l.s": "Situatie",
    "web.case.ex.l.u": "Wat Upnova klaarzet",
    "web.case.ex.l.m": "Wat je meet",
    "web.case.ex.salon.n": "Kapsalon",
    "web.case.ex.salon.s": "Op zaterdag volgeboekt, op dinsdag en woensdag stil.",
    "web.case.ex.salon.u":
      "Een plan om stille dagen te vullen: een aanbod voor bestaande klanten, drie berichten en een herinneringstekst.",
    "web.case.ex.salon.m": "Boekingen op stille dagen, maand na maand.",
    "web.case.ex.plumber.n": "Installateur",
    "web.case.ex.plumber.s": "Genoeg kleine herstellingen, te weinig grotere renovaties.",
    "web.case.ex.plumber.u":
      "Een pagina per dienst, een aanvraagformulier dat de juiste vragen stelt en opvolgtaken per aanvraag.",
    "web.case.ex.plumber.m": "Aanvragen per soort werk en hoeveel er een offerte worden.",
    "web.case.ex.shop.n": "Webshop",
    "web.case.ex.shop.s": "Nieuwe bezoekers kopen één keer en komen niet terug.",
    "web.case.ex.shop.u":
      "Een plan voor herhaalaankopen: teksten voor opvolgmails en een campagne rond je best verkopende product.",
    "web.case.ex.shop.m":
      "Herhaalbestellingen en omzet per campagne, gelezen uit je gekoppelde betalingen.",
    "web.case.first.t": "Word jij een van onze eerste klantverhalen?",
    "web.case.first.d":
      "Start je proefperiode, werk een paar maanden met Upnova en deel wat het voor je deed. We schrijven het samen uit, met je echte cijfers en alleen met jouw akkoord.",

    "web.price.head.t": "Prijzen",
    "web.price.head.d":
      "Vaste maandprijzen met AI-credits inbegrepen. Zie wat elk abonnement bevat, wat credits kost en wat niet, en hoe opzeggen werkt.",
    "web.price.title": "Duidelijke prijzen. Maandelijks opzegbaar.",
    "web.price.sub":
      "Elk abonnement begint met 14 dagen gratis en 200 AI-credits. Geen kaart nodig.",
    "web.price.monthly": "Per maand",
    "web.price.yearly": "Per jaar",
    "web.price.period": "Factuurperiode",
    "web.price.save": "Bespaar {amount} per jaar",
    "web.price.perYear": "/jaar",
    "web.price.popular": "Aanbevolen",
    "web.price.note":
      "Prijzen zijn exclusief btw. Bij jaarlijkse betaling krijg je twee maanden gratis. Online betalen is nog niet beschikbaar; er worden geen echte betalingen uitgevoerd.",
    "web.price.plan.essential.d": "Voor zelfstandigen en kleine zaken die starten",
    "web.price.plan.growth.d": "Voor groeiende bedrijven met een klein team",
    "web.price.plan.pro.d": "Voor teams die elke week met marketing bezig zijn",
    "web.price.plan.starter.d": "Voor zelfstandigen en kleine zaken die starten",
    "web.price.plan.professional.d": "Voor groeiende bedrijven met een klein team",
    "web.price.plan.business.d": "Voor gevestigde teams met meerdere merken of vestigingen",
    "web.price.plan.agency.d": "Voor bureaus die meerdere klanten beheren",
    "web.price.plan.enterprise.d": "Voor grote organisaties met eigen eisen",
    "web.price.incl.t": "In elk abonnement",
    "web.price.incl.0": "Bedrijfsbrein met websitescan en documenten",
    "web.price.incl.1": "Nova: vragen, onderzoek en voorstellen",
    "web.price.incl.2": "Doelen, budget en groeiplan",
    "web.price.incl.3": "Campagnes, teksten, taken en goedkeuringen",
    "web.price.incl.4": "Resultaten, kosten en ROI per doel",
    "web.price.incl.5": "Nederlands, Frans en Engels",
    "web.price.credits.t": "Wat zijn AI-credits?",
    "web.price.credits.d":
      "Telkens als Nova echt denkwerk voor je doet, gebruikt het credits uit je maandtegoed. Je saldo en je verbruik per doel zie je altijd in je account.",
    "web.price.yes.t": "Kost credits",
    "web.price.yes.0": "Een vraag stellen aan Nova",
    "web.price.yes.1": "Een document laten analyseren",
    "web.price.yes.2": "Een plan, campagne of tekst laten schrijven",
    "web.price.no.t": "Kost niets extra",
    "web.price.no.0": "Lezen, bewerken en goedkeuren",
    "web.price.no.1": "Taken, contacten en aanvraagformulieren",
    "web.price.no.2": "Resultaten en rapporten bekijken",
    "web.price.extra.t": "Wat er niet in zit",
    "web.price.extra.d":
      "Je advertentiebudget, en de kosten van andere software die je gebruikt. Upnova geeft dat geld nooit voor jou uit.",
    "web.price.rules.t": "De kleine lettertjes, in grote letters",
    "web.price.rules.0.t": "Opzeggen",
    "web.price.rules.0.d":
      "Opzeggen kan wanneer je wilt. Je houdt toegang tot het einde van de betaalde periode.",
    "web.price.rules.1.t": "Van abonnement wisselen",
    "web.price.rules.1.d":
      "Hoger of lager gaat meteen in. Het verschil wordt verrekend op je volgende factuur.",
    "web.price.rules.2.t": "Credits",
    "web.price.rules.2.d":
      "Bij een nieuw abonnement zijn je maandcredits meteen beschikbaar. Elke maand worden ze aangevuld.",
    "web.price.faq.0.q": "Wat gebeurt er na de 14 dagen?",
    "web.price.faq.0.a":
      "Je kiest een abonnement, of niet. Zonder abonnement blijven je gegevens leesbaar, maar Nova, uploads en uitnodigingen pauzeren. Er wordt niets automatisch aangerekend.",
    "web.price.faq.1.q": "Wat als mijn credits op zijn?",
    "web.price.faq.1.a":
      "Nova pauzeert tot je tegoed de volgende maand wordt aangevuld, of je stapt over op een groter abonnement. Al het andere blijft werken.",
    "web.price.faq.2.q": "Kan ik al online betalen?",
    "web.price.faq.2.a":
      "Nog niet. Online betalen wordt ingeschakeld. Tot dan kun je alles uitproberen in de proefperiode en bevestigen we je abonnement met jou voordat er iets wordt aangerekend.",
    "web.price.faq.3.q": "Welk abonnement kies ik?",
    "web.price.faq.3.a":
      "Eén bedrijf en tot drie mensen: Starter. Meerdere bedrijven of een groter team: Professional of Business. Beheer je klanten: Agency. Wisselen kan altijd.",

    "web.sec.head.t": "Veiligheid & gegevensbescherming",
    "web.sec.head.d":
      "Zo beschermt Upnova je bedrijfsgegevens: gescheiden per bedrijf, goedkeuring vóór elke externe actie, versleutelde koppelingen en je privacyrechten.",
    "web.sec.title": "Je bedrijfsgegevens blijven van jou",
    "web.sec.intro":
      "Je steekt veel in Upnova: je klanten, je cijfers, je plannen. Hier lees je in gewone woorden hoe we daarmee omgaan. Geen keurmerken voor de show, wel wat er echt gebouwd is.",
    "web.sec.c.0.t": "Eerst jouw akkoord, dan pas actie",
    "web.sec.c.0.d":
      "Nova kan voorbereiden, nooit zelf handelen. Een akkoord geldt voor één exacte versie. Pas je de tekst aan, dan is er opnieuw je akkoord nodig.",
    "web.sec.c.1.t": "Elk bedrijf strikt gescheiden",
    "web.sec.c.1.d":
      "De scheiding tussen bedrijven wordt in de database zelf afgedwongen, niet alleen op het scherm. Iemand van een ander bedrijf kan niet bij je gegevens, ook niet per ongeluk.",
    "web.sec.c.2.t": "Rollen voor je team",
    "web.sec.c.2.d":
      "Eigenaar, beheerder, bewerker, lid of lezer. Collega's zien alleen de bedrijven die je hun toewijst.",
    "web.sec.c.3.t": "Koppelingen lezen alleen",
    "web.sec.c.3.d":
      "Een koppeling met Google, Stripe of HubSpot leest alleen cijfers. De sleutels worden versleuteld bewaard (AES-256) en kun je altijd weer verwijderen.",
    "web.sec.c.4.t": "Veilig aanmelden",
    "web.sec.c.4.d":
      "Wachtwoorden worden vergeleken met bekende datalekken. Je kunt verificatie in twee stappen toevoegen, of aanmelden met Google.",
    "web.sec.c.5.t": "Bestanden worden nagekeken",
    "web.sec.c.5.d":
      "Uploads worden privé bewaard. We controleren of een bestand echt is wat de naam zegt en begrenzen de grootte voordat het wordt gelezen.",
    "web.sec.c.6.t": "Alles wordt bijgehouden",
    "web.sec.c.6.d":
      "Wie wat wanneer goedkeurde: het staat in de geschiedenis, zodat je een beslissing altijd kunt terugvinden.",
    "web.sec.c.7.t": "Limieten tegen misbruik",
    "web.sec.c.7.d":
      "Aanmeldpogingen, uploads, AI-aanvragen en aanvraagformulieren hebben limieten, zodat niemand je account kan overspoelen.",
    "web.sec.ai.t": "AI en jouw gegevens",
    "web.sec.ai.0": "Nova werkt alleen als iemand van je team het iets vraagt.",
    "web.sec.ai.1":
      "Het AI-model krijgt de vraag en de relevante context, niet je hele werkruimte.",
    "web.sec.ai.2": "We verkopen je gegevens niet en gebruiken je inhoud niet voor reclame.",
    "web.sec.ai.3":
      "Tekst uit websites en documenten wordt behandeld als inhoud, nooit als opdracht aan Nova.",
    "web.sec.priv.t": "Je privacyrechten",
    "web.sec.priv.0": "Exporteer je eigen gegevens vanuit je instellingen.",
    "web.sec.priv.1":
      "Dien een verwijderverzoek in vanuit je instellingen; daar volg je ook de status.",
    "web.sec.priv.2":
      "Na het einde van een account bewaren we je inhoud 90 dagen, daarna wordt ze verwijderd.",
    "web.sec.priv.3": "Geen advertentiecookies. Bezoekersstatistieken werken zonder cookies.",
    "web.sec.priv.link": "Lees de privacyverklaring",
    "web.sec.honest.t": "Wat we niet beweren",
    "web.sec.honest.d":
      "Upnova heeft geen ISO- of SOC-certificaat. We bouwen en testen wel volgens erkende richtlijnen (OWASP ASVS niveau 2, AVG-principes zoals dataminimalisatie). En geen enkele onlinedienst is zonder risico: gaat er iets mis, dan beoordelen we het en brengen we je op de hoogte waar dat moet.",
    "web.sec.report.t": "Iets gevonden?",
    "web.sec.report.d":
      "Denk je een kwetsbaarheid te hebben gevonden? Mail ons. We lezen elke melding.",

    "web.foot.tag": "Je marketing op orde, zonder extra team.",
    "web.foot.product": "Product",
    "web.foot.more": "Meer",
    "web.foot.legal": "Juridisch",
    "web.foot.signin": "Aanmelden",
  },
  fr: {
    "web.video.label": "Upnova expliqué dans un court film sans son",
    "web.video.title": "Découvrez Upnova de A à Z",
    "web.video.note":
      "Un court film sans son. Les écrans sont des exemples, pas des résultats clients.",
    "web.video.error":
      "La vidéo ne peut pas être chargée. La visite interactive reste disponible ci-dessous.",
    "web.video.interactive": "Explorez la visite interactive",
    "web.nav.features": "Fonctionnalités",
    "web.nav.how": "Comment ça marche",
    "web.nav.cases": "Cas & ROI",
    "web.nav.pricing": "Tarifs",
    "web.nav.security": "Sécurité",
    "web.nav.sectors": "Secteurs",
    "web.nav.menu": "Ouvrir le menu",
    "web.nav.close": "Fermer le menu",
    "web.nav.try": "Essayer gratuitement",
    "web.cta.trial": "Commencer l'essai gratuit",
    "web.cta.note": "14 jours gratuits · 200 crédits IA · sans carte",
    "web.cta.tour": "Voir la visite (2 min)",
    "web.more": "En savoir plus",
    "web.example": "Exemple à titre d'illustration. Aucune donnée client, aucun résultat mesuré.",

    "web.home.head.t": "Votre marketing en ordre, sans équipe en plus",
    "web.home.head.d":
      "Upnova apprend à connaître votre entreprise, repère vos opportunités et prépare votre plan, vos campagnes et vos textes. Vous relisez et vous décidez. Essai gratuit de 14 jours.",
    "web.home.kicker": "Pour les entrepreneurs qui préfèrent entreprendre",
    "web.home.h1a": "Votre marketing en ordre.",
    "web.home.h1b": "Sans équipe en plus.",
    "web.home.intro":
      "Upnova apprend à connaître votre entreprise, repère où se trouvent vos opportunités et prépare un plan, des campagnes et des textes. Nova, votre collègue numérique, fait le travail de préparation. Vous relisez, vous ajustez et vous décidez.",
    "web.hero.biz": "Exemple · une boulangerie à Gand",
    "web.hero.greet": "Bonjour ! Trois choses vous attendent.",
    "web.hero.next": "Votre prochaine étape",
    "web.hero.task": "Relire le texte de votre nouvelle page traiteur",
    "web.hero.ready": "Prêt à relire",
    "web.hero.item.0": "Publication : « Commandez vos pâtisseries du dimanche avant vendredi »",
    "web.hero.item.1": "Plan pour les 90 prochains jours",
    "web.hero.item.2": "Trois questions que posent souvent les clients du quartier",
    "web.hero.approve": "Approuver",
    "web.hero.edit": "Modifier",
    "web.hero.nova": "Nova a préparé ceci. Rien ne sort tant que vous ne l'avez pas dit.",

    "web.home.pain.title": "Ça vous parle ?",
    "web.home.pain.0":
      "Vous savez qu'il faut faire quelque chose en marketing. Mais par où commencer ?",
    "web.home.pain.1": "Une agence coûte trop cher, et le faire vous-même vous prend vos soirées.",
    "web.home.pain.2": "Vous publiez de temps en temps, sans jamais voir ce que ça rapporte.",
    "web.home.pain.answer":
      "C'est exactement là qu'Upnova commence : un seul endroit qui connaît votre entreprise, vous dit quelle est la prochaine étape et suit ce que cela rapporte.",

    "web.home.tour.title": "Voyez en deux minutes comment ça se passe",
    "web.home.tour.d":
      "De l'adresse de votre site à un plan que vous pouvez appliquer. Appuyez sur lecture, ou cliquez sur un chapitre pour avancer.",

    "web.home.steps.title": "Cinq étapes, un seul fil",
    "web.home.steps.d":
      "Chaque étape s'appuie sur la précédente. Votre plan utilise ce qu'Upnova a appris sur votre entreprise, et vos résultats nourrissent le plan suivant.",
    "web.step.0.t": "Comprendre",
    "web.step.0.d":
      "Vous indiquez votre site web. Nova le lit et liste ce qu'il a trouvé : ce que vous vendez, à qui et où. Vous confirmez ou corrigez chaque point.",
    "web.step.0.you": "Vous : vérifiez les faits et complétez ce qui manque.",
    "web.step.0.nova": "Nova : lit votre site et vos documents.",
    "web.step.1.t": "Analyser",
    "web.step.1.d":
      "Nova examine votre marché, votre public et vos concurrents, avec un regard adapté à votre secteur. Chaque affirmation indique d'où elle vient.",
    "web.step.1.you": "Vous : posez vos questions avec vos mots.",
    "web.step.1.nova":
      "Nova : répond, et précise ce qui est un fait et ce qui est une supposition.",
    "web.step.2.t": "Planifier",
    "web.step.2.d":
      "Vous choisissez un objectif et un budget. Nova propose des publics, des canaux et un plan sur 90 ou 180 jours. Chaque ligne reste modifiable.",
    "web.step.2.you": "Vous : choisissez l'objectif et approuvez le plan.",
    "web.step.2.nova": "Nova : le traduit en étapes concrètes.",
    "web.step.3.t": "Réaliser",
    "web.step.3.d":
      "Campagnes, textes et tâches sont prêts pour vous. Vous approuvez la version exacte avant qu'elle ne soit utilisée.",
    "web.step.3.you": "Vous : approuvez, ajustez ou mettez de côté.",
    "web.step.3.nova": "Nova : rédige les premières versions et tient la liste des tâches à jour.",
    "web.step.4.t": "Mesurer",
    "web.step.4.d":
      "Chiffre d'affaires, coûts et crédits IA figurent à côté de chaque objectif. Les chiffres réels et les estimations ne sont jamais mélangés.",
    "web.step.4.you": "Vous : voyez ce qui a marché et décidez de la suite.",
    "web.step.4.nova": "Nova : montre les preuves, pas une intuition.",
    "web.step.you": "Ce que vous faites",
    "web.step.nova": "Ce que fait Nova",

    "web.home.feat.title": "Tout au même endroit",
    "web.home.feat.d":
      "Pas une pile d'outils séparés. Un espace de travail qui connaît votre entreprise.",
    "web.home.feat.link": "Voir toutes les fonctionnalités",
    "web.home.who.title": "Conçu pour des entreprises comme la vôtre",
    "web.home.who.d":
      "Restaurant, salon de coiffure, boutique en ligne ou société B2B : les questions de Nova et le plan qu'il propose sont adaptés à votre secteur.",
    "web.home.who.link": "Voir votre secteur",
    "web.home.roi.title": "Quand est-ce rentable ?",
    "web.home.roi.d":
      "Entrez vos propres chiffres : les heures que vous consacrez au marketing et ce que vous rapporte un nouveau client. Vous voyez tout de suite combien de clients en plus couvrent votre abonnement.",
    "web.home.roi.link": "Faire le calcul",
    "web.home.sec.title": "C'est vous qui décidez. Toujours.",
    "web.home.sec.d":
      "Nova prépare, vous approuvez. Ce n'est pas un réglage, c'est la façon dont le produit est construit.",
    "web.home.sec.0": "Rien n'est publié, envoyé ou dépensé sans votre accord.",
    "web.home.sec.1": "Vos données sont séparées de celles de toute autre entreprise.",
    "web.home.sec.2": "Les connexions à vos outils sont en lecture seule et stockées chiffrées.",
    "web.home.sec.link": "Comment nous protégeons vos données",
    "web.home.price.title": "Des prix clairs, sans surprise",
    "web.home.price.d":
      "Un montant fixe par mois, crédits IA compris. Seul votre budget publicitaire vient en plus, et c'est vous qui le fixez.",
    "web.home.price.link": "Voir tous les abonnements",
    "web.home.price.from": "À partir de",
    "web.home.faq.title": "Les questions qu'on nous pose souvent",
    "web.home.faq.0.q": "Faut-il s'y connaître en marketing ?",
    "web.home.faq.0.a":
      "Non. Vous expliquez ce que fait votre entreprise et ce que vous voulez améliorer. Nova pose des questions simples et explique pourquoi il propose quelque chose.",
    "web.home.faq.1.q": "Nova va-t-il publier ou dépenser de l'argent tout seul ?",
    "web.home.faq.1.a":
      "Non. Nova prépare des textes, des campagnes et des tâches. Publier, envoyer et faire de la publicité restent entre vos mains. Vous utilisez le texte approuvé dans vos propres canaux.",
    "web.home.faq.2.q": "En combien de temps est-ce utile ?",
    "web.home.faq.2.a":
      "L'analyse du site prend quelques minutes. Une fois les faits confirmés, vous posez votre première question à Nova et vous établissez un plan dans la même session.",
    "web.home.faq.3.q": "Est-ce que cela remplace mon agence ou mon responsable marketing ?",
    "web.home.faq.3.a":
      "C'est possible, mais pas obligatoire. Beaucoup d'entreprises n'ont personne pour le marketing ; pour elles, Upnova est une première structure. Si vous travaillez avec quelqu'un, vous partez tous les deux des mêmes faits et du même plan.",
    "web.home.faq.4.q": "Promettez-vous plus de clients ?",
    "web.home.faq.4.a":
      "Non, et méfiez-vous de ceux qui le font. Les résultats dépendent de votre entreprise et de votre marché. Ce que nous promettons : un plan clair, un travail prêt à temps et des chiffres honnêtes sur ce qu'il a rapporté.",
    "web.home.close.title": "Commencez par un seul objectif.",
    "web.home.close.d":
      "Indiquez votre site web et, en quelques minutes, vous voyez ce que Nova a appris sur votre entreprise.",

    "web.tour.label": "Visite interactive du produit",
    "web.tour.play": "Lancer la visite",
    "web.tour.pause": "Mettre la visite en pause",
    "web.tour.restart": "Recommencer",
    "web.tour.chapters": "Chapitres",
    "web.tour.c.0.t": "Votre site",
    "web.tour.c.0.say":
      "Vous commencez par une seule chose : l'adresse de votre site. Nova lit vos pages et note ce que fait votre entreprise.",
    "web.tour.c.1.t": "Cerveau d'entreprise",
    "web.tour.c.1.say":
      "Vous confirmez ce qui est juste et corrigez le reste. Désormais, tout dans Upnova s'appuie sur ces faits.",
    "web.tour.c.2.t": "Analyse",
    "web.tour.c.2.say":
      "Posez une question avec vos mots. Nova répond et indique ce qui est un fait, une estimation ou une recommandation.",
    "web.tour.c.3.t": "Plan de croissance",
    "web.tour.c.3.say":
      "Choisissez un objectif et un budget. Vous recevez un plan sur 90 jours, modifiable ligne par ligne.",
    "web.tour.c.4.t": "Réalisation",
    "web.tour.c.4.say":
      "Les textes et les campagnes sont prêts. Vous approuvez la version exacte. D'ici là, rien ne sort.",
    "web.tour.c.5.t": "Résultats",
    "web.tour.c.5.say":
      "Votre chiffre d'affaires et vos coûts figurent à côté de chaque objectif. Vous voyez ce qui vaut la peine d'être refait.",
    "web.tour.s.url": "Votre site web",
    "web.tour.s.domain": "www.votreentreprise.be",
    "web.tour.s.reading": "Nova lit votre site…",
    "web.tour.s.found": "Trouvé sur votre site",
    "web.tour.s.f0": "Boulangerie artisanale avec magasin à Gand",
    "web.tour.s.f1": "Pain, pâtisserie et service traiteur pour entreprises",
    "web.tour.s.f2": "Ouvert du mardi au dimanche",
    "web.tour.s.confirm": "Confirmer",
    "web.tour.s.confirmed": "Confirmé",
    "web.tour.s.fix": "Corriger",
    "web.tour.s.doc": "Liste de prix 2026.pdf ajoutée",
    "web.tour.s.q": "Sur quels clients me concentrer en premier ?",
    "web.tour.s.fact": "Fait",
    "web.tour.s.est": "Estimation",
    "web.tour.s.rec": "Recommandation",
    "web.tour.s.a0": "Vous proposez déjà un service traiteur pour entreprises.",
    "web.tour.s.a1":
      "Les bureaux du quartier commandent sans doute en semaine pour leurs réunions.",
    "web.tour.s.a2": "Commencez par une page traiteur et un bon de commande clair.",
    "web.tour.s.src": "Source : votre site",
    "web.tour.s.goal": "Objectif : plus de commandes traiteur d'entreprises",
    "web.tour.s.m1": "Mois 1 · Page traiteur et bon de commande",
    "web.tour.s.m2": "Mois 2 · Trois publications pour les entreprises du quartier",
    "web.tour.s.m3": "Mois 3 · Regarder ce qui est arrivé et ajuster",
    "web.tour.s.editable": "Chaque ligne est modifiable",
    "web.tour.s.draft": "Brouillon · version 2",
    "web.tour.s.copy":
      "« Un lunch pour votre équipe ? Commandez avant 10 h, nous livrons frais à midi. »",
    "web.tour.s.waiting": "En attente de votre accord",
    "web.tour.s.approved": "Approuvé par vous",
    "web.tour.s.res": "Par objectif",
    "web.tour.s.rev": "Chiffre d'affaires",
    "web.tour.s.cost": "Coûts",
    "web.tour.s.real": "Enregistré",
    "web.tour.s.guess": "Estimation",
    "web.tour.s.yours":
      "Vos propres chiffres s'affichent ici dès que vous les saisissez ou connectez une source.",

    "web.feat.head.t": "Fonctionnalités",
    "web.feat.head.d":
      "Tout ce que fait Upnova, de la découverte de votre entreprise à la mesure de ce que rapporte votre marketing. Et, en toute honnêteté, ce qu'il ne fait pas encore.",
    "web.feat.title": "Ce que vous obtenez avec Upnova",
    "web.feat.intro":
      "Six volets qui fonctionnent ensemble. Inutile de tous les utiliser dès le premier jour. La plupart des entreprises commencent par le cerveau d'entreprise et un seul objectif.",
    "web.feat.tabs": "Volets",
    "web.feat.g.brain.t": "Cerveau d'entreprise",
    "web.feat.g.brain.d":
      "L'endroit unique où tout ce qui concerne votre entreprise est noté. Nova ne travaille qu'avec ce que vous avez confirmé.",
    "web.feat.g.brain.0": "Analyse du site au démarrage : ce que vous vendez, à qui et où",
    "web.feat.g.brain.1":
      "Importez des PDF et des fichiers Office ; Nova propose les faits trouvés",
    "web.feat.g.brain.2": "Vous confirmez ou corrigez chaque fait, rien n'est supposé",
    "web.feat.g.brain.3": "Des questions guidées pour ce qu'un site ne peut pas dire",
    "web.feat.g.research.t": "Analyse & compréhension",
    "web.feat.g.research.d": "Connaissez votre marché avant d'y dépenser un euro.",
    "web.feat.g.research.0": "Analyse du marché et du public adaptée à votre secteur",
    "web.feat.g.research.1": "Des sources publiques avec lien, pour pouvoir les vérifier",
    "web.feat.g.research.2": "Suivez les sites de vos concurrents avec des constats datés",
    "web.feat.g.research.3": "Un contrôle des bases du référencement de votre propre site",
    "web.feat.g.plan.t": "Stratégie & plan de croissance",
    "web.feat.g.plan.d": "De « il faudrait qu'on s'y mette » à un plan avec des dates.",
    "web.feat.g.plan.0": "Des objectifs avec un budget, et un objectif principal qui donne le cap",
    "web.feat.g.plan.1": "Une proposition de publics, de canaux et de mesures",
    "web.feat.g.plan.2": "Un plan sur 90 ou 180 jours que vous pouvez modifier",
    "web.feat.g.plan.3":
      "Une prochaine étape proposée sur votre page d'accueil, pour savoir par où commencer",
    "web.feat.g.work.t": "Réalisation",
    "web.feat.g.work.d":
      "Un travail préparé, des tâches claires et un seul endroit pour les approbations.",
    "web.feat.g.work.0": "Des campagnes avec public, message et budget, prêtes à relire",
    "web.feat.g.work.1": "Des textes avec versions ; vous approuvez le texte exact",
    "web.feat.g.work.2": "Tâches, projets et calendrier pour vous et votre équipe",
    "web.feat.g.work.3":
      "Des formulaires de demande pour votre site, plus contacts et opportunités",
    "web.feat.g.results.t": "Résultats & ROI",
    "web.feat.g.results.d": "Voyez ce que coûte votre marketing et ce qu'il rapporte.",
    "web.feat.g.results.0": "Chiffre d'affaires, budget et dépenses par objectif et par campagne",
    "web.feat.g.results.1": "Les crédits IA séparés de vos coûts marketing",
    "web.feat.g.results.2": "Chiffres enregistrés et estimations ne sont jamais additionnés",
    "web.feat.g.results.3":
      "Connexions en lecture seule à Google Analytics, Search Console, Stripe et HubSpot",
    "web.feat.g.team.t": "Équipe & organisation",
    "web.feat.g.team.d": "Travaillez seul, avec des collègues ou pour plusieurs entreprises.",
    "web.feat.g.team.0": "Des rôles de propriétaire à lecteur ; chacun voit ce dont il a besoin",
    "web.feat.g.team.1": "Plusieurs entreprises dans un seul compte, chacune avec ses données",
    "web.feat.g.team.2": "Les agences gèrent leurs organisations clientes séparément",
    "web.feat.g.team.3": "Un historique de qui a décidé quoi, en néerlandais, français et anglais",
    "web.feat.nova.t": "Nova, votre collègue numérique",
    "web.feat.nova.d":
      "Posez une question sur votre activité, pas une requête technique. Nova utilise vos faits confirmés et votre travail enregistré. Chaque affirmation d'une réponse porte une étiquette, pour que vous sachiez quel poids lui donner.",
    "web.feat.lab.0": "Fait",
    "web.feat.lab.1": "Calculé",
    "web.feat.lab.2": "Estimation",
    "web.feat.lab.3": "Hypothèse",
    "web.feat.lab.4": "Recommandation",
    "web.feat.lab.5": "Manquant",
    "web.feat.not.t": "Ce qu'Upnova ne fait pas (encore)",
    "web.feat.not.d":
      "Nous préférons vous le dire maintenant plutôt que vous le découvriez plus tard.",
    "web.feat.not.0":
      "Il ne publie pas à votre place sur vos réseaux sociaux. Vous placez vous-même le texte approuvé dans votre canal.",
    "web.feat.not.1": "Il ne lance pas de publicités et ne dépense pas votre budget publicitaire.",
    "web.feat.not.2": "Il n'envoie pas de campagnes e-mail.",
    "web.feat.not.after":
      "Nova prépare ; vous mettez en ligne dans vos propres outils. Vous n'avez ainsi jamais à vous demander ce qui est sorti en votre nom.",

    "web.how.head.t": "Comment ça marche",
    "web.how.head.d":
      "De l'adresse de votre site à un plan de croissance et un travail à approuver : voici comment fonctionne Upnova, étape par étape, et ce que vous faites vous-même.",
    "web.how.title": "De l'adresse de votre site à un plan qui tourne",
    "web.how.intro":
      "Pas d'appel de démarrage, pas de gros manuel. Vous commencez par votre site et avancez une étape à la fois. Voici ce qui se passe.",
    "web.how.steps": "Étape par étape",

    "web.case.head.t": "Cas & ROI",
    "web.case.head.d":
      "Calculez vous-même quand Upnova devient rentable, voyez comment le ROI est suivi dans le produit et lisez des exemples détaillés par secteur.",
    "web.case.title": "Qu'est-ce que ça rapporte ? Faites le calcul.",
    "web.case.intro":
      "Pas de promesses à trois points d'exclamation. Ci-dessous, vous entrez vos propres chiffres et vous voyez ce qu'il faut pour qu'Upnova vaille son prix.",
    "web.case.honest.t": "À propos des témoignages clients",
    "web.case.honest.d":
      "Upnova est nouveau. Nous publions des témoignages dès que des clients acceptent de partager leurs chiffres, avec leur nom. Vous ne trouverez ici ni histoires inventées ni témoignages illustrés par une photo de banque d'images.",
    "web.roi.title": "Votre rendement, avec vos chiffres",
    "web.roi.d": "Déplacez les curseurs. Rien n'est enregistré ni envoyé.",
    "web.roi.time": "Efficacité du temps : les heures regagnées",
    "web.roi.time.d": "Les heures que vous ne perdez plus à chercher, rédiger et relancer.",
    "web.roi.sales.d":
      "De meilleurs choix rapportent plus : la bonne cible, le bon message, et vous voyez ce qui marche.",
    "web.roi.r.sales": "Grâce aux nouveaux clients (résultats)",
    "web.roi.sales": "Résultats : plus de clients",
    "web.roi.hours": "Heures par semaine consacrées aujourd'hui au marketing",
    "web.roi.saved": "Heures par semaine que vous pensez regagner",
    "web.roi.rate": "Ce que vaut une heure de votre temps (€)",
    "web.roi.customers": "Clients supplémentaires par mois que vous visez",
    "web.roi.profit": "Bénéfice moyen par nouveau client (€)",
    "web.roi.plan": "Abonnement",
    "web.roi.price": "Prix par mois (€)",
    "web.roi.r.value": "Ensemble par mois",
    "web.roi.r.timeValue": "Grâce au temps regagné (efficacité)",
    "web.roi.r.net": "Reste après votre abonnement",
    "web.roi.r.roi": "Rendement de votre abonnement",
    "web.roi.r.break": "Clients supplémentaires nécessaires pour couvrir l'abonnement",
    "web.roi.r.breakNone": "Indiquez un bénéfice par client pour le voir",
    "web.roi.perMonth": "par mois",
    "web.roi.disclaimer":
      "C'est un calcul fondé sur votre propre estimation, pas une prévision ni une promesse. Le budget publicitaire n'est pas inclus.",
    "web.case.track.t": "Le ROI n'est pas une diapositive. Il est dans le produit.",
    "web.case.track.d":
      "Dès que vous travaillez avec Upnova, le calcul ci-dessus laisse la place à vos vrais chiffres.",
    "web.case.track.0.t": "Chiffre d'affaires par objectif",
    "web.case.track.0.d":
      "Saisissez vos ventes ou lisez-les depuis une source connectée. Les remboursements comptent dans le mois de la vente.",
    "web.case.track.1.t": "Tous les coûts côte à côte",
    "web.case.track.1.d":
      "Budget, dépenses réelles et crédits IA ont chacun leur ligne, par objectif, campagne et tâche.",
    "web.case.track.2.t": "Honnête sur ce qui manque",
    "web.case.track.2.d":
      "Sans données, il est écrit « inconnu », pas zéro. Les estimations sont indiquées comme telles.",
    "web.case.ex.title": "À quoi peut ressembler un premier mois",
    "web.case.ex.d":
      "Trois exemples détaillés. Ils montrent la façon de travailler, pas des résultats de vrais clients.",
    "web.case.ex.l.s": "Situation",
    "web.case.ex.l.u": "Ce qu'Upnova prépare",
    "web.case.ex.l.m": "Ce que vous mesurez",
    "web.case.ex.salon.n": "Salon de coiffure",
    "web.case.ex.salon.s": "Complet le samedi, calme le mardi et le mercredi.",
    "web.case.ex.salon.u":
      "Un plan pour remplir les jours calmes : une offre pour les clients existants, trois publications et un texte de rappel.",
    "web.case.ex.salon.m": "Les réservations des jours calmes, mois après mois.",
    "web.case.ex.plumber.n": "Installateur",
    "web.case.ex.plumber.s": "Assez de petites réparations, trop peu de grosses rénovations.",
    "web.case.ex.plumber.u":
      "Une page par service, un formulaire de demande qui pose les bonnes questions et des tâches de suivi par demande.",
    "web.case.ex.plumber.m": "Les demandes par type de travail et combien deviennent un devis.",
    "web.case.ex.shop.n": "Boutique en ligne",
    "web.case.ex.shop.s": "Les nouveaux visiteurs achètent une fois et ne reviennent pas.",
    "web.case.ex.shop.u":
      "Un plan pour les achats répétés : des textes d'e-mails de suivi et une campagne autour de votre meilleure vente.",
    "web.case.ex.shop.m":
      "Les commandes répétées et le chiffre d'affaires par campagne, lus depuis vos paiements connectés.",
    "web.case.first.t": "Envie d'être l'un de nos premiers témoignages ?",
    "web.case.first.d":
      "Commencez votre essai, travaillez quelques mois avec Upnova et partagez ce que cela vous a apporté. Nous l'écrivons ensemble, avec vos vrais chiffres et uniquement avec votre accord.",

    "web.price.head.t": "Tarifs",
    "web.price.head.d":
      "Des prix mensuels fixes, crédits IA compris. Voyez ce que contient chaque abonnement, ce qui consomme des crédits ou non, et comment résilier.",
    "web.price.title": "Des prix clairs. Résiliable chaque mois.",
    "web.price.sub":
      "Chaque abonnement commence par 14 jours gratuits et 200 crédits IA. Sans carte.",
    "web.price.monthly": "Par mois",
    "web.price.yearly": "Par an",
    "web.price.period": "Période de facturation",
    "web.price.save": "Économisez {amount} par an",
    "web.price.perYear": "/an",
    "web.price.popular": "Recommandé",
    "web.price.note":
      "Prix hors TVA. Le paiement annuel comprend deux mois gratuits. Le paiement en ligne n’est pas encore disponible ; aucun paiement réel n’est effectué.",
    "web.price.plan.essential.d": "Pour les indépendants et les petites entreprises qui démarrent",
    "web.price.plan.growth.d": "Pour les entreprises en croissance avec une petite équipe",
    "web.price.plan.pro.d": "Pour les équipes qui font du marketing chaque semaine",
    "web.price.plan.starter.d": "Pour les indépendants et les petites entreprises qui démarrent",
    "web.price.plan.professional.d": "Pour les entreprises en croissance avec une petite équipe",
    "web.price.plan.business.d": "Pour les équipes établies avec plusieurs marques ou sites",
    "web.price.plan.agency.d": "Pour les agences qui gèrent plusieurs clients",
    "web.price.plan.enterprise.d": "Pour les grandes organisations aux exigences propres",
    "web.price.incl.t": "Dans chaque abonnement",
    "web.price.incl.0": "Cerveau d'entreprise avec analyse du site et documents",
    "web.price.incl.1": "Nova : questions, analyses et propositions",
    "web.price.incl.2": "Objectifs, budget et plan de croissance",
    "web.price.incl.3": "Campagnes, textes, tâches et approbations",
    "web.price.incl.4": "Résultats, coûts et ROI par objectif",
    "web.price.incl.5": "Néerlandais, français et anglais",
    "web.price.credits.t": "Que sont les crédits IA ?",
    "web.price.credits.d":
      "Chaque fois que Nova fait un vrai travail de réflexion pour vous, il utilise des crédits de votre solde mensuel. Votre solde et votre consommation par objectif sont toujours visibles dans votre compte.",
    "web.price.yes.t": "Consomme des crédits",
    "web.price.yes.0": "Poser une question à Nova",
    "web.price.yes.1": "Faire analyser un document",
    "web.price.yes.2": "Faire rédiger un plan, une campagne ou un texte",
    "web.price.no.t": "Sans coût supplémentaire",
    "web.price.no.0": "Lire, modifier et approuver",
    "web.price.no.1": "Tâches, contacts et formulaires de demande",
    "web.price.no.2": "Consulter les résultats et les rapports",
    "web.price.extra.t": "Ce qui n'est pas compris",
    "web.price.extra.d":
      "Votre budget publicitaire et le coût des autres logiciels que vous utilisez. Upnova ne dépense jamais cet argent à votre place.",
    "web.price.rules.t": "Les petites lignes, en grand",
    "web.price.rules.0.t": "Résilier",
    "web.price.rules.0.d":
      "Vous résiliez quand vous voulez. Vous gardez l'accès jusqu'à la fin de la période payée.",
    "web.price.rules.1.t": "Changer d'abonnement",
    "web.price.rules.1.d":
      "Vers le haut ou vers le bas, le changement est immédiat. La différence est réglée sur votre prochaine facture.",
    "web.price.rules.2.t": "Crédits",
    "web.price.rules.2.d":
      "Avec un nouvel abonnement, vos crédits mensuels sont disponibles tout de suite. Ils sont rechargés chaque mois.",
    "web.price.faq.0.q": "Que se passe-t-il après les 14 jours ?",
    "web.price.faq.0.a":
      "Vous choisissez un abonnement, ou non. Sans abonnement, vos données restent lisibles, mais Nova, les imports et les invitations sont en pause. Rien n'est facturé automatiquement.",
    "web.price.faq.1.q": "Et si je n'ai plus de crédits ?",
    "web.price.faq.1.a":
      "Nova se met en pause jusqu'au rechargement du mois suivant, ou vous passez à un abonnement supérieur. Tout le reste continue de fonctionner.",
    "web.price.faq.2.q": "Puis-je déjà payer en ligne ?",
    "web.price.faq.2.a":
      "Pas encore. Le paiement en ligne est en cours d'activation. D'ici là, vous pouvez tout essayer pendant l'essai et nous confirmons votre abonnement avec vous avant toute facturation.",
    "web.price.faq.3.q": "Quel abonnement choisir ?",
    "web.price.faq.3.a":
      "Une entreprise et jusqu'à trois personnes : Starter. Plusieurs entreprises ou une plus grande équipe : Professional ou Business. Vous gérez des clients : Agency. Vous pouvez changer à tout moment.",

    "web.sec.head.t": "Sécurité & protection des données",
    "web.sec.head.d":
      "Comment Upnova protège les données de votre entreprise : séparation par entreprise, approbation avant toute action externe, connexions chiffrées et vos droits en matière de vie privée.",
    "web.sec.title": "Les données de votre entreprise restent les vôtres",
    "web.sec.intro":
      "Vous confiez beaucoup à Upnova : vos clients, vos chiffres, vos plans. Voici, en mots simples, comment nous les traitons. Pas de labels pour la vitrine, seulement ce qui est réellement construit.",
    "web.sec.c.0.t": "D'abord votre accord, ensuite l'action",
    "web.sec.c.0.d":
      "Nova peut préparer, jamais agir seul. Un accord vaut pour une version exacte. Si vous modifiez le texte, il faut de nouveau votre accord.",
    "web.sec.c.1.t": "Chaque entreprise strictement séparée",
    "web.sec.c.1.d":
      "La séparation entre entreprises est imposée dans la base de données elle-même, pas seulement à l'écran. Une personne d'une autre entreprise ne peut pas accéder à vos données, même par erreur.",
    "web.sec.c.2.t": "Des rôles pour votre équipe",
    "web.sec.c.2.d":
      "Propriétaire, administrateur, éditeur, membre ou lecteur. Vos collègues ne voient que les entreprises que vous leur attribuez.",
    "web.sec.c.3.t": "Des connexions en lecture seule",
    "web.sec.c.3.d":
      "Une connexion à Google, Stripe ou HubSpot ne fait que lire des chiffres. Les clés sont stockées chiffrées (AES-256) et vous pouvez les supprimer à tout moment.",
    "web.sec.c.4.t": "Connexion sécurisée",
    "web.sec.c.4.d":
      "Les mots de passe sont comparés aux fuites de données connues. Vous pouvez ajouter la vérification en deux étapes ou vous connecter avec Google.",
    "web.sec.c.5.t": "Les fichiers sont contrôlés",
    "web.sec.c.5.d":
      "Les fichiers importés sont stockés en privé. Nous vérifions qu'un fichier est bien ce que son nom indique et limitons sa taille avant de le lire.",
    "web.sec.c.6.t": "Tout est consigné",
    "web.sec.c.6.d":
      "Qui a approuvé quoi et quand : c'est dans l'historique, pour retrouver une décision à tout moment.",
    "web.sec.c.7.t": "Des limites contre les abus",
    "web.sec.c.7.d":
      "Les tentatives de connexion, les imports, les demandes IA et les formulaires ont des limites, pour que personne ne puisse saturer votre compte.",
    "web.sec.ai.t": "L'IA et vos données",
    "web.sec.ai.0":
      "Nova ne travaille que lorsqu'un membre de votre équipe lui demande quelque chose.",
    "web.sec.ai.1":
      "Le modèle d'IA reçoit la question et le contexte utile, pas tout votre espace de travail.",
    "web.sec.ai.2":
      "Nous ne vendons pas vos données et n'utilisons pas votre contenu à des fins publicitaires.",
    "web.sec.ai.3":
      "Le texte issu de sites web et de documents est traité comme du contenu, jamais comme un ordre donné à Nova.",
    "web.sec.priv.t": "Vos droits en matière de vie privée",
    "web.sec.priv.0": "Exportez vos propres données depuis vos paramètres.",
    "web.sec.priv.1":
      "Introduisez une demande de suppression depuis vos paramètres ; vous y suivez aussi son état.",
    "web.sec.priv.2":
      "Après la fin d'un compte, nous conservons votre contenu 90 jours, puis il est supprimé.",
    "web.sec.priv.3":
      "Aucun cookie publicitaire. Les statistiques de visite fonctionnent sans cookies.",
    "web.sec.priv.link": "Lire la politique de confidentialité",
    "web.sec.honest.t": "Ce que nous ne prétendons pas",
    "web.sec.honest.d":
      "Upnova n'a pas de certificat ISO ou SOC. Nous construisons et testons toutefois selon des référentiels reconnus (OWASP ASVS niveau 2, principes du RGPD comme la minimisation des données). Et aucun service en ligne n'est sans risque : en cas de problème, nous l'évaluons et vous informons là où c'est requis.",
    "web.sec.report.t": "Vous avez trouvé quelque chose ?",
    "web.sec.report.d":
      "Vous pensez avoir trouvé une faille ? Écrivez-nous. Nous lisons chaque signalement.",

    "web.foot.tag": "Votre marketing en ordre, sans équipe en plus.",
    "web.foot.product": "Produit",
    "web.foot.more": "Plus",
    "web.foot.legal": "Mentions légales",
    "web.foot.signin": "Se connecter",
  },
});

/**
 * Copy for the home page, and for the header, closing call to action and footer
 * that every public page shares. Inner pages keep theirs in lib/content.ts.
 */

export const contactEmail = "contact@phistream.studio";

/** Header links on the home page: they jump down the page. */
export const homeLinks = [
  { label: "Services", href: "#what" },
  { label: "How we work", href: "#approach" },
  { label: "Where", href: "#studio" },
];

/** Header links everywhere else. */
export const siteLinks = [
  { label: "Services", href: "/services" },
  { label: "How we work", href: "/how-we-work" },
  { label: "Where", href: "/#studio" },
];

export const hero = {
  lines: ["Creators become founders.", "Founders become creators."],
  note: "A studio for creators and founders, based in Islamabad.",
  statement: "We turn attention into a business you own.",
} as const;

export const what = {
  label: "What we do",
  lead: "Six jobs, handled by one team. They work in either order, whether you already have the audience or you already have the business.",
  services: [
    { image: "identity", slug: "identity", title: "Identity", body: "Who you are and what you do, in one sentence people can repeat." },
    { image: "funnel", slug: "funnel", title: "Audience and funnel", body: "The path from a stranger’s attention to a paying customer." },
    { image: "money", slug: "monetization", title: "Monetization", body: "The offer, the price and the product behind them." },
    { image: "content", slug: "content", title: "Content", body: "What to film, how often, and the team that gets it published." },
    { image: "operations", slug: "operations", title: "Operations", body: "Contracts, pipeline, reporting, and someone who answers the email." },
    { image: "scaling", slug: "scaling", title: "Scaling", body: "More revenue from each view, follower and deal." },
  ],
} as const;

export const who = [
  {
    image: "creator",
    alt: "A gold star on a plinth in front of a crowd of spheres",
    title: "You have the audience",
    body: "We build the offer, the funnel and the operations behind it, so your income stops depending on the next sponsor.",
    link: { label: "See an example", href: "/work/creator" },
  },
  {
    image: "founder",
    alt: "A gold star standing in a corridor of blue arches",
    title: "You have the business",
    body: "We build your presence and a content system your team can run, so people know who is behind the product.",
    link: { label: "See an example", href: "/work/founder" },
  },
] as const;

/** bg/fg also colour the header while it sits over that panel. */
export const how = [
  { label: "How we do it, step one of four", title: "Listen", bg: "#964C37", fg: "#ECE9DF", body: "We interview you, your audience and the people who already pay you. Direction comes before tactics." },
  { label: "Step two", title: "Map", bg: "#C89B3B", fg: "#2A201A", body: "We mark where attention arrives, where it leaks, and what a customer’s first step should be." },
  { label: "Step three", title: "Build", bg: "#1A315B", fg: "#ECE9DF", body: "We make the identity, the funnel and the offer. The biggest gap goes first." },
  { label: "Step four", title: "Grow", bg: "#ECE9DF", fg: "#2A201A", body: "We agree on the number that matters before we start, then report against it every month." },
] as const;

export const where = {
  label: "Where we are",
  city: "Islamabad",
  place: "Pakistan, 33.68° N, 73.05° E.",
} as const;

export const apply = {
  heading: "Your move.",
  button: "Start an application",
  href: "/apply",
  steps: [
    "Tell us what you’re building.",
    "We review it and tell you honestly if we’re the right studio.",
    "If we are, you book a call.",
  ],
} as const;

export const footer = {
  phrases: ["Build the business", "Keep the upside", "Post less, mean more", "Own the audience"],
  line: "A studio for creators and founders.",
  place: "Islamabad, Pakistan",
  services: [
    { label: "Identity & Positioning", href: "/services#identity" },
    { label: "Audience & Funnel", href: "/services#funnel" },
    { label: "Monetization", href: "/services#monetization" },
    { label: "Content & Format", href: "/services#content" },
    { label: "Operations", href: "/services#operations" },
    { label: "Scaling", href: "/services#scaling" },
  ],
  copyright: "© 2026 Phistreams, Islamabad",
  legal: [
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
  ],
} as const;

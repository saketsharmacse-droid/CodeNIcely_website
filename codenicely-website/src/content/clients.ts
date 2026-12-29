/**
 * Every client the official /clients page names, with its own line on what was
 * built and the client's website. Wording, order and countries are the official
 * page's. Use these to give each page its own examples: a page names the
 * clients its own subject is about, not the same two every time.
 */
export type Client = {
  name: string;
  sector: string;
  country: "United States" | "Ireland" | "United Arab Emirates" | "Singapore" | "India";
  built: string;
  url: string;
  /** Slug of the case study, where one is published. */
  study?: string;
};

export const clients: Client[] = [
  { name: "Community Management Associates", sector: "Community association management across six US states", country: "United States", built: "Internal tools for the teams running their communities", url: "https://www.cmacommunities.com/" },
  { name: "Harlem Wizards", sector: "Nationally touring US entertainment basketball organisation", country: "United States", built: "Product development for their WizFit Challenge platform", url: "https://harlemwizards.com/" },
  { name: "Creekside PTSA", sector: "School parent-teacher association, United States", country: "United States", built: "Their online fundraising website", url: "https://creeksideptsa.org/" },
  { name: "Pygmalion", sector: "Club operations, Ireland", country: "Ireland", built: "An inventory management system for their club operations", url: "https://pyg.ie/" },
  { name: "Furhour", sector: "On-demand pet services and social platform", country: "United Arab Emirates", built: "Product development for their pet services platform", url: "https://furhour.com/" },
  { name: "Eblity", sector: "Education technology for children with learning needs", country: "Singapore", built: "Product development services, as their technology partner", url: "https://eblity.com/" },
  { name: "LensWorks", sector: "Eyewear brand", country: "India", built: "Their platform, built end to end", url: "https://lensworks.one/" },
  { name: "BigMint", sector: "Commodity market intelligence", country: "India", built: "Internal tools, in an ongoing partnership", url: "https://www.bigmint.co/" },
  { name: "Racketlon", sector: "Racket sports platform", country: "India", built: "Their software product, built to spec", url: "https://racketlon.net/" },
  { name: "Mind Power Education", sector: "Education, careers and training", country: "India", built: "Product development for their education platform", url: "https://mindpowereducation.com/" },
  { name: "BodSquad", sector: "Fitness and wellness", country: "India", built: "Internal software for running their operations", url: "https://bodsquad.in/" },
  { name: "MedX", sector: "Medicine delivery", country: "India", built: "The software running their delivery operations", url: "https://themedx.in/" },
  { name: "Advice Bazaar", sector: "1:1 expert consultation marketplace", country: "India", built: "Product development for their expert marketplace", url: "https://advicebazaar.com/" },
  { name: "Kārya", sector: "Task and work management platform", country: "India", built: "Built end to end, and still evolving with the team", url: "https://karya.live/" },
  { name: "Chikoo Kids", sector: "Well-being and learning app for children aged 3-12", country: "India", built: "Their learning platform, built end to end", url: "https://chikookids.com/" },
  { name: "Finavenue", sector: "Strategic investments", country: "India", built: "Product development for their investment platform", url: "https://finavenue.in/" },
  { name: "Touchstone", sector: "Sales and distribution", country: "India", built: "TouchBase, a new product built for their teams", url: "https://touchstone.org.in/" },
  { name: "Hira Group", sector: "Industrial group, India", country: "India", built: "A task management system for their teams", url: "https://hpslindia.com/" },
  { name: "EarthMet", sector: "Recycling tyre-derived steel wire", country: "India", built: "An internal ERP bringing their operations data together", url: "https://earthmet.co.in/" },
  { name: "The Dhobi App", sector: "Doorstep laundry service", country: "India", built: "Their end-to-end platform, from booking to delivery", url: "https://thedhobiapp.com/" },
  { name: "Tirupati Structures", sector: "Central India’s leading steel distributor", country: "India", built: "Their steel trading ERP, the Karya platform and their website", url: "https://www.tirupati.one/" },
  { name: "Vahak", sector: "India’s road transport and LCV booking marketplace", country: "India", built: "Product development services across their marketplace", url: "https://www.vahak.in/", study: "vahak" },
  { name: "GimBooks", sector: "Y Combinator-backed billing and accounting SaaS", country: "India", built: "Product development for their billing and accounting app", url: "https://gimbooks.com/", study: "gimbooks" },
  { name: "HealthPotli", sector: "Online medicine delivery", country: "India", built: "Their e-pharmacy platform, built end to end", url: "https://healthpotli.com/", study: "healthpotli" },
  { name: "KarroFin", sector: "Digital lending platform", country: "India", built: "Loan origination across their lending platform", url: "https://karrofin.com/", study: "cashpo" },
  { name: "Orrish Finance", sector: "NBFC, India", country: "India", built: "Their lending platform, from origination through to the customer app", url: "https://orrishfinance.in/" },
  { name: "VNR Seeds", sector: "Agricultural seed research and production", country: "India", built: "NexSeed, the platform running their warehouse operations", url: "https://vnrseeds.com/" },
];

/** "https://www.x.com/" → "x.com" */
export const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");

const byName = new Map(clients.map((c) => [c.name, c]));
export const client = (name: string) => {
  const c = byName.get(name);
  if (!c) throw new Error(`No client called ${name}`);
  return c;
};
export const clientsNamed = (names: readonly string[]) => names.map(client);

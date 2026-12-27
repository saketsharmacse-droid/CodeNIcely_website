/**
 * CodeNicely's story so far, as far as the public record shows it. Every line
 * is traceable to the sources noted beside it (full list, conflicts and gaps:
 * FOUNDING_HISTORY_SOURCES.md at the project root). Where only a year is
 * known, only a year is given; nothing here is inferred.
 */
export type Chapter = { when: string; title: string; body: string };

export const history = {
  title: "Started in Raipur, in 2017.",
  intro:
    "Meghal tells it in a minute. The public record fills in the dates: where only a year is known, only a year is given.",
  chapters: [
    {
      // Official site (founded 2017, "straight out of college and bootstrapped");
      // MCA registry via Zauba Corp, Falcon Ebiz, Tracxn, Indian Salahkar (LLPIN AAK-4545,
      // 31 Aug 2017, both designated partners from that date); NIT Raipur Startup Cell;
      // Wikimedia GSoC applications (IIT (ISM) Dhanbad, class of 2019).
      when: "2017",
      title: "Two students, one studio",
      body: "Meghal Agrawal (NIT Raipur, class of 2018) and Ujjwal Agrawal (IIT Dhanbad, class of 2019) started CodeNicely in Raipur while they were still students, without outside money. CodeNicely Software Services LLP was registered on 31 August 2017, with both of them as partners from the first day.",
    },
    {
      // Archived codenicely.in (Wayback, 5 Jan 2018 and 11 Jul 2019): "Software Development
      // For Startups"; clients Racketlon, GIM Books, PTSA Fundraiser, NAVMO, FoodO;
      // US and Indian contact numbers.
      when: "2017–2019",
      title: "Software for startups",
      body: "The first website called it “Software Development For Startups”: MVPs and apps for young companies in India and the United States, among them Racketlon, GIM Books, NAVMO, FoodO and a fundraiser for a US school’s parent–teacher association.",
    },
    {
      // MediaWiki Google Summer of Code past projects (2018, 2019).
      when: "2018–2019",
      title: "Open source on the side",
      body: "Ujjwal completed two Google Summer of Code projects with the Wikimedia Foundation: browsing Wikimedia Commons from its Android app in 2018, and an Android app for the Wiki Education Dashboard in 2019.",
    },
    {
      // Official case studies ("Ongoing since 2019 / 2020 / 2021"); Y Combinator company page (W21).
      when: "2019–2021",
      title: "Partnerships that kept going",
      body: "Long-running product partnerships began with GimBooks in 2019, HealthPotli in 2020 and KarroFin in 2021, and they still run today. GimBooks went on to join Y Combinator in Winter 2021.",
    },
    {
      // Startup Grind Raipur event page, 27 Jan 2024, at 36INC.
      when: "2024",
      title: "Building from a tier-2 city",
      body: "On 27 January 2024 Meghal spoke at Startup Grind Raipur, at the 36INC incubator, on the challenges and opportunities of building a tech startup in a tier-2 city.",
    },
    {
      // Official site (own products; markets served). OutPilot by Banyan is left out until its
      // relationship to CodeNicely is confirmed (PROJECT_NOTES section 5). Domain registrations (RDAP):
      // recruitnicely.com 22 Jun 2025, performnicely.com 7 Nov 2025, thesteelos.com 4 Jul 2026.
      when: "2025–2026",
      title: "Products of our own",
      body: "The studio began shipping AI products of its own, among them RecruitNicely, PerformNicely and SteelOS, and now works as an AI-first product studio for clients in the United States, India, the UAE, the United Kingdom and Australia.",
    },
  ] satisfies Chapter[],
};

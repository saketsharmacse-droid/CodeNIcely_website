# CodeNicely: verified founding history (research file)

Researched 2026-12-24. Every claim below lists its source and source type:
- **FIRST-PARTY**: CodeNicely's own site, LinkedIn page or archived site.
- **REGISTRY**: MCA data as republished by aggregators (Zauba Corp, Falcon Ebiz, Tracxn legal-entity page, Indian Salahkar), GST data (KnowYourGST) and domain RDAP.
- **THIRD-PARTY**: news, institutions, databases and aggregators.

"Agree ≥2" means at least two independent sources agree.

How the official site was read: codenicelystudio.com is a client-rendered React app. Its text was read from the served HTML (JSON-LD and `<noscript>` blocks) and from the production JS bundle and its route chunks (`/assets/*.js`), all downloaded on 2026-12-24. Archived snapshots of the old domain, codenicely.in, came from the Wayback Machine.

---

## 1. Headline facts

| # | Claim | Date | Source(s) | Type | Agree ≥2? | Conflicts / notes |
|---|---|---|---|---|---|---|
| 1 | The company says it was founded in **2017**. | 2017 | codenicelystudio.com JSON-LD `"foundingDate": "2017"` on every route. Footer: "Product development studio. Helping founders ship since 2017." Stats tiles: "Since 2017". /startups: "Meghal and Ujjwal started CodeNicely in 2017, straight out of college and bootstrapped". People section: "building products together since 2017". /enterprises: "…serving clients across the United States, India, the UAE, Australia and the United Kingdom since 2017." /india and /dubai FAQs: "AI-first product studio (founded 2017)". | FIRST-PARTY | Yes. Also LinkedIn company page "Founded: 2017" (self-reported) and Tracxn "Founded Year 2017" (third-party). | YourStory's company profile gives **2016** (`foundingDateFull: 2016-06-01`, "Founding Date : 2016"). That profile is likely self-submitted, but its origin is unknown. Registry incorporation is 2017 (row 2). |
| 2 | **Legal entity: CODENICELY SOFTWARE SERVICES LLP**, LLPIN **AAK-4545**, incorporated **31 Aug 2017**, RoC Chhattisgarh, status Active, total obligation of contribution ₹50,000. | 2017-08-31 | Zauba Corp https://www.zaubacorp.com/company/CODENICELY-SOFTWARE-SERVICES-LLP/AAK-4545 ; Falcon Ebiz https://www.falconebiz.com/LLP/CODENICELY-SOFTWARE-SERVICES-LLP-AAK-4545 ; Tracxn legal entity https://tracxn.com/d/legal-entities/india/codenicely-software-services-llp/__hOENql-bFkfmV9Kl_N5L2nzPFbMAgDltvLPFxId5MDE ; Indian Salahkar https://indiansalahkar.com/company/codenicely-software-services-llp-AAK-4545 | REGISTRY (MCA data via aggregators) | Yes, 4 aggregators. | The entity is an **LLP**, not a "Private Limited". In 2019 the old site's JSON-LD spelled it "CodeNicely Softwares Services LLP." (typo). Today's site uses `alternateName` "CodeNicely Technologies", which matches **no registry entity found**. |
| 3 | **Designated partners since incorporation**: Meghal Agrawal (DIN 07906577) and Ujjwal Agrawal (DIN 07907269), both appointed 31 Aug 2017. | 2017-08-31 | Falcon Ebiz (DINs and appointment dates); Zauba Corp (names both as designated partners); Tracxn legal entity ("authorized signatories … include Ujjwal Agrawal and Meghal Agrawal") | REGISTRY | Yes | None. The official site also names exactly these two as founders. |
| 4 | Registered office: Kota area, Raipur, Chhattisgarh 492001. | (current) | Zauba, Falcon Ebiz, Tracxn, Indian Salahkar; GST record https://www.knowyourgst.com/gst-number-search/codenicely-software-services-llp-22AAMFC7959E1ZA/ | REGISTRY | Yes | This differs from the operating office (section 5). |
| 5 | **GST registration** of the LLP: GSTIN 22AAMFC7959E1ZA, registration date **9 Oct 2018**, Chhattisgarh, "Supplier of Services". | 2018-10-09 | KnowYourGST (above) | REGISTRY (aggregator of GST data) | No, single source | |
| 6 | **Founders and roles.** Meghal Agrawal is Founder & CEO. Ujjwal Agrawal is Co-founder & CTO. | — | Official /why-codenicely chunk; JSON-LD `founder: Meghal Agrawal`; YourStory profile (Co-Founder & CEO / Co-founder & CTO); Tracxn | FIRST-PARTY + THIRD-PARTY | Yes | **Tracxn also lists an "Iket Agrawal" as Co-Founder.** No official, registry or news source supports this. **Do not use.** |
| 7 | **Meghal Agrawal: B.Tech CSE, NIT Raipur, 2018.** NIT Raipur lists CodeNicely as an alumni startup. | batch 2018 | Official: "B.Tech, Computer Science – NIT Raipur (2018)". NIT Raipur Startup Cell table https://nitrr.ac.in/startupcell.php: "CodeNicely Software Services LLP / Meghal Agrawal / 2018". Headstart Network, 7 Dec 2018 https://headstart.in/blog/mapping-raipur-startup-ecosystem: "Codenicely is another upcoming startup founded by an alumnus of NIT Raipur." | FIRST-PARTY + institution + THIRD-PARTY | Yes | The NIT page does not name the branch (CSE), which only the company states. |
| 8 | **Ujjwal Agrawal: B.Tech, IIT (ISM) Dhanbad, 2019** (Electronics & Communication Engineering). | grad. 2019 | Official: "B.Tech – IIT Dhanbad (2019)". His own Wikimedia GSoC applications on Phabricator: "Junior year of B.Tech in Electronics and Communication Engineering", IIT (ISM) Dhanbad (2017 cycle) https://phabricator.wikimedia.org/transactions/detail/PHID-XACT-TASK-7ao6l7wgoezz5jg/ and "third-year B.Tech. undergraduate", IIT (ISM) Dhanbad (2018 cycle) https://phabricator.wikimedia.org/transactions/detail/PHID-XACT-TASK-mmdn73aoa4gsm3c/ | FIRST-PARTY + self-authored public record | Yes (the years are consistent) | The branch (ECE) comes from his own application, not from the company. |
| 9 | **Ujjwal Agrawal: 2x Google Summer of Code, both with the Wikimedia Foundation.** **GSoC 2018**: "[Wikimedia Commons app] Allow users to browse Commons from app" (Explore feature), mentors Neslihan Turan and Nicolas Raoul. **GSoC 2019**: "Android app for Wiki Education Dashboard, and Programs & Events Dashboard", mentors Sage Ross and Wes Reid. The 2019 app was released on Google Play. | 2018, 2019 | MediaWiki GSoC past projects (raw wikitext) https://www.mediawiki.org/wiki/Google_Summer_of_Code/Past_projects (2018 and 2019 sections); https://www.mediawiki.org/wiki/Google_Summer_of_Code/2018 ; Devfolio https://devfolio.co/@ujjwalagrawal17 ("my GSoC project that I did with Wikimedia Foundation in summer 2018") | Org archive (THIRD-PARTY, authoritative) | Yes. This matches the official "2x Google Summer of Code". | A 2017 Wikimedia application exists, but the archive shows no 2017 acceptance. Use 2018 and 2019 only. |
| 10 | **Ujjwal Agrawal is ex-Walmart.** | 2019 (per aggregators) | Official: "Ex-Walmart". Search snippets of aggregator profiles (Humantic, Weekday) say "Software Development Engineer II, Walmart Labs India, 2019". | FIRST-PARTY + weak THIRD-PARTY | Partly | No primary source, such as LinkedIn, could be read (blocked). Use the wording "ex-Walmart" without dates. |
| 11 | **"Started straight out of college, bootstrapped."** | — | Official /why-codenicely: "he started CodeNicely straight out of college". /startups: "started CodeNicely in 2017, straight out of college and bootstrapped". YourStory profile `fundingStatus: BOOTSTRAPPED`. | FIRST-PARTY (+ YourStory) | Yes | **Timing conflict to handle in copy:** at incorporation (31 Aug 2017), Meghal's batch graduated in 2018 and Ujjwal was in a "junior"/third year with graduation in 2019. The company was therefore formed **while both founders were still students**. "Straight out of college" is the company's own phrase. Do not write "after graduating". **Funding conflict:** Tracxn lists "Investors: 36Inc" and "Stage: Funding Raised", while the company and YourStory say bootstrapped. |

---

## 2. Dated timeline (verified items only)

| Date | Event | Source | Type |
|---|---|---|---|
| by 1 Nov 2016 | codenicely.in exists as a parked GoDaddy domain. | Wayback CDX capture 20161101182524 | Archive |
| 2016 (claimed) | YourStory company profile gives "Founding Date: 2016" (2016-06-01). | https://yourstory.com/companies/codenicely | THIRD-PARTY (probably self-submitted). **Conflicts with the official 2017.** |
| 2016–2018 | A testimonial is signed "Linda Arnold, Creekside PTSA Co-President, 2016-2018". The years are her term of office, **not** the project dates. | Archived codenicely.in (July 2019); current site | FIRST-PARTY |
| 12 Jan 2017 | codenicely.in shows a "CodeNicely - Under Construction" page with "Location - Raipur, Chhattisgarh". | Wayback capture 20170112111906 | Archive (first-party content). **This is the earliest dated first-party trace.** |
| **2017** | Official founding year. | Section 1, row 1 | FIRST-PARTY |
| **31 Aug 2017** | CodeNicely Software Services LLP incorporated (AAK-4545, RoC Chhattisgarh). Meghal and Ujjwal Agrawal are designated partners from day one. | Section 1, rows 2–3 | REGISTRY |
| 14 Nov 2017 | gimbooks.com domain registered. | RDAP (rdap.org) | REGISTRY |
| 2017 / 2018 | GimBooks founded. YC says "Founded: 2017". Inc42 says "Founded in 2018" by Yash Raj Agarwal, Meghal Agarwal and Ujjwal Agarwal. It "began as a GST Invoice Management (GIM) provider". | https://www.ycombinator.com/companies/gimbooks ; https://inc42.com/startups/how-y-combinator-backed-fintech-startup-gimbooks-empowering-smbs-with-do-it-yourself-gst-accounting (26 Sep 2021) | THIRD-PARTY. **The year conflicts (2017 vs 2018).** |
| 5 Jan 2018 | codenicely.in is a Wix site titled "Software Development For Startups \| Raipur \| CodeNicely". | Wayback capture 20180105031726 | Archive |
| Summer 2018 | Ujjwal Agrawal's GSoC 2018 with Wikimedia (Commons Android app). | MediaWiki | THIRD-PARTY (authoritative) |
| 9 Oct 2018 | LLP GST registration. | KnowYourGST | REGISTRY |
| 7 Dec 2018 | Headstart Raipur ecosystem map: "Codenicely is another upcoming startup founded by an alumnus of NIT Raipur." | headstart.in | THIRD-PARTY (earliest independent mention found) |
| Summer 2019 | Ujjwal Agrawal's GSoC 2019 with Wikimedia (Wiki Education Dashboard Android app). | MediaWiki | THIRD-PARTY |
| 2019 | Official case study: GimBooks partnership "Ongoing since 2019". Testimonial on today's site: "working with CodeNicely for the past year". | codenicelystudio.com chunks (gimbooks, index) | FIRST-PARTY. **Minor conflict:** the July 2019 archived testimonial from Yash Agrawal (GimBooks) already says "working together with codenicely from last one year", which implies a start around mid-2018. |
| 11 Jul 2019 | Archived codenicely.in describes the early direction: "We build powerful Digital Products and MVP's for Startups around the world". Services: web, Android/iOS, "IOT, Artificial Intelligence, Machine Learning, Blockchain". Clients shown: **Racketlon, GIM Books, PTSA Fundraiser, NAVMO** (National Abacus and Vedic Mathematics Olympiad), **FoodO** (a Dhanbad food-delivery service). It also carries the Mobile 10x Raipur testimonial (Divya Pritwani, Incubation Manager) and lists **a US contact number (areaServed US) beside an India number**. Stack: Python, Django, Vue, React, Flutter, Java. | Wayback capture 20190711070431 | Archive (first-party) |
| 2020 | Official case study: HealthPotli "Ongoing since 2020". | Official chunk | FIRST-PARTY |
| 20 Jul 2020 | Meghal and Ujjwal Agrawal appointed directors of a second company, **DESIGN NICELY TECHNOLOGIES PRIVATE LIMITED** (CIN U74999CT2020PTC010313, Raipur, Active). Its purpose and brand were **not verified**. | Zauba Corp ("Other directorships"; company page) | REGISTRY |
| 2021 | Official case study: KarroFin "Ongoing since 2021". | Official chunk | FIRST-PARTY |
| Winter 2021 | GimBooks joins Y Combinator (W21). The seed round led by First Check Ventures, with YC, was reported in Sep 2021. Ujjwal Agrawal is CTO of GimBooks (official). | YC page; Inc42; YourStory funding alert (Sep 2021) | THIRD-PARTY + FIRST-PARTY |
| 26 Jan 2021 | wednicely.com registered. Tracxn lists **WedNicely** (digital invitations, Raipur, 2021) as a brand of the LLP. The official site links it to the Play Store app `com.codenicely.shaadicardmaker`. | RDAP; Tracxn; official chunk | REGISTRY + THIRD-PARTY + FIRST-PARTY |
| 2022 | Tracxn lists **FocusFlow** (AI productivity tool, 2022) as a brand of the LLP. | Tracxn legal entity | THIRD-PARTY only |
| 27 Jan 2024 | Meghal Agrawal speaks at Startup Grind Raipur, 36INC, City Center Mall: "Navigating the Challenges and Seizing Opportunities in Building a Tech Startup in Tier 2 Cities". | https://www.startupgrind.com/events/details/startup-grind-raipur-presents-navigating-the-challenges-and-seizing-opportunities-in-building-a-tech-startup-in-tier-2-cities | THIRD-PARTY |
| 2024 | Official claim: "300+ … inbound leads just in 2024" (offerings page). Elsewhere the site says "200+ Inbound Leads (Zero Marketing)". | Official chunks | FIRST-PARTY. **The figures are internally inconsistent.** |
| 22 Jun 2025 | recruitnicely.com registered (RecruitNicely, AI applicant tracking system). | RDAP | REGISTRY |
| 7 Nov 2025 | performnicely.com registered. The homepage banner reads "Now Launching, PerformNicely — AI-Powered Performance Tracking…". GetApp/G2 list "Company: CodeNicely", from ₹499/user. | RDAP; official; GetApp https://www.getapp.com/project-management-planning-software/a/performnicely/ | REGISTRY + FIRST-PARTY + THIRD-PARTY |
| 2026 | CodeNicely runs the MOONSHOT 2026 buildathon in Raipur. | https://internshala.com/competitions/moonshot-2026-buildathon-by-codenicely/ | THIRD-PARTY |
| 4 Jul 2026 | thesteelos.com registered. Official: SteelOS is "Our steel trading and fabrication ERP, live at thesteelos.com. We built it. It is built for India and not offered in the US." | RDAP; official chunk | REGISTRY + FIRST-PARTY |
| 30 Aug 2026 | codenicelystudio.com registered (new primary domain). The JSON-LD US sales contact point carries `validFrom: 2026-08-30`, with US/CA area served and US business hours. | RDAP; official JSON-LD | REGISTRY + FIRST-PARTY |
| (undated) | OutPilot by Banyan (getbanyan.co), a cloud LinkedIn-outreach platform, is listed as "Live" on the official /ai-studio page. | Official chunk | FIRST-PARTY only. The domain date could not be retrieved. |

---

## 3. Evolution of direction (company's own words, by date)

- **2017–2019 (archived codenicely.in):** a "Software Development For Startups" agency in Raipur. It built "Digital Products and MVP's for Startups around the world" for clients in education, sports, food delivery, crowdfunding and accounting. LinkedIn's self-description still reads: "Based in Raipur, CodeNicely is one of the biggest software development startups in Chhattisgarh".
- **Today (codenicelystudio.com):** an "AI-first product development studio" and a "digital transformation partner for SMBs and enterprises". It claims "50+ Products Built", "5M+ End Users", "25K+ SMBs Served" and "95% Success Rate". These are all company claims that were not independently verified.
- **Own products (FIRST-PARTY):** RecruitNicely, PerformNicely, SteelOS and OutPilot by Banyan. WedNicely appears in the site code (filtered from one list) and on Tracxn.
- **Mission (FIRST-PARTY):** "help 1,000 teams build ₹1,000 crore companies". The Meghal bio adds "by 2030".

## 4. Markets and offices

- **Markets claimed (FIRST-PARTY):** United States, India, UAE (Dubai), Australia and United Kingdom (JSON-LD `areaServed`; /global-impact: "clients spanning 5 countries").
- **US presence:** US client work is verified first-party:
  - Creekside PTSA (testimonial).
  - Community Management Associates: "Community association management across six US states", "Internal tools for the teams running their communities", cmacommunities.com.
  - A US phone contact appears on the 2019 site and the 2026 site.

  **No US legal entity (LLC/Inc) and no US office address was found.** Searched: OpenCorporates-style queries and Texas/Delaware queries.
- **Creekside PTSA's location** could not be tied to a specific school. Several US "Creekside PTSA"s exist, e.g. Sammamish, WA. **Do not state a city.**
- **Offices (Raipur only):**
  - Registered office (registry): Kota area, Raipur 492001.
  - Earlier operating address (YourStory profile; Yappe directory): "Office 306, 36Inc, 3rd Floor, City Center Mall, Pandri Main Road", Raipur 492004. This is the state incubator 36Inc's co-working space.
  - Current address (official JSON-LD): "2nd Floor, 106/3, Avanti Vihar Rd, Geetanjali Nagar, Sector-3, Shankar Nagar, Raipur 492004". The /enterprises page says: "our office in Raipur, India".
- **Mobile 10x:** the official testimonial is by "Divya Pritwani, Incubation Manager at Mobile 10x, Raipur", and appears on both the 2019 and current sites. No document states that CodeNicely was formally *incubated* by Mobile 10x or 36Inc. Tracxn lists 36Inc as an "investor"; see the funding conflict in section 1, row 11.
- **Team size:** sources disagree.
  - LinkedIn company page: "51-200 employees" (self-selected band). Its embedded data shows 38 members.
  - Tracxn: 40 (Nov 2026).
  - YourStory profile: "21 to 40".

  Use no number, or a "40+"-type phrasing, only with care.

---

## 5. Conflicts summary

1. **Founding year:** 2017 (company, LinkedIn, Tracxn, registry incorporation 31 Aug 2017) vs **2016** (YourStory profile, 2016-06-01). A Raipur "under construction" page from Jan 2017 and a parked domain from Nov 2016 are consistent with pre-incorporation activity in late 2016. That is only an inference, so **use 2017**.
2. **"Straight out of college"** vs graduation years 2018/2019: the LLP was formed while both founders were students.
3. **Bootstrapped** (company, YourStory) vs **"Funding Raised – 36Inc"** (Tracxn).
4. **Co-founder list:** two founders (company, registry) vs three on Tracxn (adds "Iket Agrawal").
5. **GimBooks start of partnership:** "Ongoing since 2019" (official case study) vs a testimonial archived July 2019 saying "from last one year" (≈2018).
6. **GimBooks founding year:** 2017 (YC) vs 2018 (Inc42).
7. **Entity name:** the registry has "CodeNicely Software Services LLP". The site's `alternateName` "CodeNicely Technologies" has no matching entity.
8. **Inbound leads 2024:** 300+ vs 200+ on different official pages.
9. **Team size:** 21–40 / 38 / 40 / 51–200.

## 6. Gaps: searched for but not substantiated

- **Exact founding month or day as the company tells it.** Only the year 2017 is published. The 31 Aug 2017 date is the LLP registration date, not a "founding story" date.
- **A narrative origin story** (first client, first office, first hire, how the founders met, how they are related). No interview, podcast or news profile of CodeNicely or Meghal Agrawal was found. The YourStory Sept 2018 article "Designing apps that solve real problems, this Raipur startup…" is **not** about CodeNicely: snippets describe a founder named Achal and a 2012 NIT Raipur pilot project.
- **No news coverage** of CodeNicely itself was found in Inc42, Economic Times, YourStory articles, Dainik Bhaskar or other Chhattisgarh press. Coverage exists for GimBooks only.
- **Startup India / DPIIT recognition and CGStartup registration:** not found.
- **Formal incubation** by Mobile 10x or 36Inc: not documented. There is only a testimonial and a co-working address.
- **Clutch / GoodFirms profiles:** none found. Crunchbase and YourStory pages blocked automated reading, apart from the embedded YourStory profile data above.
- **Founders' LinkedIn profiles:** not readable (login wall). Ujjwal's Walmart dates rest only on aggregator snippets.
- **US entity or office:** none found.
- **Launch dates** of RecruitNicely, PerformNicely, SteelOS and OutPilot: only domain-registration dates are known (2025-06-22, 2025-11-07, 2026-07-04; Banyan unknown). The PerformNicely "Now Launching" banner is undated.
- **"Five years" team photo:** no date or caption source found. If the company was founded in 2017, five years falls around 2022, but that is an inference.
- **Design Nicely Technologies Pvt Ltd (2020):** its relationship to any CodeNicely brand was not established.
- **Company claims** (50+ products, 5M+ users, 25K+ SMBs, 95% success rate): first-party only, with no independent verification.
- **codenicely.in domain creation date:** RDAP did not expose it. The Wayback Machine went "Temporarily Offline" mid-research, so later 2017–2018 snapshots and subpages were not reviewed.

## 7. Safe copy for a history section (each line traceable to the sources above)

- 2017: Meghal Agrawal (NIT Raipur, CSE, class of 2018) and Ujjwal Agrawal (IIT-ISM Dhanbad, class of 2019) start CodeNicely in Raipur while still students, bootstrapped. CodeNicely Software Services LLP is registered on 31 Aug 2017.
- 2017–2019: CodeNicely builds MVPs and apps for early-stage startups and organisations in India and the US, including GimBooks, Racketlon, NAVMO, FoodO and a US school PTSA fundraiser.
- 2018–2019: Ujjwal completes two Google Summer of Code projects with the Wikimedia Foundation.
- 2019–2021: long-running product partnerships begin with GimBooks (2019, later YC W21), HealthPotli (2020) and KarroFin (2021).
- 2025–2026: CodeNicely launches its own AI products: RecruitNicely, PerformNicely, SteelOS and OutPilot by Banyan. It repositions as an AI-first product studio on codenicelystudio.com, serving the US, India, UAE, UK and Australia.

---

## 8. What the site uses

The About page chapter "Started in Raipur, in 2017." (`src/content/history.ts`) uses only lines from section 7, with these choices:

- "Straight out of college" is not used, because the founders were still students when the LLP was registered (conflict 2). The copy says "while they were still students, without outside money". "Without outside money" is the company's own "bootstrapped" (conflict 3 noted).
- 2016 (YourStory) is not used. 2017 is the year.
- OutPilot by Banyan is left out of "Products of our own" until its relationship to CodeNicely is confirmed.
- No launch dates are given for the products, because only domain-registration dates are known.
- The founder reel beside the chapter is Video-20520 (TiE Raipur). The speaker is named by the reel's own title card.

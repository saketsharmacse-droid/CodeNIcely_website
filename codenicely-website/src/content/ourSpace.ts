/**
 * Our Space: the people, rooms and rituals behind the work.
 *
 * Every photo and video here was supplied by CodeNicely (media/). Captions
 * describe only what is visible in them. Facts used (founded 2017 in Raipur,
 * the countries served, the manifesto beliefs) come from content already on
 * the site. Not used here, by design: Image-21077, Image-39653 and
 * Image-64839 (awaiting confirmation of what they show) and Video-56824 (a
 * film clip, never used). The two founder reels (Video-20520, Video-96533)
 * are used on /why-codenicely and /founder-experience instead.
 *
 * `eyebrow` is no longer shown on the page (the small labels above headings
 * were removed); it is kept as a short name for each chapter.
 */
import { manifesto, teamPhoto } from "./company";

export type SpaceMedia =
  | { id: string; kind: "photo"; src: string; sm: string; width: number; height: number; alt: string; caption: string }
  | { id: string; kind: "video"; src: string; poster: string; width: number; height: number; alt: string; caption: string };


export type SpaceChapter = {
  id: string;
  eyebrow: string;
  title: string;
  text: string;
  media: SpaceMedia[];
  beliefs?: string[];
  links?: { label: string; href: string; external?: boolean }[];
};

const P = "/our-space";

const amphitheatre: SpaceMedia = {
  id: "amphitheatre",
  kind: "photo",
  src: `${P}/team-amphitheatre.webp`,
  sm: `${P}/team-amphitheatre-sm.webp`,
  width: 1080,
  height: 810,
  alt: "The CodeNicely team seated across wooden amphitheatre steps in the office, in front of a blue and white striped wall.",
  caption: "The team on the amphitheatre steps at the office.",
};

const fiveYears: SpaceMedia = {
  id: "five-years",
  kind: "photo",
  src: teamPhoto.src,
  sm: teamPhoto.src,
  width: teamPhoto.width,
  height: teamPhoto.height,
  alt: teamPhoto.alt,
  caption: "Five years of CodeNicely, under gold balloons.",
};

const workshopSteps: SpaceMedia = {
  id: "workshop-steps",
  kind: "photo",
  src: `${P}/workshop-steps.webp`,
  sm: `${P}/workshop-steps-sm.webp`,
  width: 1080,
  height: 811,
  alt: "Team members sitting on the amphitheatre steps with sheets of paper, writing during a workshop.",
  caption: "A workshop on the same steps: everyone with paper and a pen.",
};

const workshopPapers: SpaceMedia = {
  id: "workshop-papers",
  kind: "photo",
  src: `${P}/workshop-papers.webp`,
  sm: `${P}/workshop-papers-sm.webp`,
  width: 1080,
  height: 811,
  alt: "A wider view of the workshop, with people spread across the steps reading and writing on printed sheets.",
  caption: "The whole room working the same problem.",
};

const reels: SpaceMedia[] = [
  {
    id: "reel-code-runs",
    kind: "video",
    src: `${P}/reel-code-runs.mp4`,
    poster: `${P}/reel-code-runs-poster.webp`,
    width: 720,
    height: 1280,
    alt: "A short office reel captioned “When the code runs without any error”, filmed at a desk with two monitors.",
    caption: "“When the code runs without any error.”",
  },
  {
    id: "reel-sales-promise",
    kind: "video",
    src: `${P}/reel-sales-promise.mp4`,
    poster: `${P}/reel-sales-promise-poster.webp`,
    width: 720,
    height: 1280,
    alt: "A short office reel captioned “POV: devs hearing sales promise features that aren’t built yet”, filmed at a row of desks.",
    caption: "“POV: devs hearing sales promise features that aren’t built yet.”",
  },
  {
    id: "reel-meeting",
    kind: "video",
    src: `${P}/reel-meeting.mp4`,
    poster: `${P}/reel-meeting-poster.webp`,
    width: 720,
    height: 1280,
    alt: "A short office reel filmed around a meeting table, captioned about accidentally opening Instagram during a meeting.",
    caption: "When you accidentally open Instagram during a meeting.",
  },
  {
    id: "reel-problems",
    kind: "video",
    src: `${P}/reel-problems.mp4`,
    poster: `${P}/reel-problems-poster.webp`,
    width: 720,
    height: 1280,
    alt: "A short office reel at the desks, with an on-screen counter of problems climbing to 1000.",
    caption: "88 problems, then 36, then 1000.",
  },
];

const earlierTeam: SpaceMedia = {
  id: "earlier-office-team",
  kind: "photo",
  src: `${P}/earlier-office-team.webp`,
  sm: `${P}/earlier-office-team-sm.webp`,
  width: 720,
  height: 480,
  alt: "A group of team members standing together in an earlier office with a bright green wall and a CodeNicely banner behind them.",
  caption: "An earlier office: green walls and the CodeNicely banner.",
};

const earlierFloor: SpaceMedia = {
  id: "earlier-office-floor",
  kind: "photo",
  src: `${P}/earlier-office-floor.webp`,
  sm: `${P}/earlier-office-floor-sm.webp`,
  width: 720,
  height: 480,
  alt: "The earlier office floor decorated with green and white balloons, with the team seated at rows of desks.",
  caption: "The same office, decorated with green and white balloons.",
};

const yoga: SpaceMedia = {
  id: "yoga",
  kind: "video",
  src: `${P}/yoga.mp4`,
  poster: `${P}/yoga-poster.webp`,
  width: 720,
  height: 540,
  alt: "The team doing a seated yoga session together on the amphitheatre steps.",
  caption: "Yoga on the amphitheatre steps.",
};

export const ourSpace = {
  title: "Our Space",
  intro:
    "The people, rooms and rituals behind the work. Select any photo or video to see it properly.",
  chapters: [
    {
      id: "who-we-are",
      eyebrow: "Who we are",
      title: "Everyone, on the same steps",
      text: "The people who build CodeNicely, gathered on the amphitheatre steps at the office. Five years in, the same team celebrated under gold balloons.",
      media: [amphitheatre, fiveYears],
    },
    {
      id: "how-we-work",
      eyebrow: "How we work",
      title: "One room, one problem at a time",
      text: "Workshops happen on those steps too, with paper, pens and the whole room on the same problem. The reels were filmed in the office.",
      media: [workshopSteps, workshopPapers, ...reels],
    },
    {
      id: "where-it-started",
      eyebrow: "Where it started",
      title: "An earlier office",
      text: "Green walls, the CodeNicely banner, rows of desks and a room decorated with balloons.",
      media: [earlierTeam, earlierFloor],
    },
    {
      id: "culture",
      eyebrow: "Culture",
      title: "Time off the screen",
      text: "A yoga session on the amphitheatre steps, the same steps the team meets and workshops on.",
      media: [yoga],
    },
    {
      id: "what-we-believe",
      eyebrow: "What we believe",
      title: "Five beliefs from our manifesto",
      text: "Nothing here is new for this page: these are the beliefs the team has already written down.",
      media: [],
      beliefs: manifesto.beliefs.map((b) => b.title),
      links: [{ label: "Read the manifesto", href: "/manifesto" }],
    },
    {
      id: "come-and-meet-us",
      eyebrow: "Raipur, India",
      title: "Come and meet us",
      text: "CodeNicely was founded in Raipur in 2017 and builds from there, for clients in India, the United States, Europe, the UAE and Singapore.",
      media: [],
      links: [
        { label: "Talk to us", href: "/contact" },
        { label: "See open roles", href: "/careers" },
      ],
    },
  ] satisfies SpaceChapter[],
};

/** The same photographs, for pages that show the team outside Our Space (/careers). */
export const spaceMedia = { amphitheatre, fiveYears, workshopSteps, workshopPapers, earlierTeam, earlierFloor, yoga, reels };

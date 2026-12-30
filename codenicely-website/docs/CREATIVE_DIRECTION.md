# Creative direction: typography and motion upgrade (27 Dec 2026)

This phase refines an approved site. It does not redesign it. The Foundry palette (bone, carbon, forge, ember, brass, patina), the three faces (Fraunces, Switzer, Big Shoulders), the logo, the founder models, every 3D scene, the string, the loader, the page transition, the menu, the six rattle headings, CastType and devices D1–D10 all stay exactly as they were approved.

Companion documents:
- [TYPOGRAPHY_SYSTEM.md](TYPOGRAPHY_SYSTEM.md): roles and heading voices;
- [MOTION_LANGUAGE.md](MOTION_LANGUAGE.md): timing, ownership and devices;
- [REFERENCE_ANALYSIS.md](REFERENCE_ANALYSIS.md): what was taken from where.

The earlier plan is in `../MOTION_PLAN.md`.

## 1. The idea

**Intelligent digital experience.** The site is a blueprint editorial: systems, explained, with a few cinematic moments. Three disciplines have to hold together.

| Discipline | What it asks of this phase |
|---|---|
| Corporate credibility | Content arrives *before* it is needed, never after. Nothing hides text the reader is trying to read. Facts are untouched. |
| Editorial creativity | Headings get voices that fit their length and job. The descriptions under them are set as carefully as the headings. |
| Creative development | One section hands over to the next as a physical surface. The type answers the pointer where a pointer means something. |

## 2. Audit: what made sections feel conventional

Inspected on the production build at 1440 px across all 34 routes. The structure is recorded per section with a script; the findings are below.

1. **One heading voice.** Every display `h2` below the fold had the same scrubbed line mask, whatever its length or importance. A two-word label ("Our Values") and a nine-word thesis ("Every product, and the stack beneath it.") arrived identically.
2. **Descriptions as blocks.** Every intro paragraph rose as one slab 64 px tall, so the lead never read as a continuation of its heading.
3. **Stacked boxes.** Sections alternate surfaces (bone, bone-2, carbon, forge). Carbon and forge plates already open from an inset card (approved). But the section they arrive over simply scrolls away, so the plate reads as a new box, not as a surface laid over the last.
4. **Inline links** only changed colour on hover.
5. **Ruled lists** (offerings A–G, DT pillars, enterprise challenges, Fx pillars) drew their rules in, then never answered the reader again.
6. **The close.** Every page ends on the same forge CTA, set like any other heading.

What was already strong and is left alone:
- the page openings (kicker, word rise, scene, leader line);
- the process track;
- the stack and comparison treatments;
- the D1–D10 devices;
- every 3D scene.

## 3. What this phase adds

The new treatments are named so they can be used deliberately. Section 4 says where each is used.

| Treatment | Kind | Purpose |
|---|---|---|
| **Heading voices**: `words`, `chars`, `weight`, `ink`, `assemble` | Typography | Match a heading's entrance to its length and job (TYPOGRAPHY_SYSTEM §3) |
| **Lead lines** | Typography | An intro paragraph rises line by line just behind its heading, so heading and description read as one sentence |
| **Handoff** | Transition | The next section rises over the previous one; the previous one sinks a little, shrinks and dims under a shade. No pin, no sticky, no extra scroll distance |
| **Drawn underline** | Interaction | Inline links draw an ink line over their resting rule on hover, from the left; it retracts to the right on leave |
| **Answering rows** | Interaction | Rows of ruled lists answer the pointer: the title steps forward, takes Fraunces' WONK alternates, and the row's rule fills in ember |
| **Linked titles** | Interaction | The D7 titles also take WONK on hover (width-neutral, measured) |

## 4. Page-by-page blueprint

Key:
- **H** = handoff (the section named rises over the one before it);
- **V** = heading voice;
- **R** = answering rows.

Every page also gets the system treatments: lead lines, drawn underlines, and the CTA's `assemble` voice where the page closes on the shared CTA.

| Route | Weakest text / transition found | Treatment |
|---|---|---|
| `/` | "Every system starts as a sketch." had no entrance. "Built entirely on word-of-mouth." was a plain block | V `ink` on the sketch line (outline to ink: the sketch becomes the system; rattle kept). V `words` on word-of-mouth. H: "Built by people you can meet" rises over the work map |
| `/ai-studio` | "AI offerings" (two words, long list) arrived like a thesis | V `chars` on "AI offerings". V `weight` on "AI amplifies human brilliance". H: AI-powered products (carbon) over the offerings |
| `/careers` | "Our Values" is a label-length heading | V `chars` "Our Values". V `words` "Open Roles". H: values (carbon) over "Why Join" |
| `/case-studies` | The index-to-stack seam was a hard cut | V `weight` "Every product, and the stack beneath it." H: the stack section over the index |
| `/case-studies/[slug]` (2) | Challenge and Solution read alike | V `words` "The Challenge", V `chars` "Built with", V `weight` "What it took, and what it did." H: the outcomes plate over the solution |
| `/clients` | The case list ran straight into the roll call | V `words` on the roll-call heading. H: roll call (carbon) over the case list |
| `/contact` | Quiet by design (the form is the page) | V `words` "Ask first, then decide." No handoff |
| `/digital-transformation` | Pillars → steps seam | V `weight` "Proven Across Businesses Worldwide" (the pillars heading is on the first screen at 1440×900, where voices never apply). R on the pillars. H: steps (carbon) over the pillars |
| `/enterprises` | Solutions → engagement models seam | R on the challenges. V `words` on the security heading. H: engagement models over solutions |
| `/faq` | Text-led by design | System treatments only |
| `/founder-circle`, `/podcast`, `/resources` | Preparing pages | V `words` "Already here" (shared preparing block); system treatments |
| `/founder-experience` | "Introducing Fx" plate | V `weight` "Introducing Fx…". R on the pillars. H: Fx plate over "The Founder Deserves…" |
| `/global-impact` | Goals → clients seam | V `words` "The future of how products get built." H: clients plate over the goals |
| `/industries` | Rows → first project | H: first-project plate over the rows |
| `/industries/[slug]` | "Before you call" | V `words` "Before you call". H: the desk plate over "Where the work gets stuck" |
| `/manifesto` | The mission statement arrived like any line | V `weight` on the mission (rattle kept). H: the promise (patina, CastType) over the beliefs |
| `/non-tech-founders` | Results plate seam | V `words` "Built for Non-Tech Founders". H: results plate over "Tech, Made Simple" |
| `/offerings` | Offerings → process seam, rows inert | R on offerings A–G. V `chars` "Who We Build For". H: the process plate (sticky track unchanged) over the offerings |
| `/our-products` | "What each product covers" | V `words`. No handoff (the opening is short and holds a scene) |
| `/our-space` | The planet page is approved as quiet | System treatments only |
| `/privacy`, `/terms` | Legal reading | Drawn underlines only |
| `/scaleups`, `/smb`, `/startups` | Plates arrive as boxes | V `words` on one later heading each. H: the carbon plate over the section before it |
| `/what-its-like` | "You're Never Alone" | V `chars`. H: the day plate over the week |
| `/why-codenicely` | Raipur story → celebrations seam | V `chars` "Our Philosophy". H: celebrations over the Raipur story |
| Location pages (4) | "Products we have built" plate | V `chars` "Frequently asked questions". H: products plate over "Working with us…" |

### Why so many handoffs

One per page at most, at the page's chapter change (usually into its carbon plate). Pages differ by voice, rows and their own approved devices, not by the handoff. Quiet pages (contact, FAQ, legal, Our Space, our products) have none.

## 5. Final art-direction test (applied per page)

- Does the typography have a personality, and does the voice fit the heading's length?
- Is the description set as carefully as the heading (lead lines)?
- Does the next chapter arrive *over* the last, or just after it?
- Is there one thing that rewards a pointer (rows, links, rattle, scenes)?
- Is every movement finished before the reader needs the text?
- Does the business information still read first?

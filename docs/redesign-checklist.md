# Portfolio V10 redesign checklist

Active branch: `redesign/portfolio-final-v10`

## Final polish and commit verification

- Opening runs before paint, uses stable mobile viewport units, records session completion after the sweep, and safely cleans up interrupted mounts; reduced motion skips the overlay.
- Footer letters use damped inertia without gravity, retain their settled position, remain visible outside the wordmark, respect page bounds and native vertical touch scrolling, and retain reset behavior.
- Phone contact form uses compact spacing and a 92px textarea, readable 16px inputs and a 44px submit target; desktop rules and Brevo behavior are unchanged.
- Final focused desktop/mobile production verification: **10 passed**, including genuine touch input, session/reduced-motion loading checks and mocked contact outcomes. TypeScript, ESLint and production build passed.

## Targeted final refinements

- Removed the Canvas engine's hard-edged text-region attenuation and footer-only intensity reduction; shared head/tail motion and pointer handoff retained.
- Added measured intro/principles scroll stages: full usable intro viewport, fill after arrival, reversible stationary holds, and natural tall/short/reduced-motion fallbacks. Selected Projects and Experience composition remains unchanged.
- Fixed the malformed capability active class using complete class strings (formatter-safe); original fill/icon/description CSS now applies, with exclusive hover and collapsible touch behavior.
- Added coordinated portrait and copy clipping/movement; retained existing image and text.
- Desktop footer fits one full viewport with the copyright/reset row visible; removed framework credit. Phone footer remains content-sized.
- Focused production browser checks: 14 final desktop/phone regressions passed (including approved projects, experience and mocked contact outcomes); 3 tablet checks passed. The preceding 10-check motion/refinement run also passed. Captured only six About/footer views. Lint, TypeScript, formatting and production build passed. Existing preview on port 3000 was left running; checks used isolated port 3107.

## Phase 0 — protect the existing website

- [x] Read the complete implementation handoff.
- [x] Read the complete reference HTML, CSS cascade, DOM and JavaScript.
- [x] Confirmed the starting branch was `main`; created the isolated redesign branch.
- [x] Preserved the supplied untracked reference files and image assets.
- [x] Audited Next.js, package manager, routes, metadata, résumé and contact flow.
- [x] Confirmed `.env*` remains ignored and `.env.example` contains safe placeholders.
- [x] Inventoried project, approach, portrait and résumé assets.
- [x] Recorded baseline TypeScript, lint, formatting, build and Playwright results.
- [x] Capture aligned reference/current baseline screenshots and motion states.

Baseline results:

- TypeScript: pass
- ESLint: pass
- Prettier: reference/handoff excluded to preserve authoritative source bytes
- Production build: pass
- Playwright: 127 passed, 5 skipped, 1 baseline tablet image-load timeout

## Phase 1 — faithful design port

- [x] Port canonical section order and semantic hierarchy.
- [x] Port the approved `ym.` SVG logo and adaptive navigation structure.
- [x] Port palette, typography, spacing, media geometry and responsive cascade.
- [x] Port Hero, Introduction and Three Principles composition.
- [x] Port Selected Projects editorial desktop and stacked responsive composition.
- [x] Port six Technical Capabilities rows.
- [x] Port About, Experience, Contact and editorial Footer composition.
- [x] Preserve accessible dialogs, résumé links and real contact functionality.
- [x] Preserve metadata, canonical domain, JSON-LD, sitemap and robots.
- [x] Compare reference/implementation at all required Phase 1 widths.
- [x] Run Phase 1 verification and document discrepancies.

## Phase 2 — exact motion acceptance matrix

- [x] Opening loader and sweep.
- [x] Adaptive navbar palette transitions.
- [x] Hero rotating words.
- [x] Hero/footer comet canvas.
- [x] Sticky section overlap and radius flattening.
- [x] Intro word reveal.
- [x] Three Principles opposing/editorial motion.
- [x] Selected Work responsive card stack.
- [x] Capability hover/focus/tap states.
- [x] About and Experience reveals.
- [x] Accessible case study and recruiter dialogs.
- [x] Contact confirmed-success animation behavior.
- [x] Footer draggable wordmark physics/reset.

Continuation was authorized on 21 December 2026. All matrix features have been ported; see the evidence and limitations below.

## Phase 3 — assets, content and backend

- [x] Real project screenshots with phone art direction, supplied portrait and three approach photographs.
- [x] Brevo validation/API, canonical SEO/GEO, résumé and authoritative employment data preserved.
- [x] Removed 19 obsolete components after tracing all App Router imports.

## Phase 4 — final regression and production checks

- [x] Chromium reference/implementation section captures at 320, 375, 390, 430, 768, 820, 1024, 1280, 1440 and 1920 widths.
- [x] Opening, roll, Canvas, adaptive navbar, footer drag/reset and reduced-motion browser regressions.
- [x] Existing contact validation, mocked delivery outcomes, payload escaping, crawler endpoints, PDF and identity schema coverage retained.
- [x] ESLint, Prettier, TypeScript and production build.
- [x] Client output scan: populated Brevo API key absent; .env ignored.
- [ ] Safari/WebKit device validation: browser runtime is not installed here.
- [ ] Real-device browser-toolbar and zoom review; desktop emulation does not certify physical-device behavior.

## Motion implementation and evidence

| Requirement                                  | Implementation                                                                 | Evidence                                                                           |
| -------------------------------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Once-per-session logo/lime opening           | PortfolioMotion.tsx layout effect; globals.css ymSweep/ymSweepMobile/ymContent | final-polish.spec.ts visible opening, session completion and reduced-motion checks |
| Adaptive navbar/menu                         | SiteHeader.tsx; reference-motion.js update()                                   | Palette assertions, menu/Escape/focus coverage                                     |
| Rolling hero words                           | HeroSection.tsx roll-track; reference-motion.js frame()                        | Track transform changes in normal mode                                             |
| Shared Canvas comet                          | reference-motion.js flight/closestPhase/advance/paint                          | Nonempty live Canvas, pointer change, rendered captures                            |
| Sticky scene/radius system                   | globals.css; reference-motion.js layout/update                                 | Responsive captures and adaptive surface checks                                    |
| Intro word fill                              | IntroPrinciples.tsx server-rendered spans; reference-motion.js update          | Rendered section captures; source math retained                                    |
| Opposing headings/editorial composition      | IntroPrinciples.tsx; reference-motion.js update                                | Rendered captures and source math retained                                         |
| Responsive project/principle stacks          | reference-motion.js measureStacks/updateStack; globals.css                     | Responsive browser tests; reference geometry captures                              |
| Six capability rows                          | CapabilitiesSection.tsx; CapabilityIcon.tsx                                    | Touch/keyboard expansion and collapse tests; original SVG icons                    |
| Portrait/experience reveals and growing line | AboutExperience.tsx; reference-motion.js update                                | Verified content tests and section captures                                        |
| Native accessible dialogs                    | ProjectsSection.tsx; SiteHeader.tsx                                            | Modal centering, Escape, focus restoration and real links                          |
| Live contact and confirmed success           | ContactForm.tsx; SuccessSignal.tsx                                             | Mocked 200/502, invalid input, missing configuration; original Lottie recolored    |
| Footer drag/physics/reset                    | ContactFooter.tsx; reference-motion.js damped physics/reset                    | final-polish.spec.ts mouse/touch settling, retained displacement and reset         |

The native reference motion module is a separate JavaScript source port with a typed declaration; content, App Router and interaction components remain TypeScript. Event listeners use an AbortController; RAF/timeouts are tracked and cancelled; observers disconnect on unmount. React owns dialog/form/capability state. No extra animation library was added.

## Evidence and handoff

- Full production Chromium run: **146 passed, 8 skipped** across seven viewport profiles, including the final visual capture test. The skips are two viewport-inapplicable interactions and six duplicate visual capture jobs (the complete visual matrix runs once).
- Captured **220 screenshots** covering every section, recruiter dialogs, eleven viewport/orientation sizes and 125% zoom in `test-results/visual-aligned-reference-and-implementation-visual-evidence-desktop-1440/`.
- Final resize and JavaScript-disabled regressions: **14 passed** against the final production build. Desktop resize closes an open mobile menu and releases its scroll lock; no-JavaScript reading uses a normal-flow fallback.
- Visual review corrected the skip-link's 24px layout offset and Tailwind line metrics. Supplied approach filenames were mislabeled; the image mapping now correctly shows planning, laptop and server under Think, Build and Ship respectively.
- Screenshot files: /tmp/portfolio-v10-baseline/reference/ and /tmp/portfolio-v10-baseline/implementation-phase-1/ (historical output folder name; script now captures the continued implementation).
- Reproduce visual captures with npm run build, npm start, then node scripts/capture-design-baseline.mjs in another terminal.
- Reproduce regressions with npm run test:e2e. The test server clears email-provider configuration; no real email is sent.
- Preview locally with npm run dev. Work remains on redesign/portfolio-final-v10. No push, merge, DNS change or deployment.
- Removed obsolete UI files are recoverable from Git. Required configuration, tests, data, source reference and assets remain.

## Personal details still requiring confirmation

- Education remains omitted because profileData.education is null; the prototype's degree/university/year claims are not independently verified.
- Arch Technologies uses November 2025–January 2026 from typed data; February in the prototype is a known carryover.
- The public email address remains omitted because profileData.email is null. LinkedIn and the working contact form provide contact access.
- Real project titles, links, contributions and status remain sourced from data/projects.ts. No metrics were invented.

These checks establish working Chromium behavior and a source-faithful visual port. They do not assert an exact pixel-diff score, a Lighthouse score or Safari certification.

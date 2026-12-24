# Yasir Marwat portfolio — exact V10 implementation handoff

## Role and goal

Act as a senior Next.js/TypeScript frontend engineer, creative developer, and meticulous UI QA engineer. Retrofit my existing production portfolio so that it matches the approved **`reference/portfolio-final.html`** interaction and visual design, on desktop, tablet, and mobile. This is a fidelity migration, not a creative redesign.

The HTML is the canonical executable design specification: inspect its actual DOM, SVG logo, CSS cascade, responsive rules, and JavaScript. It is not a production page, an iframe to embed, or a loose design inspiration. Match the reference before making necessary framework, accessibility, or performance adaptations. Preserve established live functionality and SEO. Use my existing real project assets and profile data.

Do not do another automatic redesign, including with the unslop skill. If installed, use unslop for a final audit only; do not allow it to change approved composition, motion, typography, palette, or layout.

## Phase 0 — protect the existing website

1. Inspect `git status`, branch, package manager/lockfile, Next.js version, existing app/components/data/public folders, middleware/proxy, metadata and routes. Read repository instructions if present.
2. Record a baseline of current production-oriented checks and screenshots before edits. Preserve any unrelated uncommitted work: never reset, clean, discard, or overwrite it.
3. Work on an isolated redesign branch. Do not push to main, publish, or merge. Do not change existing DNS, domain settings or provider configuration.
4. Inventory existing APIs, résumé behavior, profile/experience/project data, contact validation, Brevo send integration, deployed routes, and environment variables. Do not expose or log secrets. Preserve `.env` ignore rules and existing safe environment examples.
5. Read the final HTML completely, including the accumulated responsive cascade and script. Run the HTML reference locally (static server) and view it in Playwright at the same dimensions as the Next.js page. Establish reference screenshots and scroll-state captures for every section, including animations rather than only the resting layout.

## Phase 1 — port the reference design, faithfully

- Keep Next.js App Router, TypeScript, typed content, existing package manager, Server Components for static content and data, and lean Client Components/hooks for motion and interaction. Do not paste the entire HTML into an iframe or one opaque component.
- Port the visible DOM order, hierarchy, CSS tokens, spacing, typography, layouts, media geometry, breakpoints, SVG shapes, and computed responsive cascade. Do not replace reference animations with generic fade-ups. Keep the reference look at 320, 375, 390, 430, 768, 820, 1024, 1280 and 1440px. Preserve the original desktop design at widths above 1024px and phone treatment at 700px and below.
- Extract reusable components from the reference; keep the layout's stacking and clipping relationships unchanged when doing so. Reuse source code/math for motion and make it lifecycle-safe in React. Use existing GSAP/ScrollTrigger/Lenis only where necessary and compatible with faithful behavior; the reference uses native scrolling and Canvas/requestAnimationFrame, so prefer directly porting it. Do not add redundant animation libraries or transform the scroll container in a way that breaks CSS sticky.
- Match the palette exactly: ink #101512; paper #F5F4EF; sage #E6EADF; accent #B9EF75; deep green #43682B. Match the effective reference typography; use a properly self-hosted font/config where needed, comparing actual text metrics against the reference rather than guessing. Keep editorial asymmetry, intentional spacing, consistent image corners, and the approved section composition.
- Visible brand is **Yasir Marwat**. Header contains only the approved inline ym. SVG logo, not a second wordmark/name. Keep the role as Full-Stack Engineer, backend-leaning. Use the same logo for favicon/brand assets. Retain Muhammad Yasir as the verified alternate name in structured data/metadata and the existing résumé filename. Do not rewrite the official résumé.
- Preserve authoritative existing personal/project/employment data. Do not invent dates, seniority, employers, achievements or metrics. Use the verified dates already in my repository/résumé; if conflicting, report the conflict instead of silently overwriting. V10's February 2026 Arch Technologies end date was a prototype carryover and must be verified against existing authoritative data.
- Match the section order: Hero → Introduction → Three Principles → Selected Projects → Technical Capabilities → About → Experience → Contact → Footer.
- Do not reintroduce tutorials, code samples, scalability labs, instructional diagrams, fake stats, surplus sections, generic gradients/glows, repeated explanations, or a chatbot.

## Phase 2 — exact motion acceptance matrix (none may be dropped)

| Reference feature and source | Required production behavior |
|---|---|
| Opening animation: `.loader`, `.sweep`, logo, `ymSweep`, `ymLogoOut`, `ymContent`, `opening()` | Preserve the initial dark/logo and lime curved sweep, timing and ordered hero content entrance. Once per session, not on every navigation or refresh within the session. No deadlock or overlay when reduced motion is on or JS fails. |
| Adaptive navbar: `.nav`, `update()`, `motion-nav` | Colors reflect current section, including contrast of logo/CTA. On mobile the menu is opaque, touch-friendly, scroll-locked and keyboard accessible; Escape closes and focus returns. No brand name beside the logo. |
| Hero rotating words: `.roll`, `.roll-track`, `frame()` | Preserve the actual rolling headline, cadence, typography and stable reserved space. Do not replace it with typing, jumping text, or unrelated animation. Static accessible headline and reduced-motion fallback. |
| Hero and footer Canvas: `.motion`, `flight()`, `closestPhase()`, `advance()`, `paint()`, `visible()`, `frame()` | Port the fixed halftone grid, luminous moving comet head, tapered tail, idle flight path, continuous eased handoff to pointer tracking, and smooth return after inactivity. No random particles, glow blobs or separate trails. Keep the quieter text area, shared engine, touch-friendly behavior and footer equivalent. Bound DPR/frame work, pause offscreen/hidden and use a static fallback under reduced motion. |
| Section overlap: `.scene`, `layout()`, `update()`, `--pin`, `--radius`, `viewportHeight()` | Incoming section slides from below over previous sticky surface; previous section stays stationary when appropriate. Rounded incoming top edge gradually flattens only as it reaches the navbar; no visible gaps, background seams, sudden jumps or destructive global smooth-scroll transforms. Reversible on scroll up. Keep normal scrolling on short landscape/reduced-motion layouts. |
| Intro statement: `statement`, word/spans reveal | Keep the scroll-synchronized word-color fill; copy stays available in initial HTML. No artificial blank screen. |
| Three principles: `.opposed`, `.right`, `.left`, `.editorial`, `.three`, `p()`, `ease()` | Opposing oversized headings move from right/left, subcopy settles, all three desktop images and their descriptions rise together as a composition. On mobile use reference stack behavior. Preserve image dimensions, crop-safe framing and timing. |
| Selected work: `.projects`, `.project`, `.cover`, `.projectmeta`, `measureStacks()`, `updateStack()` | Desktop two-column editorial arrangement with four equal media footprints and fifth CodeLoop as a full-width split layout. On phones/tablets, scroll stacking (not a carousel): cards cover previous cards, progress follows the top card, final card settles before transition to capabilities. Preserve sticky ancestors, `overflow:clip` instead of creating nested scroll containers, computed tail distance, equal corners, and non-sticky fallbacks for short/oversize/reduced-motion viewports. Scroll backwards reverses. Every case-study action stays operable with touch/keyboard. |
| Capabilities: `.caprow`, `.capicon`, `.detail`, active state | Keep six categories, original icon styling, fill/highlight and expanding descriptions. Tech names remain visible. Desktop hover/focus opens only one; touch taps can open/close any row, including closing all; avoid synthetic-hover flicker. Use real buttons, aria-expanded/controls, and accessible names. |
| About and experience | Preserve portrait composition, education line (if accurately present), `.aboutgrid` reveal, time-based experience rows and `.expline` growth. Correct layout on phone/tablet; no accidental dead space or exaggerated claims. |
| Dialogs: case study and recruiter overview | Native accessible modal behavior, centered desktop, readable mobile, focus trap, Escape, outside dismissal, restore focus, background scroll lock, no overflow. Case studies preserve real content and real links; recruiter view has fast access to résumé, experience, projects, GitHub and LinkedIn. |
| Contact | Preserve reference two-column desktop and single-column mobile layout, centered Send message/action status. Keep existing real Brevo flow, validation, pending/error/success behavior, and existing recolored success animation only after confirmed server success; never port demo-only form submission/no-network behavior. |
| Footer interaction: `.wordmark`, `.letter`, physics and reset | Keep full-height editorial footer, responsive organization, draggable letters with restrained physics and reset/auto-reset when leaving. Native vertical touch scrolling remains available. Remove Replay opening UI. Footer Canvas runs the same continuous comet design. |

All animation logic must use correct cleanup (RAF, observers, resize, pointer and scroll listeners); no parallel animation loops, hydration mismatch, measurement from the server, memory leaks, or duplicate events after route navigation. Preserve first paint and usable core content even if animation fails. Intro/case data and capability text must exist as semantic HTML rather than being constructed only after interaction.

## Phase 3 — real assets, content and backend

### Assets

- Existing project image filenames and extensions are already in my repo. Inspect the real tree instead of guessing or moving it. Map each web and mobile image to its correct project via the reference's `data-image-slot`: inflow, social, auto, uni, code. Use responsive art direction (real web screenshot on desktop, real mobile screenshot on phone) without stretching or cropping out key UI. Use fixed aspect-ratio media containers, object-fit or device composition as appropriate, optimized local images, real alt text and explicit dimensions. Preserve the reference's outer geometry even when the media changes. No mock dashboards, fabricated screenshots, stock project UI, or placeholder images in production.
- Use my supplied portrait in the actual folder I create, ideally `public/profile/yasir-marwat.webp`. Preserve its face and natural crop; use the right position for responsive cropping.
- For the three editorial photography images, use the supplied generated assets if present: `public/approach/think-in-systems.webp`, `build-with-purpose.webp`, `ship-with-confidence.webp` (actual PNG/JPG accepted, inspect extensions, optionally convert losslessly/with visual verification to optimized WebP). Use the three photos in order and retain existing captions and animation. Keep the same media radius/3:2 desktop ratio/4:3 mobile ratio from the reference; central safe crop and consistent exposure. Do not substitute emojis or icon grids.
- If these three photos are absent, generate using an authorized image-generation capability with the brief in the appendix. If no image generator is available, retain reference illustrations for local preview and report the missing assets rather than inventing downloaded paths.
- Preserve `public/muhammad_yasir.pdf` and all existing résumé CTAs/redirect behavior.

### Five real projects

Use current typed data, existing content and supplied images rather than the prototype's artificial cover art. Reference links:
- InflowAPM — https://inflowapm.vercel.app/
- Socially AI — https://socially-aii.netlify.app/ (beta, as verified)
- AutoCore — https://autocorestore.netlify.app/ (side project, sample catalog, Stripe test mode)
- UniBro — https://unibro-web.vercel.app/
- CodeLoop UK — https://codeloop.uk/ (Hostinger)

Only use verified repository links, contributions, status and metrics. Do not claim sole ownership of team work. Keep the real project pages/routes if already present, and preserve their SEO/links even if reference uses modals for the visual quick view.

### Existing working functionality (do not break or replace)

- Brevo server-only contact integration, existing API route, server-side input validation, required environment keys, verified sender, visitor Reply-To, timeouts, rate limiting if present, correct 4xx/5xx handling, error recovery and success animation. Do not make real email submissions during automated tests; mock provider and verify response-driven UI.
- Production canonical origin remains `https://www.yasirmarwat.site/` unless existing authoritative configuration differs; do not recreate apex/www redirect conflicts.
- Existing robots, sitemap, metadataBase, canonical, OG/Twitter images, Person/ProfilePage JSON-LD and proper alternateName. Preserve indexing on production. **The reference HTML's noindex tag is intentional for a prototype; never copy it to production.** Keep raw server-rendered meaningful content and truthful schema. Retain valid path-specific metadata/sitemap entries for existing indexable routes.
- Existing résumé, contact, profile links, any project links and external links, keyboard behavior, and privacy/security boundaries.
- Remove obsolete old UI/unused components only after confirming every route/reference is preserved; do not remove AGENTS.md, CI, env examples, config, tests or assets indiscriminately.

## Phase 4 — visual regression, interaction and production checks

Do not call this complete merely because the build succeeds. Compare actual reference and implementation in real Chromium and, where available, Safari/WebKit on touch-oriented profiles.

1. Capture aligned reference and implementation screenshots at 320×568, 375×812, 390×844, 430×932, 768×1024, 820×1180, 1024×768, 1440×900 and 1920×1080 (plus landscape). Capture hero, each section, project stack states, navbar during palette changes, modal, contact and footer. Stabilize animation phase for visual comparisons only; separately test motion in normal mode. Ignore deliberate differences due to real images/content and approved accessibility changes. Correct all unintentional discrepancies (type metrics, gap, colors, positions, clipping, scroll spacing, card geometry).
2. Verify the opening sequence, hero word rotation and comet idle→pointer→idle, section overlap/round-to-flat at nav, backward scroll, synchronized editorial motion, stack count/last-card settle and next-section handoff, capability exclusive hover/tap/collapse, mobile navigation, recruiter and project modal links/focus, experience line, footer idle/drag/reset, contact mocked outcomes and actual résumé route. Verify reduced-motion, touch, keyboard tab/escape, resizing/orientation change, browser toolbar height changes, zoom and no horizontal overflow.
3. Run existing lint, formatter, TypeScript, unit/integration tests, production Next.js build and Playwright against built production server. Keep existing coverage, adapt selectors deliberately, add regressions for each major interaction. Look for errors/warnings and hydration mismatches in browser console. Check performance/accessibility and compare to baseline, not arbitrary numbers. Avoid layout shifts from images/fonts.
4. Verify production-configured canonical, actual `/robots.txt`, `/sitemap.xml`, raw HTML structured data, redirects, PDF response, contact route behavior, public asset responses, and no secret values in tracked output/client bundles. No unverified real contact send.
5. If browser tooling is unavailable, state that explicitly; do not fabricate screenshots, Lighthouse scores or test counts. Do not claim exact pixel parity until actual rendered review.
6. Leave changes in the redesign branch and report a checklist mapping each row in the motion matrix to implementation files and actual verification evidence. Provide preview instructions and any unresolved items. Do not deploy to production, push main or merge until I approve.

## Appendix — coordinated editorial photography brief

Generate three independent, photorealistic editorial images, same cohesive campaign. Landscape 3:2 master, preferably 1536×1024 or higher, crop-safe for centered 4:3 on phones. Use soft side daylight, desaturated sage/olive green, off-white paper and charcoal materials, restrained contrast, subtle analog grain, premium product/editorial photography, tactile objects, and real-world scale. Keep principal subject within central ~70% width and height. No text overlays, logos, unreadable generated code, neon, glowing AI graphics, decorative UI, or collages. Each file must stand alone. Avoid implying screenshots of my projects.

1. **Think in systems** — top-down/oblique studio shot of a thoughtful software planning workspace. Off-white architectural tracing sheets, sparse abstract system relationships drawn on paper, a graphite pencil, dark olive notebook, pale sage desk. Clean composition with tangible paper texture.
2. **Build with purpose** — editorial oblique shot of a beautifully composed real laptop on a pale neutral desk beside a muted green notebook; screen shows a restrained abstract interface layout, no identifiable application, no readable text, no fabricated product claims. Hands optional; focus on thoughtful product craftsmanship.
3. **Ship with confidence** — editorial shot of a compact matte charcoal server/networking device and a simple organized work area, soft lateral light, tidy cables and restrained sage backdrop. Real equipment, no glowing data streams; evoke reliable delivery and production engineering.

Use real project screenshots only in Selected Work. The three editorial photos are conceptual visual storytelling, not proof of client work.

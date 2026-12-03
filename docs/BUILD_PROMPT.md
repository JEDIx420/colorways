# Execute this brief: Colorways — The Living Book

**Decision date:** 3 December 2026. **Repository:** <https://github.com/JEDIx420/colorways>.

You are the implementation agent. Build the complete first release described here. Make ordinary implementation decisions, verify the result, and deliver working software. Do not stop after generating a plan, scaffolding a project, or reproducing four sample palettes.

## 1. The product and the approved direction

Colorways is a simple, beautifully made interactive guide to the colour combinations associated with Sanzo Wada's _A Dictionary of Color Combinations_. It should be enjoyable for a curious visitor with no design vocabulary and useful to someone collecting colours for a project.

The owner reviewed three interactive concepts and selected **The Living Book**. Its identifying features are an open physical-looking spread, generous editorial type, paper edges and a shaded gutter, original geometric colour compositions, real numbered combinations, and brief observations. The owner specifically requested a special hover/click moment that makes the palettes feel alive.

Open `references/living-book/index.html` locally before implementation. Preserve that design's identity while improving it substantially for production. It is an approved direction, not a finished component library: its small labels, limited motion, four sample states and fixed demo geometry need refinement.

The intended visitor sequence is: **arrive at an inviting open spread → notice and touch a palette → look closer → turn a page or explore the index → keep or share a discovery**. The book should be immediately usable. A cover can appear as an optional return-to-cover moment, but an obligatory opening animation must not delay first use.

### First-release scope

- All 348 combinations, all 159 named colours, and their true source relationships.
- A fully responsive reading experience, meaningful page turns, and a palette “Look closer” view.
- Visual index; search by palette number, colour name or HEX; filters for two, three and four colours.
- A small set of curated editorial entry points and a deterministic “Today's palette”.
- Local bookmarks; stable palette links; explicit HEX/RGB copy actions and useful palette exports.
- Brief source-backed historical context, an About/credits view, and source/licence transparency.

Keep the first release focused. Accounts, a database, a CMS, paid APIs, runtime AI, image upload analysis, social feeds, an infinite generative palette tool and a separate design dashboard are not required. Do not add them as dependencies for finishing this brief.

## 2. Start safely from the laptop folder

Inspect the current directory before changing it. If empty, clone the repository into it. If it contains unrelated work, clone into a new `colorways` directory. If it is already this repository, inspect its branch, remote and working tree and preserve existing work.

```sh
git clone https://github.com/JEDIx420/colorways.git .
git switch -c feat/living-book
```

These commands describe the empty-folder case only. If the branch exists, inspect and reuse it or choose a clearly named continuation. Never reset or delete files merely to make setup easier.

Check the available Git, Node and package-manager versions before scaffolding. Select a currently supported Node LTS compatible with the chosen tools and pin it in the repository. The reference validator uses only Python 3's standard library. Use `python3`, a verified Python 3 `python`, or Windows `py -3`. If no Python 3 interpreter is available, implement an equivalent validation script with Node's built-in `fs` and `crypto`, following every check in `scripts/validate_palette_data.py`: exact byte hashes and source Git blob, expected counts, schema, IDs, names, HEX/RGB values, source membership and normalized ordering. Run it before relying on the data; retain the original validator and record the alternative. Do not change the source data, expected hashes or checks to make validation pass. `.gitattributes` preserves the immutable files across Git newline settings.

Read `AGENTS.md`, this file, `WEB_STANDARDS.md`, `ACCEPTANCE_CHECKLIST.md`, and the reference READMEs. Run `python3 scripts/validate_palette_data.py` or the verified equivalent described above. Inspect the approved HTML in a browser. This source package is already in the repo; do not ask the owner to upload the palette files again.

Scaffold the app in the repository root while preserving `docs/`, `references/`, `scripts/` and the instructions. A starter that refuses a non-empty folder can be generated in a disposable sibling folder and its relevant files copied in deliberately; do not overwrite the repo to satisfy the generator.

## 3. Use current web guidance deliberately

Use a relevant installed frontend-design, accessibility or browser-testing skill if one is actually available. Read it and apply only what serves this product. The project must remain understandable and runnable without ChatGPT-specific runtimes or a particular agent skill installation.

Consult the official [Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance) and its [maintained source](https://github.com/GoogleChrome/modern-web-guidance). Search for the concrete capabilities before choosing dependencies. For example, the official CLI supports focused requests such as:

```sh
npx -y modern-web-guidance@latest search "responsive component layout"
npx -y modern-web-guidance@latest search "animate dialog opening"
npx -y modern-web-guidance@latest search "same document transitions"
```

Retrieve relevant **actual IDs returned by search**, using the documented `retrieve` command. Read the applicable layout, interaction, accessibility, colour and performance guidance. Record the date and guidance/tool version used in the implementation report. There is no need to install global agent configuration. If the runner or network is unavailable, use the linked official guidance and MDN/W3C sources directly and document that fact. Do not let an optional skill installer block the whole build.

Prefer broadly available platform features for essential behavior. Use newer features as progressive enhancements with a straightforward functioning fallback. In particular, same-document View Transitions can improve the palette expansion, but the app must still navigate, open, close, copy and browse when that API is absent. Avoid experimental framework APIs as a requirement.

`WEB_STANDARDS.md` translates the current source material into project-specific checks. It is a compatibility and quality contract, not a mandate to use every new CSS feature.

## 4. Art direction: make a believable, premium object

### Composition

Use the book as the dominant visual object. A quiet wordmark and compact navigation sit above it. The left page carries the combination identity, a compelling editorial heading and one short field note. The right page carries an original composition and the exact named swatches. Previous/next controls, the reading position and a bookmark affordance belong naturally to the book.

Use a carefully proportioned spread, a narrow shaded gutter, subtle stacked page edges and restrained paper depth. Treat shading as a material cue, not a large floating-card effect. Avoid thick rounded dashboard containers, badge clusters, fake metrics, marketing feature grids, oversized shadows and excessive glass blur.

The index is a secondary discovery surface, not the initial landing screen. It can be a nicely designed fold-out sheet or drawer. Put source and book credits where a visitor will notice them without occupying the composition.

### Typography and spacing

Use an expressive, readable serif for the large editorial text and a quiet sans serif for controls. **Newsreader + Inter** is the preferred starting pairing; Georgia/system sans are reliable fallbacks. Self-host only the needed font styles and include their upstream licences. Verify the chosen fonts' distribution and licence before adding them. Do not load fonts from third-party services at runtime.

Begin with these design tokens, then tune with real rendered content:

| Element | Starting direction |
| --- | --- |
| Editorial heading | Fluid 40–72px equivalent, serif, comfortable line breaks, roughly 0.98–1.1 line height |
| Body / field note | 16–18px equivalent, 1.5–1.65 line height, usually 28–42 characters per line |
| Controls / regular labels | At least 14px equivalent, generally 16px on touch devices |
| Secondary metadata | 12–13px equivalent; do not make essential colour names or codes tiny |
| Page padding | Fluid 24–56px on a spread; approximately 20–28px on a narrow single page |
| Rhythm | Consistent 4/8px-derived spacing, with larger deliberate editorial gaps |
| Content width | A composed book around 1000–1240px maximum, with comfortable surrounding space |

Use `rem`, `clamp()` and resilient line wrapping. Do not transform-scale a desktop spread down to fit a phone. Make long colour names, four-colour combinations and translated browser UI fit without clipping. The supplied prototype's 11px labels are specifically a production problem to fix.

### Material and colour

Start with warm paper near `#F9F6EE`, a soft neutral binding near `#E8E3D8`, and deep ink near `#172E3B`, adjusted as needed for verified text contrast. These are UI materials, separate from the palette data. A night appearance should preserve a readable paper surface within a darker surrounding desk; it must not alter the palette colours. Respect the system preference and offer a small explicit paper/night setting if needed, keeping it secondary.

The palette itself supplies the visual excitement. Keep swatches and exports opaque and exact: do not apply opacity, blend modes, colour filters or theme inversion to them. Use selected source colours as solid fills in the main artwork. Gutter and page shadows should fall on the paper, not change the sampled swatch values.

Use the authentic palette number as a useful reference. Do not invent historical page numbers. The reference's folio numbers may be used for navigation only when clearly separated from the original combination IDs.

## 5. Responsive layout is a design requirement

Design around available space and readable content, not device-name detection. Use Grid/Flex and component container queries where they simplify the book's behavior. Exact breakpoints can change after real inspection.

| Available width | Required composition |
| --- | --- |
| 320–599 CSS px | Single reading page; title, artwork, swatches and actions in a clear vertical sequence; usable without horizontal scrolling |
| 600–899 CSS px | Generous single page by default; a spread only where both pages retain comfortable type and control sizes |
| 900 CSS px and up | Open spread with the gutter and paper edges, bounded by a maximum width |
| Wide / ultrawide screens | Grow breathing room and composition modestly; do not stretch type or swatches across the whole monitor |
| Short landscape viewports | Natural page scrolling; no forced full-height composition that cuts off controls |

Use normal vertical scrolling. Do not hijack the wheel or touch scroll to force page changes. Page turning belongs to explicit controls, optional keyboard shortcuts, and optionally an intentional horizontal swipe with a button equivalent. A swipe must yield to vertical scrolling, browser edge navigation and pinch zoom. Omit it if it cannot be made reliable.

Use safe-area insets for bottom controls, readable input sizing, and `svh`/`dvh` only where appropriate with an ordinary layout fallback. Any sticky navigation must leave room for focused controls, large text and mobile keyboards. Do not hard-lock the body to a desktop height or disable user zoom.

## 6. The signature interaction: a palette becomes a page you can touch

Implement the following as one coherent interaction system, with a shared motion token set. Timing and displacement below are initial design targets, not fixed acceptance measurements.

| Trigger | Normal-motion response | Touch / keyboard / reduced-motion equivalent |
| --- | --- | --- |
| Pointer enters artwork | Paper lifts roughly 2–4px; shadow subtly tightens; two or three artwork shapes shift by no more than 4–8px; show a restrained “Look closer” cue | Keyboard focus reveals the cue and a clear focus ring; touch uses a visible action; reduced motion keeps the cue and static emphasis |
| Pointer leaves artwork | Return smoothly to rest over about 180–240ms | No stuck hover state after tapping or changing pages |
| Artwork activated | The composition expands into a “Look closer” specimen view, preserving visual continuity over roughly 280–420ms | Enter/Space and first tap do exactly the same action; reduced motion opens immediately without a large scaling transition |
| Colour swatch hovered/focused | Lift 1–2px or underline its label; indicate the corresponding artwork colour without dimming away essential information | All names and codes are already readable; focus uses visible styling; no information exists only in hover |
| Colour swatch activated | Open the same specimen view with that source colour selected; show a large true-colour patch, name, HEX/RGB and explicit copy actions | Same view on touch and keyboard; no long press required |
| Next/previous spread | A short directional paper-turn treatment, subtle gutter lighting and staged replacement of composition/content, about 350–500ms | No-content-loss immediate update with reduced motion; preserve focus on the navigation control |
| Bookmark / copy | Small tactile response and concise confirmation | Visible state and polite announcement; no celebratory animation or full-screen toast |

### Important interaction rules

The main artwork and its visible “Look closer” action must be accessible without nesting interactive elements. Use a properly named button or equivalent semantic pattern; separate the clickable swatches from that button. A user should understand what can be touched before moving a mouse.

Only enable pointer-responsive effects for appropriate input capabilities, such as `(hover: hover) and (pointer: fine)`. Apply coarse-pointer-safe focus/pressed states independently. Pointer movement must not trigger a React state update for every pixel; CSS or a bounded animation frame is sufficient. Avoid mouse-following cursors, autoplay parallax, device-tilt access, sound and perpetual animation.

The “Look closer” view is one reusable surface, not multiple nested modals. Prefer a native modal dialog with correct labels, a visible close button, Escape handling, initial focus and focus restoration. It can feel like an unfolded sheet on a wide screen and a large sheet on a phone. Do not rely on a backdrop click as the only exit. Prevent background interaction while modal and handle long content without trapping scrolling.

Animate the opening and closing if supported; preserve instant show/close behavior when an animation API or discrete CSS transition is unavailable. If using a view transition, capture an actual committed DOM update, use unique names, skip it for reduced motion and handle interrupted transitions. Test rather than assuming React rendering and snapshot capture line up.

Page changes must be robust under rapid repeated clicks, alternating next/previous, keyboard input and browser back. Application state is authoritative; a timer or `animationend` event must never be the only mechanism that unlocks controls or completes navigation. Cancel/finish obsolete animation or keep one latest requested target; do not accumulate a long queue of page turns. Clean up handlers, animations and temporary layers.

## 7. Anatomy and feature behavior

### Reading mode

The default first visit opens combination **176**, matching the selected study. A valid deep link takes priority. Provide visible next/previous controls, combination identity, palette size and position in the active collection. Keep source palette IDs distinct from position in a filtered collection.

Next and previous wrap within the current ordered collection, with an honest position indicator. A single-result collection disables both with a clear state. An empty index never presents a blank book: show a helpful empty state and a clear reset. Page-turn shortcuts must not run while typing in inputs, selecting text, or operating a modal. Announce the new palette once with a concise polite live region; do not read the entire page on every transition.

### Look closer

Show a larger original composition, exact colour names and HEX/RGB values, bookmark/share actions, and the source combination number. Selecting a swatch shows a larger solid patch and a useful route into the other source combinations using that colour. This is a membership lookup, not a claim that the other combinations are algorithmically ideal matches.

Copy only when the user activates an explicit copy control. Handle clipboard rejection with selectable text and an honest status. For sharing, copy the stable palette URL with a plain link fallback. Native sharing can be an optional enhancement when supported.

### Index

Use real small compositions/swatches and readable names/numbers in a visual index. Search must support case-insensitive source colour names, source aliases for display-normalized spelling, full HEX with or without `#`, and palette number. Specify and test how each matches; a colour-name/HEX search returns palettes containing that colour. Palette-size filters combine predictably with search. Provide a favourites-only option and result count with a useful empty state.

All 348 palettes must be reachable. Do not make a visually endless list that renders hundreds of animated artboards at once. Render lightweight thumbnails, use modest batches with an accessible “Load more” if useful, and retain the selected palette/filter context after closing the index. Avoid unnecessary virtualization for this small dataset unless measurement justifies it.

### Editorial discovery

Create roughly **12–24** thoughtfully curated palette entries with original titles and one- or two-sentence field notes. Start with the four approved sample IDs: 176, 227, 6 and 344. Add several small, explicitly editorial entry points such as “Soft light”, “Bold contrasts” and “After dark”. Every group must map to real combinations, and readers must always have access to the full numbered collection.

Do not invent a romantic anecdote for each of the 348 entries. For combinations without a curated note, use a dignified factual title such as “Colour study 028” and a short factual description of its named colours. This is complete content, not placeholder lorem ipsum. The UI must never imply an original Wada title where one was created by Colorways.

“Today's palette” is a deterministic rotation using the visitor's **local calendar date**, not `Math.random()` on render or UTC midnight accidentally. Define the mapping in a pure function and test date boundaries and timezone examples. Returning to the same local day gives the same combination. It is a daily selection from a historical collection, not a newly discovered or newly published Wada palette.

### Bookmarks and exports

Store a versioned set of bookmarked palette IDs and small presentation preferences locally. Validate data on read; handle unavailable storage, corrupt data and unknown IDs without crashing. Explain quietly that bookmarks stay in this browser. No account is required.

Implement palette JSON export and CSS custom-property copy. Also provide one useful downloadable SVG palette sheet with the exact HEX values, source number and attribution; PNG export is optional after the core is complete. The SVG is a generated design asset, not a copy of a printed plate. Verify exported files actually open and preserve names/values. Revoke temporary object URLs when appropriate.

## 8. Data fidelity and credible lore

`references/data/sanzo-wada-palettes.json` has `metadata`, `colors` and `palettes`. Read its real shape before typing an interface. Each normalized colour includes `id`, `name`, `hex`, `rgb`, `swatch` and `palette_ids`. Each palette includes `id`, `color_ids`, `hex` and `names`.

Keep the reference files immutable. Produce a typed application module or generated data in `src/data/` without editing the archival input. Preserve stable IDs, exact source names, HEX/RGB values, and membership links. Store any display spelling/capitalization aliases, titles, observations, groups and composition settings in a separate editorial file keyed by palette or colour ID.

The original source contains CMYK/Lab; the normalized file deliberately omits them. The source's Dull Violet Black has an out-of-range CMYK magenta value of 106, preserved and documented for fidelity. Do not silently “correct” it or offer print-accuracy claims. This product uses the supplied digital HEX/RGB approximations.

All exact swatch values and application palette IDs must agree with the input. Palette order in the JSON follows the upstream colour list; it does not establish the order or area proportions in a printed plate. Your composition is an adaptation. Keep every member of a selected palette visible in its artwork and swatches, including the fourth colour; use no foreign palette colour as if it were a member.

Develop a small family of approximately **six original SVG/CSS composition templates**, suitable for pairs, trios and quartets: circles and planes, framed rectangles, an arch, stepped blocks, bands and a quiet abstract horizon are good starting points. Derive the chosen template and layout deterministically from palette/editorial metadata. The image should feel curated and stable across renders, not like a random generator. Maintain colour labels as real DOM text and keep reading independent of an image/canvas.

### Historical content

Use the [publisher's Volume 1 description](https://en.seigensha.com/books/978-4-86152-247-5/) and [Volume 2 historical introduction](https://en.seigensha.com/books/978-4-86152-772-2/) for short source-linked notes. Verified starting points include Wada's work across art and costume/stage/film design; the colour association founded in 1927; the original collection published in 1933–1934; and the modern 2010 edition.

Four short interludes or margin notes are enough. Do not fabricate quotations, intentions, cultural symbolism, colour psychology claims, translations or original Japanese names. Clearly mark original prose/compositions as Colorways interpretations. Keep the product language welcoming and simple; technical codes should be available without dominating the reading experience.

Credit **Sanzo Wada** and the book visibly. Include Seigensha as the modern publisher in About, link to its book page, credit the digitization and corrections described in the upstream README, and preserve the included MIT notice with redistributed data. Avoid implying official endorsement. The provided reference package is sufficient; do not download or reproduce commercial book scans to build the site.

## 9. Technical architecture

### Default stack and setup

Use **Vite + React + strict TypeScript**, a normal package manager/lockfile, and plain CSS or CSS Modules. This is a bounded static application with local data and no server requirements. React documents [Vite as a from-scratch build option](https://react.dev/learn/build-a-react-app-from-scratch); use this consciously rather than adding a server framework without a requirement.

Choose a currently supported Node LTS compatible with the actual tool versions at implementation time. Pin it in `.nvmrc` or `.node-version` and document it; do not treat the lowest version mentioned in a compatibility guide as the recommended LTS. Use stable package releases and commit the lockfile. Recheck actual starter commands before running them.

Suggested production responsibilities:

- `src/data/`: validated input adapter, immutable colour/palette maps and separate editorial metadata.
- `src/components/book/`: book shell, spread, page navigation and material styling.
- `src/components/palette/`: artwork templates, named swatches and the look-closer view.
- `src/components/index/`: search, collection controls and lightweight previews.
- `src/lib/`: URL parsing, storage, daily selection, export and exact colour helpers.
- `src/styles/`: tokens, layout, interaction states, theme and reduced-motion rules.
- `tests/`: meaningful pure-function/component tests and representative browser flows.

These names are guidance, not permission to create unused abstractions. A small reducer/context or lifted state is enough; avoid a large state library unless a measured need arises. Avoid large UI kits and animation engines that replace the selected aesthetic. CSS transitions/animations and the Web Animations API should cover the required motion; add a dependency only after explaining a concrete benefit.

### State, navigation and persistence

Keep selected palette ID, active index query/filter, optional selected colour, overlay, bookmarks and appearance preferences explicit. Derive palette membership, swatch names and filtered order from validated data instead of duplicating them in state. Animation state must not become the source of truth for content.

Use shareable URLs that work on static GitHub Pages without rewrite rules, for example `/colorways/?palette=176` and `/colorways/?palette=176&view=detail&color=1`. Parse and validate every parameter, including whether the requested colour belongs to the selected palette. Unknown values produce a helpful safe state, not a crash. Do not use nested client paths that 404 on reload unless the hosting strategy explicitly supports them.

Support browser back/forward without recursive history updates. Opening/closing an overlay and arriving directly at a detail URL must both work; closing a directly opened detail must not unexpectedly navigate away from the site. Preserve meaningful state and restore focus. Test direct links, reloads, repeated selections and rapid actions.

### Baseline, performance and resilience

Load the finite dataset locally; no network request is needed to browse after the application has loaded. Do not advertise full offline availability without implementing and testing caching. A service worker/PWA is not required for this release.

Reserve artwork space and sensible font fallbacks to reduce layout shifts. Preload only a genuinely critical font asset; avoid downloading many weights. Keep source/reference files out of the production bundle unless needed. Use static SVG/CSS shapes instead of videos or large textures. Render one active spread and a small animation layer, not 348 full book pages.

Initial engineering budgets: aim for initial JavaScript under **180 KB gzip**, initial CSS under **40 KB gzip**, and a cold first-view transfer under **500 KB** including required fonts and palette data. These are project budgets, not standards or measured promises. Record actual sizes and justify a meaningful overage; reduce unnecessary dependencies before weakening the experience.

Use the current Core Web Vitals goals in `WEB_STANDARDS.md`. Lighthouse/lab scores are diagnostics, not proof of field performance. Exercise real interactions in a browser and inspect long tasks or expensive painting if the book is sluggish. Avoid animating layout dimensions on every frame and keep decorative work paused when hidden.

When JavaScript is disabled or cannot initialize, show an honest useful message with the book/source links rather than an empty screen. Include title/description, a favicon and an original static social preview. Do not claim each query-based palette has unique server-rendered social metadata unless actually implemented. Add a sensible error boundary, recoverable empty states and copy/storage fallbacks.

## 10. Accessibility and device quality

Target WCAG 2.2 AA for the interface and document the actual checks. Use the separate standards file for exact requirements and source distinctions. Essential text should meet 4.5:1 contrast, or the applicable large-text threshold, against its actual UI surface. Keep text on readable paper or a separate label area when a palette colour cannot support it. Never recolour the source swatch to make a label pass.

Use native controls, visible focus, meaningful names, landmarks and a coherent heading order. Do not expose duplicate copies of old/new content during transitions to assistive technology. Decorative shapes can be hidden from the accessibility tree; the composition should have a concise description of its palette.

Aim for at least **44×44 CSS px** standalone control targets, useful spacing, and complete touch operation. This is the product target, stronger than WCAG AA's minimum rule. Check keyboard, screen-reader basics, forced colours, 200% text enlargement and 320px reflow/400% zoom. No focus should disappear under a sticky control or modal edge.

Honor system reduced motion at first render and when it changes. Remove the large-scale page rotation, parallax and zoom; preserve every action with immediate feedback. Do not keep artificial waiting periods after disabling animation. Dark appearance may change the material/UI chrome only; swatches must remain correct.

“All devices” means resilient layout and equivalent functionality across relevant modern desktop, tablet and phone browsers, not an unverified promise about every browser ever made. Test the matrix in `ACCEPTANCE_CHECKLIST.md`, record exact engines/devices and distinguish emulation from actual hardware. Safari must receive specific attention. Missing browser capability is a reported verification gap, not a passed test.

## 11. Implementation phases — continue without routine approval stops

1. **Understand and bootstrap.** Read the reference, validate data, record tool/runtime choices, scaffold safely, and establish the app's typed data boundary. Commit a runnable foundation.
2. **Build the design foundation.** Implement tokens, typography, paper/gutter and responsive spread. Use IDs 176, 227, 6 and 344 to catch three-, two- and four-colour cases. Inspect desktop and phone before adding complexity; correct layout problems directly rather than asking the owner to restate the chosen design.
3. **Finish reading and motion.** Add all palettes, deterministic artwork, page navigation, selected swatches and the look-closer transition/dialog. Exercise rapid navigation, keyboard, reduced motion and touch early.
4. **Complete discovery and content.** Add the index/search/filters, curated groups, daily palette, sourced lore, credits, bookmarks, deep links and exports. Every visible control must work.
5. **Review as a product.** Inspect actual screenshots and interactions at representative sizes; fix typography, empty space, overflow, weak focus, awkward animation and clipped labels. If agent collaboration is available, have another agent review a working build independently rather than merely confirming the implementation's own assumptions.
6. **Verify and deliver.** Run the checks below, exercise the production preview with its deployment base path, update docs and produce a complete implementation report. Commit and push the branch and open a reviewable PR if available.

These are execution phases, not a sequence of permission requests. Finish the work already authorized. Only stop for a genuine missing credential, access restriction or consequential decision that cannot be resolved safely.

## 12. Verification, hosting preparation and final handoff

Use `ACCEPTANCE_CHECKLIST.md` as the final acceptance record. At minimum, the app should provide documented scripts equivalent to `dev`, `build`, `preview`, `typecheck`, `test`, `test:e2e` and `check:data`. Use the actual starter's TypeScript build configuration correctly; [Vite transpiles TypeScript without checking types](https://vite.dev/guide/features.html#typescript), so a production build by itself is not enough unless the build script explicitly includes the type checker.

Keep tests focused on real risks: data fidelity; URL and membership validation; day selection; corrupt/unavailable storage; export payloads; navigation and dialog focus; mobile overflow; reduced motion; missing optional APIs; and project-base asset URLs. Test palette coverage programmatically, and visually inspect representative extreme layouts instead of maintaining hundreds of redundant screenshots.

Prepare GitHub Pages deployment for this repository using the [current official Vite instructions](https://vite.dev/guide/static-deploy.html#github-pages). The project-site base is **`/colorways/`**, not `/`. Build `dist/`; use the correct base for local preview and asset URLs. Check a direct palette link and reload beneath that prefix. Do not hardcode an expected live URL as proof of deployment.

Add a maintainable Actions workflow for checks and a separate Pages deployment path for the default branch or explicit dispatch. Read current official Actions docs for versions/permissions rather than copying stale examples. PR checks must not deploy unreviewed changes. Do not embed tokens or secrets. Hosting activation/merging is separate unless the owner has explicitly requested it in the implementing session; once authorized, complete it and verify its returned URL.

Create `docs/IMPLEMENTATION_REPORT.md` with:

- What shipped, and any deliberate deviation from this brief with the reason.
- Tool/runtime versions, dependency choices and guidance consulted.
- Actual check commands and outcomes, including anything not run.
- Desktop, tablet and phone screenshots; short motion evidence if capture is available.
- Exact tested browsers/devices, reduced-motion/keyboard evidence, and source-data results.
- Bundle/asset sizes and honest lab measurements, with no invented field metrics.
- Commit/PR links, local run instructions, Pages configuration status, and a precise blocker if there is one.

Update the root README so another person can clone, install, run, test and build the app without relying on this conversation. Preserve the original brief/reference links. Deliver the finished implementation with screenshots and verification results. Do not call a static screenshot or the four-state reference a completed application.

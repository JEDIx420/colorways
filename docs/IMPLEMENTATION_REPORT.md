# Colorways on GitHub Pages

[Open the Living Book](https://jedix420.github.io/colorways/) · [Remix of 344](https://jedix420.github.io/colorways/?palette=344&art=5) · [Black specimen](https://jedix420.github.io/colorways/?palette=344&view=detail&color=159) · [Publishing history](https://github.com/JEDIx420/colorways/actions/workflows/pages.yml)

## Mobile header, appearance menu and page ruler · 4 December 2026

[Light menu on iPhone](screens/header/iphone-light.png) · [Dark menu on Pixel](screens/header/pixel-dark.png) · [Desktop](screens/header/desktop.png) · [Dragging the ruler](screens/header/drag.png) · [Local preview](../README.md#run-locally)

The logo and coffee link share the top line on phones. The navigation and appearance picker sit below. The custom menu shows three miniature editions of the current palette, with a check beside the active setting. It supports touch, arrow keys, initial letters, Home, End and Escape. The device setting, saved overrides, cross-tab updates and pre-paint colour scheme still work.

The ruler between Previous and Next now takes horizontal trackpad scrolling, Shift+wheel, tap, drag and native range keys. During a gesture it previews the destination number and inks. It turns the page on release or when horizontal scrolling settles. Back returns to the previous spread. The ruler follows active filters and disables itself when only one page remains. Vertical scrolling and zoom stay available.

### Verification

- Source validation, strict TypeScript, production build, 12 unit tests and 94 Playwright checks passed. The tests cover keyboard navigation, selected states, focus, dismissal, touch targets, dark-mode axe, gesture previews during cross-tab theme updates, history and filtered navigation.
- Tested both themes using native taps and drags in Safari on an iPhone 16e simulator running iOS 18.5. The final, slightly wider ruler and floating preview were checked in WebKit and Chromium browser automation. The header controls measured at least 44×44 CSS pixels. In short viewports with Safari’s bars visible, scrolling reveals the remaining swatches.
- Chromium Pixel 5, 10 and 10 Pro XL profiles passed portrait and landscape checks for both themes, rotation, horizontal drags and vertical scroll. The final drag preview showed all four destination colours and committed once, even with the native change event suppressed. Verified the coffee link destination and tap target without opening the external site. No Android OS emulator, physical phones or screen-reader speech were tested.
- Modern Web Guidance CLI 1.0.3 on Node 22 supplied the `menu`, `viewport-aware-dropdowns`, `form-factor-adaptation` and `slider` guides. The menu uses radio items and explicit focus management. The tick marks style a native range input. A local Chrome trace measured LCP 408 ms and CLS 0.00387 at 4× CPU slowdown. JS and CSS are 103.55 kB and 9.39 kB gzip.

## Logo replay and appearance · 4 December 2026

[Desktop in light](screens/appearance/1440-light.png) · [Desktop in dark](screens/appearance/1440-dark.png) · [Dark index](screens/appearance/1440-index.png) · [Still cover](screens/appearance/1440-cover.png) · [Tablet](screens/appearance/768-dark.png) · [Phone](screens/appearance/390-dark.png) · [Replay recording](screens/appearance/replay.mp4) · [Run locally](../README.md#run-locally)

Click, tap or keyboard-activate the wordmark to replay the cover. The book stays mounted and the address and navigation history stay unchanged. Focus returns to the wordmark. Automatic playback is still once per tab session. With reduced motion or forced colours, manual replay shows a still, fully opened fan with a Return to book control.

The header offers System, Light and Dark on desktop and mobile. The choice applies to the desk, paper, cover, dialogs and browser controls. Dark uses charcoal paper, warm text and coral accents. The original palette inks remain untouched. Saved Paper and Night preferences map to Light and Dark. The page reads the saved scheme before the app loads and listens for changes from other tabs. With blocked storage, manual choices last until reload.

Consulted the Modern Web Guidance 1.0.3 CLI on Node 22, retrieving `dark-mode-toggle`, `dark-mode`, `motion` and `natural-interactions`. The native select updates the colour scheme in the document head. Vite compiles the light and dark colour pairs into CSS custom properties and media queries.

### Desktop and browser verification

- Source checksums and memberships, strict TypeScript, production build, 12 unit tests and 79 Playwright checks passed. Tests include changing the system preference mid-session, explicit overrides, tab sync, reload before the app bundle arrives, preserved bookmarks and ink values, keyboard and touch replay, still covers and unchanged URLs.
- Inspected desktop at 1440×900, 1280×720 and 1024×768, tablet at 768×1024 and phones at 390×844 and 320×568. Chrome 158 keyboard type-ahead selected all three modes. At 400% native zoom, the return control originally overlapped the credit. Reserved space at short viewport heights and verified clear focus at 100%, 200% and 400%.
- Axe reported no WCAG A/AA violations in the dark book, selected specimen, cover, index, motion gallery and About. Desktop checks used Chrome or Chromium, Firefox 159 and WebKit 27.2. Phone and tablet testing used emulation. Physical devices, screen-reader speech and arrow keys inside the macOS native popup remain unverified.
- A local Chrome trace at 4× CPU slowdown measured first-view LCP of 284 ms and CLS of 0.00387. The JS and CSS bundles are 102.36 kB and 8.52 kB gzip. Field performance remains unmeasured.

## The first visit · 3 December 2026

[Desktop cover](screens/opening/desktop.png) · [Tablet](screens/opening/tablet.png) · [Phone](screens/opening/phone.png) · [Opening in motion](screens/opening/first-look.mp4) · [Local preview](../README.md#run-locally)

The fan now opens across the cover, followed by the requested palette or sheet. It runs for 3.1 seconds once per tab session and waits for a background tab to become visible. Tap the cover, press Escape or activate Skip to read immediately. Book controls stay inert until the cover clears. Reduced motion and forced colours go straight to the book. The Modern Web Guidance `motion` and `animate-element-entry-exit` guides informed the page turn and preference handling.

A single flag in session storage remembers the opening from the moment it starts. No new tracking or third-party requests are involved. If the browser denies access to storage, navigation timing helps avoid replay on reload or Back. A fresh navigation in that tab can play it again.

- Data validation, strict type checking, the production build, 12 unit tests and 58 Playwright checks passed. Chromium, Firefox and WebKit covered auto-opening, tab isolation, skipped and repeated visits, linked specimens, touch, keyboard, blocked storage, simulated background visibility and reduced motion.
- The first hosted run caught 20 pixels of overflow at 1280×720 after a concurrent update added the creator support link. Integrated the latest compact header from main, preserved the link and allowed it to wrap when space runs out. The viewport test also checks 360×800 and 768×1024.
- Axe reported no WCAG A/AA violations on the visible cover in the three engines. Reviewed Chrome screenshots at 320×568, 390×844, 844×390 and 1440×900 and WebKit at 768×1024. Phone and tablet checks used emulation. Physical devices and screen-reader speech remain untested.
- A local Chrome trace at 4× CPU slowdown measured a first-view LCP of 344 ms and CLS of 0. The cover continues after that first paint. Production JS is 102.04 kB gzip and CSS is 8.12 kB gzip. Field performance is unmeasured.

## Motion library and palette index · 3 December 2026

[App commit](https://github.com/JEDIx420/colorways/commit/ab63f45c498991b3b0efd2bd256edbdb6eedf384) · [Live motion picker](https://jedix420.github.io/colorways/?palette=179&view=motions) · [Index](https://jedix420.github.io/colorways/?view=index) · [Local setup](../README.md)

![Palette index with illustrated collection tabs](screens/studies/index.png)

[Motion gallery](screens/studies/motions.png) · [Tablet swatches](screens/studies/swatches.png) · [Phone](screens/studies/phone.png) · [Phone index](screens/studies/phone-index.png) · [Recording](screens/studies/motions.mp4)

Each palette offers 24 kinetic SVG studies. Motions lets you pick or replay one. Remix visits them all, alternating contour drawings with organic, modular and optical forms. Turns and index thumbnails use a fixed rotation through the library. Legacy links without a study or with offsets 0–5 still select the original six designs. New links can use values up to 23. The book, gallery and index show the same study for the active page.

The index keeps its filters and Art or Swatches setting as you browse. Swatches shows equal-width bands in source order. Hover or keyboard focus previews the motion on a thumbnail. Tap opens the study directly. The Modern Web Guidance CLI search on interactive graphics led to the `motion` and `natural-interactions` guides. Motion settles, reduced motion shows the final pose, and the ink contours move within a stable click target.

### Verification

- Source data, checksums, licence, strict TypeScript, production build, 12 unit tests and 37 Playwright checks passed. Chromium, Firefox and WebKit each checked that every study animates and settles on palette 179. Checks include axe, reduced motion, keyboard focus, touch, reflow, gallery selection, refresh, swatch mode and existing navigation.
- A separate Chromium sweep rendered 8,352 resting designs at 248×144. Every palette produced 24 distinct images. All its member colours had opaque pixels, with no unexpected SVG fills. The automated URL and sequence tests also cover all 348 × 24 combinations.
- Reviewed Chrome desktop and phone layouts, WebKit tablet and touch, forced colours, 200% text and 400% native Chrome zoom. Repeated the WebKit index selection test ten times after fixing a missed click. Enlarged-text page turns now keep keyboard focus in view. Physical mobile devices and screen-reader speech remain untested.
- The final local Chrome trace at 4× CPU slowdown on loopback measured 283,158 bytes transferred, LCP 276 ms and CLS 0.00301. The first turn included a 54 ms task. Index event samples ranged from 64 to 304 ms across three local runs. Field performance is unmeasured. The production assets use 101.77 kB JS and 7.74 kB CSS after gzip. No runtime dependencies were added.

## Kinetic edition · 3 December 2026

[App commit](https://github.com/JEDIx420/colorways/commit/2ea69558e10bcc5e800c1c7c3082600f326af42e) · [Follow-up PR](https://github.com/JEDIx420/colorways/pull/2) · [Local setup](../README.md)

The masthead, navigation, source credit and About action now sit on the paper. The opening fans out 14 source colours to introduce Wada’s dictionary. It yields to the first interaction, runs once per fresh homepage load, and skips deep links and reduced motion. The mobile heading names Wada. About includes the book title, publisher and digitization credits.

![White spread with an abstract composition in three colours](screens/live/desktop.png)

[Opening](screens/live/opening.png) · [Phone](screens/live/phone.png) · [Tablet](screens/live/tablet.png) · [Quartet](screens/live/quartet.png) · [Index](screens/live/index.png) · [Specimen](screens/live/specimen.png) · [Motion recording](screens/live/reading.mp4)

**Surprise me** selects from the other 347 pages with equal probability, clearing any collection filters. Back returns to the previous collection. **Remix** cycles through six original contour drawings with the same inks. The optional validated `art` parameter keeps that choice across reload, inspection and Copy link. The recording fixes the random sample at 344 for demonstration.

Repeated curved forms and contrasting neighbours take inspiration from [MoMA’s Good Vibrations](https://www.moma.org/calendar/galleries/5808) and Josef Albers’s [Interaction of Color](https://yalebooks.yale.edu/book/9780300179354/interaction-of-color/). Each composition settles after arrival. Fine-pointer motion bends the contours. Index previews stay still. All swatches retain the original values. No framework or runtime dependency was added. The [Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance) CLI 1.0.3 motion search and retrieved `motion` guide informed finite, interruptible animation and reduced-motion fallbacks.

### Checks on the revision

- `npm run check:data`, strict `npm run typecheck`, `npm run build`, 10 unit tests and 31 Playwright checks passed. Engine versions and local setup match the first review below. The updated checks include Surprise me with Back/Forward, Remix, the opening viewport, and valid and invalid remix links.
- An additional Chromium sweep rasterized all 2,088 resting compositions. Each contained all of its exact member colours. Every unfiltered spread fit without scrolling at 360×800, 390×844, 430×932, 768×1024, 820×1180, 1024×768, 1280×720, 1280×800, 1366×768, 1440×900 and 1536×864. Shorter viewports and enlarged text can scroll. Removed the outside footer and fixed focus obstruction beneath the mobile controls.
- Verified touch and keyboard flows in Chromium and WebKit, 400% native Chrome zoom and 200% text reflow. Axe checks passed across all three automated engines. Mobile hardware and native screen-reader speech remain unverified.
- Under the same local lab profile as the first review, JS was 96.69 kB gzip and CSS 6.78 kB gzip. First-view transfer was 277,152 bytes, LCP 192 ms and CLS 0.00301. Maximum event samples for Next, Next, Previous and Index were 64, 48, 48 and 56 ms. No long tasks in this run. Field performance remains unmeasured.
- Pages uses GitHub Actions. [The first deployment](https://github.com/JEDIx420/colorways/actions/runs/47162011097) passed after PR #1 merged. The homepage, palette 344 and its Black specimen each returned HTTP 200 on first load and browser refresh with local fonts and no browser errors. Subsequent releases are recorded in the publishing history above.

---

## Original implementation review before publication

3 December 2026 · [PR #1](https://github.com/JEDIx420/colorways/pull/1) · [App commit](https://github.com/JEDIx420/colorways/commit/17f57b61628f02ce97d76011ee54176a75e3e41f) · [PR checks](https://github.com/JEDIx420/colorways/pull/1/checks)

The default spread opens at 176. All 348 combinations are available. The app runs locally beneath `/colorways/` and requires no API keys, backend, accounts or remote font service. GitHub Pages was disabled during review. No release was published.

## See and run it

![The initial spread, combination 176](screens/desktop.png)

[Phone](screens/phone.png) · [Tablet](screens/tablet.png) · [Night quartet](screens/quartet.png) · [Index](screens/index.png) · [Look closer](screens/specimen.png) · [Selected colour](screens/colour.png) · [Hover, inspection and page turns on video](screens/reading.mp4)

Use Node 22.23.1 in a checkout of `feat/living-book`.

```sh
npm ci
npm run build
npm run preview -- --host 127.0.0.1
```

Open [the book](http://127.0.0.1:4173/colorways/) or [the Black specimen](http://127.0.0.1:4173/colorways/?palette=344&view=detail&color=159). For development use `npm run dev`. See the [README](../README.md) for browser installation and publication steps.

## Design and behaviour

- The approved four studies are among 16 original field notes, grouped as Soft light, Bold contrasts and After dark. The other 332 entries identify a member, its frequency and its companions. Six geometric templates use only the members as fills. The titles, proportions and groupings are Colorways interpretations.
- The spread becomes a single page on narrow screens. Page arrows stay within reach in portrait layouts and return to normal flow on short screens. The ribbon bookmarks the page. The desk follows the system appearance until changed. About offers a return to System.
- Search trims whitespace and matches case-insensitive substrings of source or display names. Exact six-digit HEX takes precedence over number search. Both accept a leading #. Number matching is exact and accepts padding. Size, editorial group, membership and saved filters intersect in ascending combination order. The index starts with 24 results. Choosing a result applies the collection to page turns. Reset restores the full book.
- Today counts local calendar days since 1 January 1970 modulo 348, starting with combination 1. It uses local year, month and day, avoiding daylight-saving shifts. Share links identify a palette independently of the reader’s filters. Filters live in navigation state. Browser storage holds versioned bookmarks and appearance.
- Swatches open the shared specimen with the exact ink selected. Users can copy HEX, RGB, a stable link or CSS, download JSON or SVG, and browse every combination containing that colour. Clipboard failure exposes selectable text. Failed storage writes show a warning and retain changes in memory.
- A direct invalid ID falls back to 176. A colour outside the palette opens the composition. A directly linked dialog can close without leaving the site. Native dialogs, immediate state changes, CSS page motion and optional Web Animations keep functionality independent of transition support. Swipe, native sharing and PNG export were optional and omitted. The site has one social preview.

## Provenance and tooling

The [archival inputs](../references/data/README.md) remain byte-identical. Display aliases for Calamine BLue, Pomegranite Purple and Sulpher Yellow leave the original names searchable and in exports. The Dull Violet Black CMYK magenta anomaly remains preserved. Only the provided digital HEX/RGB values are used.

Historical notes link to Seigensha’s [Volume I](https://en.seigensha.com/books/978-4-86152-247-5/) and [Volume II](https://en.seigensha.com/books/978-4-86152-772-2/). Credits follow the [digital collection](https://github.com/mattdesl/dictionary-of-colour-combinations). The upstream MIT notice ships in the build and palette exports.

- Git 2.50.1, Python 3.14.6, npm 10.9.8 and [Node LTS](https://nodejs.org/en/about/previous-releases) 22.23.1. React 19.3.1, TypeScript 7.0.2, Vite 8.4.1 and React plugin 6.3.1. No UI or animation library. Latin variable Newsreader upright and italic and Inter upright came from Fontsource 5.3.0. The SIL OFL 1.1 notices ship [beside the fonts](../public/fonts/).
- On 3 December 2026, consulted [Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance) and its [maintained source](https://github.com/GoogleChrome/modern-web-guidance). CLI 1.0.3 requires Node 22+. Focused searches for layout, dialog motion, same-document transitions, colour accessibility and performance returned the retrieved guides `responsive-design`, `dialog`, `animate-to-from-top-layer`, `same-document-transitions`, `color`, `accessibility` and `performance`. Applied container queries, intrinsic aspect ratios, fluid type, native modal focus, discrete top-layer transitions, reduced motion, forced colours and a single font preload. Direct updates avoid a document snapshot dependency. No global agent configuration was installed.
- [Vite project-site deployment](https://vite.dev/guide/static-deploy.html#github-pages) and [GitHub Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) informed the separate workflows. PR checks have read-only permissions. Publishing requires explicit dispatch on main and Pages activation. Action versions are pinned to release SHAs.

## Acceptance results

| Check | Observed result |
| --- | --- |
| `npm run check:data` | Python validator passed source and licence hashes, names, IDs, HEX/RGB, memberships and normalized order. 159 colours, 120 pairs, 120 trios and 108 quartets. |
| `npm run typecheck`, `npm run build`, `npm ci` | Passed strict checking and production compilation. Also installed, validated, tested and built in a separate clean clone. |
| `npm test` | 9 Vitest 5.1.2 tests passed. All joins and exports, aliases, filter intersections, local midnight across time zones and daylight saving, invalid links, corrupt and blocked storage. |
| `npm run test:e2e` | 22 checks passed using Playwright 1.65.2. Chromium rasterized all 348 SVG compositions and verified source-colour presence, swatch fill, name and code for each. No unexpected console errors in the tested flows. |
| Browser flows | Chromium 159.0.8154.6, Firefox 159.0 and WebKit 27.2. Keyboard, first tap, rapid turns, history, reload, single and empty results, resizing, bookmarking, downloads, clipboard denial, missing View Transitions and changing motion preference passed. |
| Native browsers | Chrome 158.0.8127.91 and Safari 26.5.2 on macOS 26.5.2. Safari exercised 176 to 177, 344 to Black, its 23 related combinations and Escape. Chrome opened all SVG sheets with no measured name overflow. JavaScript-disabled Chrome showed both source links. |
| Responsive review | Inspected 6, 55, 99, 176, 227, 298, 344 and 348 across 320×568, 320×640, 360×800, 390×844, 430×932, 768×1024, 820×1180, 844×390, 1024×768, 1280×720, 1280×800, 1440×900, 1920×1080 and 2560×1440. No horizontal overflow. Vertical scrolling remains available. |
| Touch | WebKit iPhone 13 and iPad 7, Chromium Pixel 7 emulation. Tapped art, changed colour, followed membership, chose a result, turned a page, bookmarked, changed appearance and reloaded. |
| Accessibility | Axe Playwright 4.14.1 reported zero WCAG A/AA violations in the sampled bookmarked spread, selected colour after copy, related index and About on all three engines. Chrome light and dark forced-colours emulation retained selection, swatches and keyboard operation. |
| Reflow and focus | Native Chrome 400% zoom reduced 1280×833 to 320×208 CSS px. Inspection, copy focus, Escape, turning and search remained usable. A 260-case geometry sweep covered 100–200% text. Independent Chromium and WebKit review checked 480 Tab/Shift+Tab steps in the index. Further checks of the fixed page controls on all three engines found no fully obscured focused button at 320, 390 or 768 px. |
| Speech and reading order | [Guidepup Virtual Screen Reader](https://github.com/guidepup/virtual-screen-reader) 0.33.0 in Chrome read swatch labels, one polite announcement for 177, the dialog and Close, return to the invoking swatch, the Hermosa result count and bookmark feedback. Also inspected Safari’s native accessibility tree. |
| Contrast and motion | Ink, muted text and red on paper measured 13.24, 6.11 and 5.42 to 1. On the desk the lowest of the three was 4.63 to 1, on the night desk 7.85 to 1. Labels stay outside palette fills. Fine-pointer art lift measured 3px, shape shifts 5–7px and swatch lift 2px. Exit and live reduced motion reset the transforms. |
| Workflow validation | Both workflows passed actionlint 1.7.12. The [implementation run](https://github.com/JEDIx420/colorways/actions/runs/47157201735) passed on Ubuntu 24.04. [GitHub checks](https://github.com/JEDIx420/colorways/pull/1/checks) report the current hosted result. |

Review caught a minified CSS duration being parsed as milliseconds, ambiguous spoken labels, an invisible focus ring on selected controls, offscreen focus and loss of a search on Back/Forward. The implementation corrects these issues. The page arrows remain stable across all 348 combinations at 1440×900 and 1280×720.

## Lab performance

With the production preview running, use `node scripts/performance.mjs --trace`. This writes a DevTools recording to `test-results/performance.json`. Measurements below are from one cold navigation on Apple M4 macOS, Chromium 159 at 1280×800, cache disabled, unthrottled loopback, 4× CPU slowdown.

| Metric | Measured | Brief target |
| --- | ---: | ---: |
| Initial JS including data, gzip | 95.39 kB | <180 kB |
| Initial CSS, gzip | 5.90 kB | <40 kB |
| Local WOFF2 assets | 170,860 bytes | Included in transfer |
| First view including response headers | 275,005 bytes | <500 kB |
| LCP | 176 ms | ≤2.5 s field target |
| CLS through opening the index | 0.00593 | ≤0.1 field target |

The largest Event Timing samples for Next, Next, Previous and Index were 48, 16, 24 and 32 ms, rounded to 8 ms at a 16 ms reporting threshold. No long tasks were observed. All initial requests returned 200 beneath the project prefix. The 36,615-byte social card is outside the initial page transfer. These local diagnostics cannot establish field LCP, CLS or INP.

## Remaining verification

Physical iPhone, iPad and Android interaction, mobile keyboards and native VoiceOver/NVDA speech were unavailable for this review. On hardware, repeat the quartet flow, rotate with the index keyboard open, pinch to zoom and verify announced counts, palette changes and focus return. At extreme zoom, an auto-scrolled focus outline may touch the viewport edge. The checks are targeted evidence and do not certify WCAG conformance. After any future publication, verify asset paths, a deep-link reload and the share preview on the actual host.

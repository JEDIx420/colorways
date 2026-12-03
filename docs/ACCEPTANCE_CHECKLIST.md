# Living Book acceptance checklist

Use this checklist against the **implemented application**. Items are requirements, not claims that the reference prototype has passed them. Record results and any limitations in `docs/IMPLEMENTATION_REPORT.md`.

## Data and content

- [ ] `python3 scripts/validate_palette_data.py` passes with immutable source hashes.
- [ ] Exactly 159 source colours and 348 numbered combinations are available: 120 pairs, 120 trios, 108 quartets.
- [ ] Every palette can be selected programmatically and shows its correct members; no palette ID is confused with array position, editorial folio, or printed page.
- [ ] Names, HEX/RGB values and memberships match input. Display aliases retain original searchable names.
- [ ] Main compositions include every palette member, including the fourth colour. Actual swatches/exports are opaque and unmodified by theme/filters.
- [ ] Approximately 12–24 thoughtful editorial entries exist; all remaining palettes have complete factual fallback content.
- [ ] Historical notes have primary-source links. Original titles/scenes are marked as interpretations; visible source/book credits and dataset licence are included.

## Reading, discovery and persistence

- [ ] The first visit opens palette 176; valid deep links and back/forward navigation behave correctly.
- [ ] Next/previous traverse the active ordered collection, including wrap, one result and no results.
- [ ] Search by name, HEX with/without `#`, and palette number combines correctly with 2/3/4-colour and bookmark filters.
- [ ] The full collection remains reachable from curated groups. Empty results offer a useful reset.
- [ ] Today's selection is deterministic for a local calendar date, tested across midnight and timezone cases.
- [ ] Bookmarks survive reload; denied/corrupt storage does not crash or falsely claim a persistent save.
- [ ] Copy/share actions handle clipboard failure honestly. JSON and SVG exports open and preserve exact palette data/attribution.
- [ ] Direct URLs, unknown parameters, a nonmember colour ID, reload, and overlay close from a deep link are covered.

## Interaction quality

- [ ] Fine-pointer artwork hover has restrained lift/motion and a clear cue; leaving resets it.
- [ ] First tap, Enter and Space reach the same Look closer functionality; no hover-only content or required long press.
- [ ] Swatch activation opens the shared detail view with the right selected colour.
- [ ] Look closer has a visible close action, Escape support, correct initial focus and return focus, and noninteractive background.
- [ ] Rapid and alternating next/previous input, back navigation during a turn and viewport changes do not desynchronize text, art, URL or controls.
- [ ] No endless animation, mouse-following cursor, autoplay audio, forced wheel paging or disabled zoom.
- [ ] Reduced motion removes large transforms and waiting delays while all functions remain usable.
- [ ] The core flow works when `document.startViewTransition` is absent and any optional clipboard/share feature fails.

## Visual and device review

Inspect at least these CSS viewport sizes; tune layout where the content actually needs it:

| Class | Representative sizes | Main risk |
| --- | --- | --- |
| Narrow phone | 320×640, 360×800 | Long names, wrapped actions, four-colour labels |
| Common phone | 390×844, 430×932 | First-tap interactions, bottom safe area, detail sheet |
| Tablet | 768×1024, 820×1180, 1024×768 | Portrait/landscape layout changes and touch without hover |
| Laptop | 1280×720, 1440×900 | Short height, spread proportions, reading rhythm |
| Large desktop | 1920×1080, 2560×1440 | Maximum width, empty space, over-enlargement |

- [ ] Review Chromium, Firefox and WebKit in automated browser tests when available; record actual versions.
- [ ] Inspect actual Safari on macOS/iOS and an Android browser where available; WebKit emulation is not a claim of testing real hardware.
- [ ] Save and inspect representative desktop/tablet/phone screenshots, including a 4-colour spread and open detail/index states.
- [ ] Inspect palettes 6, 55, 99, 176, 227, 298, 344 and 348 for representative contrast, long names and different palette sizes. Data coverage tests still cover all 348.
- [ ] No horizontal page overflow, clipped codes, overlap, stale hover, hidden close button or control obscured by mobile keyboard.
- [ ] Type is comfortable: body 16px or larger, regular labels normally 14px or larger, small metadata at least 12px.
- [ ] No required full-screen height; short landscape layouts can scroll normally.

## Accessibility

- [ ] Keyboard alone can read, navigate, search, filter, open/close details, bookmark, copy and export.
- [ ] Focus is visible and unobscured; no keyboard traps or duplicate focus targets from transition layers.
- [ ] Native controls have meaningful names/states; headings/landmarks/reading order are coherent.
- [ ] Text/UI contrast meets the applicable WCAG thresholds without changing source swatches. Standalone targets aim for 44×44 CSS px.
- [ ] 200% text enlargement, 320px reflow/400% browser zoom and forced-colours mode remain operable.
- [ ] A screen-reader sanity check covers palette change announcements, colour labels, search results and dialog close/return focus.
- [ ] Automated accessibility checks are clean for representative states; manual findings are recorded instead of claiming that an automated score proves conformance.

## Build, performance and handoff

- [ ] Type checks, focused unit/integration tests, browser flows, source-data validation and the production build pass.
- [ ] Production preview works at `/colorways/`, including direct query links/reload and locally served fonts/assets.
- [ ] No required runtime API keys or network service. No secret or local private path is committed.
- [ ] Actual bundle sizes and lab measurements are recorded against the brief's budgets; no field CWV claims without field data.
- [ ] No unexpected browser console errors during the core flows.
- [ ] Setup uses a pinned compatible supported Node LTS and a committed lockfile; README commands work from a fresh clone.
- [ ] Pages workflow is configured correctly, PR checks do not deploy, and publication status is described accurately.
- [ ] Implementation report includes evidence, limitations, screenshots, commit/PR links and run instructions.

Stop adding optional tests after these risks are sufficiently verified. Fix concrete failures and ship the requested scope; do not create a large ceremonial test suite around trivial presentational details.

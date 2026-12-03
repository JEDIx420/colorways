# Web standards and verification for the Living Book

Research checked against primary sources on **2026-12-03**. This document translates current guidance into implementation requirements for Colorways. The selected visual direction and product scope live in the main implementation brief; this document supplies the accessibility, input, compatibility, and performance baseline.

These are engineering targets and acceptance checks. They are not a claim that an unbuilt site conforms to WCAG, has passed Core Web Vitals, or works on every device. Record actual browser versions, devices, results, and remaining gaps when implementation is tested.

## Keep implementation guidance current

Consult [Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance) and its [official repository](https://github.com/GoogleChrome/modern-web-guidance) for the specific capability being built: responsive component layout, dialog entry/exit, or same-document transitions. The documented CLI supports focused `search` and `retrieve` requests without installing global agent configuration; retrieve only actual guide IDs returned by a search. The main build brief includes example commands. Check the CLI's current runtime requirements and record the package/guidance version and consultation date in the implementation report.

Use the retrieved advice within this project's browser-support and accessibility policy. A newly documented API is not automatically suitable for essential behavior: retain working native controls and direct-update fallbacks, and test any optional enhancement. If the CLI or network cannot be used, consult the official guide pages/source and the MDN/W3C references below directly. Document the unavailable path and continue; no agent plugin installation is a prerequisite for building Colorways.

## 1. Keep the book usable before adding effects

Use semantic headings, readable HTML text, real buttons for actions, and links for navigation. The core journey—open a palette, turn pages, reach the index, inspect color names/values, and use the implemented copy/save controls—must work without pointer precision or motion. Every pointer action must have a keyboard equivalent; decorative artwork does not need to become a forest of focusable shapes. Scope optional arrow-key page navigation to the book context and avoid intercepting typing or ordinary document scrolling. [W3C: Keyboard, SC 2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html)

Retain focus on the activated page-turn control when changing a spread. Announce the new combination number concisely after a user action. Keep the reading order sensible when the desktop spread becomes one column. The book is an interface metaphor: users should not have to solve its physics to read it.

The accessibility target is the applicable **WCAG 2.2 Level A and AA** criteria across complete user flows. The selected criteria below are particularly relevant, not an exhaustive audit. Automated checks supplement manual keyboard, zoom, contrast, and assistive-technology checks. [W3C: WCAG 2.2 Recommendation](https://www.w3.org/TR/WCAG22/)

## 2. Focus, targets, and readable color

Give every operable element a persistent, high-contrast `:focus-visible` indicator. Do not remove the browser outline without an effective replacement. [W3C: Focus Visible, SC 2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html)

Sticky navigation, floating page controls, and open panels must not cover the focused control. WCAG 2.2 AA requires that author-created content does not entirely hide it; Colorways should aim to keep the complete focused control and its indicator visible. Account for sticky areas when scrolling to focused content. [W3C: Focus Not Obscured, SC 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)

Use **at least 44 × 44 CSS px** activation areas for standalone page arrows, menu buttons, save buttons, and swatch actions. The visible glyph can be smaller. This is a Colorways usability target: WCAG 2.2 AA specifies **24 × 24 CSS px**, with spacing and other exceptions. Do not describe 44 px as the AA minimum. Avoid overlapping activation areas. [W3C: Target Size (Minimum), SC 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

Keep normal interface text at **4.5:1** contrast or better and qualifying large text at **3:1** or better. Pale historical colors can remain in the artwork; put their names and values on a readable paper/ink surface instead of assuming every Wada pairing is suitable for text. [W3C: Contrast (Minimum), SC 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

Visual cues needed to identify controls and their states need **3:1** contrast against adjacent colors, subject to the criterion's exceptions. Make selected/bookmarked state visible through a label, shape, or icon as well as color. Preserve the source HEX data: improve control surrounds and labels rather than silently recoloring the historical dataset. [W3C: Non-text Contrast, SC 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

## 3. Responsive means reflow, not a scaled-down desktop

At narrow widths, convert the spread to one readable page or a vertical sequence with the same content and actions. Do not squeeze two pages into a miniature landscape book. At **320 CSS px**, there must be no loss of content/functionality or horizontal page scrolling for ordinary text and controls. Also test a 1280 CSS px desktop viewport at **400% browser zoom**. Do not use `overflow-x: hidden` to conceal an actual layout failure. [W3C: Reflow, SC 1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow)

Allow text to grow to **200%** without clipped captions, overlapping buttons, or missing content. Prefer content-driven height over fixed-height text boxes; reserve stable artwork space separately. [W3C: Resize Text, SC 1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)

Support both portrait and landscape; do not require rotation to use the book. Test short landscape screens as well as narrow portrait screens. [W3C: Orientation, SC 1.3.4](https://www.w3.org/WAI/WCAG22/Understanding/orientation.html)

## 4. Rich hover, click, touch, and keyboard states

Use hover to add tactile feedback—slight paper lift, ink emphasis, a page-corner invitation—not to gate the experience. Restrict hover-specific movement to `@media (hover: hover) and (pointer: fine)`. These queries describe the **primary input capability**, not a desktop/mobile category. Keep tap and keyboard operation available on hybrid devices too. [MDN: hover](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/hover) · [MDN: pointer](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/pointer)

A press should give immediate feedback and then perform one clear action. Persistent details must open by tap/click and keyboard, not require hovering. If a tooltip or preview appears on hover/focus, make it dismissible where required, allow the pointer to enter it, and keep it visible while needed. An Escape dismissal is appropriate for a custom popup that covers content. [W3C: Content on Hover or Focus, SC 1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)

Swiping or dragging may supplement page turns, but visible previous/next buttons must provide the same result without dragging. Preserve ordinary vertical scrolling; do not hijack every touch movement as a page gesture. [W3C: Dragging Movements, SC 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)

## 5. Motion and modern transitions

Honor `prefers-reduced-motion: reduce` in CSS **and** JavaScript. In that mode, remove page rotation, parallax, pointer-follow movement, and animated scrolling; update content directly. Do not leave users waiting for an animation timer after the animation has been disabled. Recheck the preference when it changes. The preference signals a request to reduce nonessential movement, particularly large scaling/panning effects. [MDN: prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)

The **View Transition API is optional progressive enhancement**. MDN currently labels `document.startViewTransition()` Baseline 2025 while warning about older browsers. Feature-detect the actual API and fall back to the same direct state/DOM update. Do not require a polyfill, browser flag, newer scoped-transition extension, or a successful animation for navigation. Skip the enhancement for reduced motion. [MDN: Document.startViewTransition()](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition)

Keep one owner for each transition: avoid layering a CSS page flip, a framework exit animation, and a document transition on the same content. Rapid next/previous clicks must settle on the correct requested palette without stale titles, values, or focus. These are Colorways implementation decisions; effect durations belong in the main design brief.

## 6. Fast, stable, and measured

Prefer `transform` and `opacity` for motion. Avoid animating layout dimensions/positions for paper turns. Keep textures and expensive shadows static where practical; inspect rendering rather than assuming a 3D effect is cheap. Apply `will-change` only when profiling justifies it and remove temporary promotion afterward. [web.dev: High-performance CSS animations](https://web.dev/articles/animations-guide)

Reserve artwork and font-dependent layout space so the book does not jump after loading. Render the initial meaningful spread promptly; build the index without hundreds of simultaneous offscreen animations. Keep local selection work small and avoid loading external media merely to decorate color data. These are project-specific performance choices.

The current Core Web Vitals **field targets at the 75th percentile** are:

| Metric | Good threshold | Colorways implication |
| --- | --- | --- |
| Largest Contentful Paint (LCP) | ≤ 2.5 seconds | The initial book should appear promptly. |
| Interaction to Next Paint (INP) | ≤ 200 milliseconds | Page turns, index selection, and copying should respond promptly. |
| Cumulative Layout Shift (CLS) | ≤ 0.1 | Loading and navigation should remain visually stable. |

Source: [web.dev: Core Web Vitals thresholds](https://web.dev/articles/defining-core-web-vitals-thresholds).

Use local lab checks during development and report their conditions. A Lighthouse score is not evidence that field targets passed: its default navigation audit has no real input sequence and does not measure INP. Use interaction traces for responsiveness; real-user field evidence can be evaluated after launch when available. Do not add an analytics service or backend solely to claim compliance with this brief. [web.dev: Web Vitals, lab and field measurement](https://web.dev/articles/vitals)

## 7. Verification matrix

This matrix is a release check for the implementation, not a claim that these tests have already run. Record failures and unavailable environments explicitly.

| Area | Representative check | Evidence to record |
| --- | --- | --- |
| Browser engines | Core journey in current stable Chromium, Firefox, and WebKit-based automation; manual Safari where available | Exact versions, tested routes, failures. Engine emulation is not physical-device proof. |
| Responsive layout | 320 × 568, 390 × 844, 844 × 390, 768 × 1024, 1024 × 768, 1280 × 800, 1440 × 900; inspect a wider desktop too | Screenshots and absence of clipped controls, accidental horizontal scrolling, and tiny scaled-down spreads. |
| Keyboard and focus | Tab through, open/close index, turn pages, use copy/save; Shift+Tab back; Escape closes an open panel | Logical order, visible focus, sensible focus return, no trap, no field shortcut interception. |
| Touch and hybrid input | Tap every control with hover unavailable; optional swipe plus vertical scroll; pointer input on a tablet | Same essential actions, no sticky-hover dependency, adequate target areas. |
| Zoom and reading | 400% browser zoom from 1280 px; 200% text growth; portrait/landscape; a screen-reader smoke test | Readable order, complete labels, concise announcements, no lost functions. |
| Contrast and states | Check neutral UI and controls against every palette/background they can appear on | Measured text/control contrast; selection discernible beyond hue. |
| Motion and fallback | Reduced motion before load and after changing preference; View Transition API unavailable | Immediate correct content updates, no forced movement, no animation-dependent navigation. |
| Rapid interaction | Repeated next/previous actions, index selection during a transition, resize while a panel is open | One consistent active palette; no stale values, stuck overlays, or lost focus. |
| Performance | Reproducible cold-load lab run plus representative page-turn/index interaction trace | Device/CPU/network profile, measured LCP/CLS and interaction trace; report field metrics separately when they exist. |

Where real hardware is available, prioritize an iPhone/Safari and an iPad in addition to desktop testing. If a device, browser binary, or assistive technology is unavailable, report that limit and provide the remaining manual steps. Never substitute a broad “works on all devices” claim for the actual evidence.

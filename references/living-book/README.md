# The Living Book — approved visual reference

Jay selected **The Living Book** direction for Colorways. Open `index.html` directly in a modern browser to inspect the approved composition and four working palette states. It needs no installation, server, account, external assets or special tools.

This folder is a visual and interaction reference for the implementation agent. It is not the completed Colorways application or a requirement to reuse the prototype's DOM structure.

## Preserve the direction

- Give the experience the presence of a carefully made physical colour book: a quiet cover-like masthead, paper edges, a central gutter, editorial serif typography, folios and generous but purposeful margins.
- Keep the left-hand field note and the right-hand abstract palette composition in conversation. At narrow widths, reflow them into a comfortable single-page reading sequence.
- Keep colour names and precise HEX values accessible alongside each composition. Display the original Wada combination number prominently.
- Keep Sanzo Wada and *A Dictionary of Color Combinations* visible in the attribution. The artwork and mood notes here are original Colorways interpretations, not reproduced book plates, quotations or historical claims.
- Keep essential navigation usable with a mouse, touch and keyboard, and respect reduced-motion preferences.

## Working reference states

The Previous and Turn the page controls cycle through four selected combinations from the supplied dataset:

| Combination | Colours |
| --- | --- |
| 176 | Hermosa Pink, Seashell Pink, Calamine Blue |
| 227 | Hermosa Pink, Light Glaucous Blue, Cerulian Blue |
| 006 | Grenadine Pink, Deep Indigo |
| 344 | Cinnamon Buff, Deep Lyons Blue, Aconite Violet, Black |

These four spreads demonstrate the direction. The completed application must use the full supplied dataset, retain its stable IDs and provenance, and make every included combination reachable. The prototype normalizes the display capitalization of “Calamine BLue” to “Calamine Blue”; retain the source spelling in the canonical data.

## Develop the final experience

Recreate this premium direction in maintainable application components and refine it. Typography, responsive spacing, the paper treatment and the current page-turn movement are prototype choices rather than a finished implementation. Improve the hover, focus and tap responses so that turning a page, inspecting a colour and moving through the book feel deliberate and tactile. Keep touch interactions equivalent to hover interactions, avoid compulsory audio or scroll hijacking, and make reduced motion a complete experience.

The full data, source notes, product requirements and implementation brief elsewhere in the repository govern the build. Keep the reference useful as a visual target while improving its technical quality. Do not turn this into a generic tile catalogue or a dashboard.

## Validation status

The source fragment passed JavaScript syntax and static markup checks. Its four selected palettes were checked against the supplied dataset. The standalone version contains the same markup and local interaction code, with ordinary document metadata and self-contained cursor styling added.

This remains a **visually unvalidated prototype**: screenshots and browser interaction checks could not be completed in the preparation environment because its Chromium executables were unavailable. The implementation agent must render and inspect the finished work at desktop and phone widths, verify both colour schemes, check the longest colour names and four-colour spreads, and exercise navigation and reduced motion before describing the implementation as validated.

## Credits

Palette inspiration: **Sanzo Wada, *A Dictionary of Color Combinations*, Volume 1**.

Digital palette data: [mattdesl/dictionary-of-colour-combinations](https://github.com/mattdesl/dictionary-of-colour-combinations), using the dataset supplied with this project. Preserve its MIT notice and the project's data provenance documentation in the completed application.

Field notes and abstract compositions: **original Colorways interpretations**.

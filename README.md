# Colorways — The Living Book

[**Read Colorways online**](https://jedix420.github.io/colorways/) · [Palette 344](https://jedix420.github.io/colorways/?palette=344&art=5)

Explore 348 combinations of 159 named colours from Sanzo Wada’s *A Dictionary of Color Combinations*. Open a composition or swatch to inspect its colours, turn through the book, or choose a collection from the index. Surprise me jumps to a different combination. Remix cycles through 24 kinetic studies of the same colours. [Motions](https://jedix420.github.io/colorways/?palette=179&view=motions) lets you choose one, and Copy link keeps it. Switch the [palette index](https://jedix420.github.io/colorways/?view=index) between Art and Swatches. The artwork and field notes are original Colorways interpretations.

The illustrated cover opens automatically on your first visit in a tab. Tap the cover or press Escape to skip. Tap the **colorways.** wordmark to replay the opening and return to the same palette and motion. Reduced motion skips automatic playback and shows a still cover on request.

Drag, tap or scroll horizontally on the ruler between the arrows to move through the current collection. The keyboard arrow keys move a page at a time. Home and End jump to the first and last pages.

The header offers **System**, **Light** and **Dark**. System follows your device. Appearance changes apply to the whole book, preserve all palette inks and sync across tabs in the same browser.

Colorways is a static React and TypeScript application built with Vite. The data and fonts are served locally. Bookmarks stay in the current browser. No account, API key or backend is required.

## Run locally

Use Git, Node.js 22.23.1 with npm, and Python 3 for the reference validator. Clone into a new folder.

```sh
git clone https://github.com/JEDIx420/colorways.git
cd colorways
```

With nvm, run `nvm install` and `nvm use` to select the version pinned in [.nvmrc](.nvmrc).

```sh
npm ci
npm run dev
```

Open [the book](http://localhost:5173/colorways/) or use the URL printed by Vite if the port is busy. The default spread is combination 176. [This direct link](http://localhost:5173/colorways/?palette=176&view=detail&color=1) opens its colour specimen.

## Verify and build

```sh
npm run check:data
npm run typecheck
npm test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
```

The data check uses Python’s standard library. If Python 3 is installed as `py` on Windows, use `py -3 scripts/validate_palette_data.py` instead. On Linux, Playwright may also need system libraries. Use `npx playwright install --with-deps chromium firefox webkit` to install them and the browser binaries.

Browser tests start a local preview of `dist/`. To inspect the build yourself, run `npm run preview` and open [the production preview](http://localhost:4173/colorways/?palette=344). Keep the `/colorways/` prefix when serving the built files. Palette links use query parameters and need no route rewrites.

See the [implementation report](docs/IMPLEMENTATION_REPORT.md) for screenshots, verification results and known limits.

## GitHub Pages

[Checks](.github/workflows/checks.yml) runs on pull requests and pushes to `main`. Publishing is a separate manual step. Pages uses **GitHub Actions** as the source. After merging and verifying changes, run [Publish to Pages](.github/workflows/pages.yml) from `main` in the Actions tab. The deployment job returns the site URL. Verify the initial spread and reload a direct palette link there.

## Sources and credits

- [Seigensha’s book page](https://en.seigensha.com/books/978-4-86152-247-5/) and [Volume 2 historical introduction](https://en.seigensha.com/books/978-4-86152-772-2/).
- [Digital dictionary](https://github.com/mattdesl/dictionary-of-colour-combinations), originally compiled by Dain M. Blodorn Kim, with corrections and colour conversion by Matt DesLauriers. The [MIT notice](references/data/LICENSE-MIT.txt) covers the upstream digital dataset.
- [Data documentation](references/data/README.md) and [provenance](references/data/provenance.json), including the SHA-256 checksums. Preserve the archival files byte for byte.

The collection contains 120 pairs, 120 trios and 108 quartets. HEX and RGB values are digital approximations. The data identifies membership but does not establish the printed plates’ colour order or area proportions.

## Design and development references

- [Repository instructions](AGENTS.md), [kickoff prompt](docs/KICKOFF_PROMPT.md) and [implementation brief](docs/BUILD_PROMPT.md)
- [Web standards](docs/WEB_STANDARDS.md), [Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance) and [acceptance checklist](docs/ACCEPTANCE_CHECKLIST.md)
- [Living Book design reference](references/living-book/README.md) and [standalone four-palette study](references/living-book/index.html)

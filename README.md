# Colorways — The Living Book

An interactive colour book inspired by **Sanzo Wada's _A Dictionary of Color Combinations_**. The selected direction is an editorial, tactile book: generous typography, paper, a quiet spine, original geometric compositions, and a little discovery on every page.

**Status:** implementation-ready brief and reference materials. The production application has not been built yet. The owner selected **The Living Book** and requested subtle hover animation plus a more expressive click/tap experience before a visitor explores a palette.

## Start here

The implementation agent should read these in order:

1. [Repository instructions](AGENTS.md).
2. [Complete execution prompt](docs/BUILD_PROMPT.md) — the product, design, interaction, architecture, implementation and delivery contract.
3. [Current web guidance](docs/WEB_STANDARDS.md) — primary-source standards, compatibility and accessibility requirements.
4. [Acceptance checklist](docs/ACCEPTANCE_CHECKLIST.md).
5. [Selected visual reference](references/living-book/README.md), then open [the standalone book sample](references/living-book/index.html) locally.
6. [Palette data and provenance](references/data/README.md).

The reference is a working four-palette visual study. The finished product must use all **348 combinations and 159 named colours**, be comfortable on phones/tablets/desktops, and implement the richer interactions described in the execution prompt. The reference's tiny prototype labels and restrained page wobble are not the production quality ceiling.

## Start from an empty folder on a laptop

Give your coding agent the [short kickoff prompt](docs/KICKOFF_PROMPT.md). It should clone and set up the project itself.

The agent should first check Git, a currently supported Node LTS and its package manager. The supplied reference validator uses Python 3 with no third-party packages; `python3`, a verified Python 3 `python`, or Windows `py -3` can run it. If Python is unavailable, the build brief provides a Node-based validation route so that an optional local runtime does not block implementation.

If the current directory is truly empty, the clone command is:

```sh
git clone https://github.com/JEDIx420/colorways.git .
git switch -c feat/living-book
```

If the directory contains other work, clone into a new `colorways` subdirectory instead. If already inside this repository, inspect the working tree and continue there. Never erase a folder to make a clone succeed.

There is deliberately no `package.json` yet. The agent must scaffold the actual app **around these files**, preserving the references and instructions. The implementation prompt recommends Vite, React, strict TypeScript, native CSS and browser APIs, a supported Node LTS pinned at setup, and a committed dependency lockfile.

## Reference materials included

| Material | Purpose |
| --- | --- |
| `references/living-book/index.html` | Selected art direction and four working spread examples; opens directly in a browser |
| `references/data/sanzo-wada-palettes.json` | Application-ready colours, HEX/RGB values, numbered palettes and memberships |
| `references/data/wada-colors.original.json` | Byte-preserved upstream dataset, including original CMYK/Lab fields |
| `references/data/provenance.json` | Sources, hashes, counts, transformations and limitations |
| `references/data/LICENSE-MIT.txt` | Upstream digital dataset licence notice |
| `scripts/validate_palette_data.py` | Standard-library validation of integrity and source-to-normalized consistency |

Validate the supplied data from the repository root:

```sh
python3 scripts/validate_palette_data.py
```

Palette membership is complete: **120 pairs, 120 trios and 108 four-colour combinations**. Colour IDs in the normalized file are application identifiers, not printed page numbers. On-screen colours are digital approximations; the source does not establish original printed placement or area ratios.

The original JSON intentionally has no trailing newline. Do not format the archival data; its exact bytes are checksummed. `.prettierignore` protects these references from routine formatting, and `.gitattributes` prevents Git checkout newline conversion for the immutable snapshots and licence notice.

## Product direction

- **Read:** an open spread, one numbered combination at a time, with a concise original field note and artwork.
- **Touch:** fine-pointer hover lifts the artwork slightly; click/tap opens a deliberate “Look closer” view. Keyboard and reduced-motion paths remain complete.
- **Discover:** a visual index, palette-size filters, colour/name/number search, curated editorial entry points and a deterministic daily pick.
- **Keep:** local bookmarks, shareable palette links, explicit code-copy actions and a small useful export.
- **Learn:** brief, sourced Wada context and clearly identified Colorways interpretations.

The application should remain a small, self-contained static experience. Runtime accounts, paid APIs, AI generation, image-upload analysis, a CMS and a backend are outside the first release.

## Delivery expectations

The next agent should complete the implementation, inspect real browser layouts, verify meaningful functionality, update the operating instructions, and push an implementation branch with a reviewable PR. Include GitHub Pages deployment configuration and base-path validation. Hosting activation/merge is a separate action unless the agent's user explicitly requests it. Do not report a public site as live until a deployment has succeeded and its actual URL is verified.

The current repository commit supplies the brief and references only. Later implementation reports must distinguish what was tested, what was visually inspected, and anything blocked.

## Sources

- [Seigensha: A Dictionary of Color Combinations](https://en.seigensha.com/books/978-4-86152-247-5/).
- [Seigensha: historical context in Volume 2](https://en.seigensha.com/books/978-4-86152-772-2/).
- [Matt DesLauriers: digital dictionary](https://github.com/mattdesl/dictionary-of-colour-combinations).
- [Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance), with implementation-specific primary references in [WEB_STANDARDS.md](docs/WEB_STANDARDS.md).

The digital dataset's licence is included with the data. This repository preparation does not assign a new licence to unrelated publisher material or decide the future application's overall licence.

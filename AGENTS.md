# Working on Colorways

## Mission

Build **The Living Book**, the owner's chosen direction. Start with `docs/BUILD_PROMPT.md`, `docs/WEB_STANDARDS.md`, `docs/ACCEPTANCE_CHECKLIST.md`, and `references/living-book/README.md`. Open the local visual reference before styling the application.

The repository initially contains a brief and reference package, not a completed app. Create the production application in the repository root without overwriting this material.

## Decisions already made

- Editorial art-book aesthetic; an open spread on sufficient width, a purpose-designed single-page experience on small screens.
- All 348 palettes and 159 colours, preserving source values and memberships.
- Subtle hover/focus feedback and a satisfying click/tap “Look closer” state. Every essential action works with touch, keyboard and reduced motion.
- Static Vite + React + strict TypeScript is the default implementation. Prefer CSS and native browser APIs for interactions. A different stack needs a concrete benefit recorded in the implementation report, not a new approval checkpoint.
- No runtime API keys, paid services, accounts or backend are needed.

## Execution

Make routine, reversible implementation decisions and continue through build and verification without asking the owner to choose the design again. Ask only for genuinely missing access, an unresolved consequential decision, or a blocker that cannot be worked around safely. Never bypass permissions or alter security settings to unblock a task.

Inspect existing work before edits. If starting in an empty folder, clone the repository there; otherwise use a new subdirectory or the existing matching checkout. Do not delete unrelated files. Work on `feat/living-book` or a clearly named continuation branch. Commit and push the completed implementation and open a PR when tooling is available. Do not force-push over others' changes. Publication is not implied by this reference-preparation task.

## Skills and current guidance

Use a relevant frontend design, accessibility or browser-testing skill if actually available; read its instructions before using it. The brief is portable and does not depend on ChatGPT-specific tools, files or installed skills.

Consult the official **Modern Web Guidance** material for the specific UI patterns being implemented. Use focused searches and retrieve the actual returned guides. Do not install global agent configuration just to satisfy a checklist. When a tool is unavailable, use the linked primary documents, preserve the required behavior and report the real limitation.

Use broadly available browser features for the essential experience. Newly available features may enhance it when feature-detected with an equivalent simple fallback. Respect `prefers-reduced-motion`; allow touch and keyboard access without hover or dragging. Follow the browser support and verification policy in `docs/WEB_STANDARDS.md`.

## Data and design integrity

Treat `references/data/` as immutable source material. Preserve checksums and the upstream MIT notice. Put generated app data and editorial metadata in separate files. Do not fabricate Wada quotations, historical explanations, original names, page positions or colour ratios. Label new stories and compositions as Colorways interpretations.

The selected HTML is a visual reference, not production code. Improve readability, responsive composition, accessibility and motion; preserve its identity. Do not replace it with a stock dashboard or a generic card catalogue.

## Completion

Run the data validator, type checks, build, focused behavioral tests and the acceptance checklist. Visually inspect representative desktop, tablet and phone states in real browsers. Do not claim universal device support or call unperformed checks passed. Finish with the commit/PR, working local preview instructions, screenshots or recordings, check results and any specific unresolved limits.

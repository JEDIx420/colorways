# Wada palette references

These files provide the palette data for **Colorways — The Living Book**, inspired by Sanzo Wada's *A Dictionary of Color Combinations*. They give the build agent everything needed to browse and render the collection locally.

## Files and intended use

| File | Role |
| --- | --- |
| `sanzo-wada-palettes.json` | Application-friendly reference: `colors` and `palettes`, stable one-based color IDs, names, HEX, RGB, source swatch groups, and palette memberships. Start here. |
| `wada-colors.original.json` | Byte-for-byte upstream `colors.json` snapshot, including original CMYK and Lab values. Preserve as the source reference. |
| `LICENSE-MIT.txt` | Exact upstream MIT license, including Matt DesLauriers' copyright notice. Keep it with redistributed data. |
| `provenance.json` | Source URLs, upstream Git blob identifiers, file checksums and sizes, expected collection counts, transformation notes, and known limitations. |

The collection contains **159 named colors and 348 numbered palettes**: 120 pairs, 120 trios, and 108 four-color combinations. Palette IDs run from 1 through 348 without gaps. Color IDs in the normalized file run from 1 through 159 and reflect position in the upstream color list; these are application IDs, not asserted book page numbers.

## Schema

The upstream array has these fields for each color:

```text
name, combinations, swatch, cmyk, lab, rgb, hex
```

The normalized file has three top-level keys:

```text
metadata
colors[]:   id, name, hex, rgb, swatch, palette_ids
palettes[]: id, color_ids, hex, names
```

`colors[].palette_ids` preserves upstream `combinations`. A palette's `color_ids`, `hex`, and `names` refer to the same colors in the same order. That order follows the upstream color list, so it must not be described as the verified left-to-right order or area proportions of a printed plate. `swatch` is the source grouping integer (0–5), not a palette ID or a user-facing mood category.

The normalized file is the unchanged dataset previously supplied for this project. It retains upstream names, HEX, swatch groups, and memberships, adds one-based IDs and direct palette records, and decodes RGB from HEX. It does not carry CMYK or Lab. The validator checks that its RGB values also match the upstream RGB values.

Use names exactly as recorded in the reference. If the interface needs display capitalization or spelling normalization, add a separate display label and retain the original name. For example, upstream has `Calamine BLue`, `Pomegranite Purple`, and `Sulpher Yellow`; silently rewriting source data would break provenance. Mood names, stories, and chapter titles introduced by Colorways are editorial interpretations, separate from these recorded palette IDs and names.

## Validation

From the project root, run:

```bash
python3 scripts/validate_palette_data.py
```

The script uses only Python's standard library. It locates the project relative to its own file, so an absolute script path also works from another directory. It reads these three payloads plus `provenance.json`; it does not fetch anything or modify files.

It checks exact file sizes and SHA-256 hashes; the original JSON and license Git blob hashes; valid JSON without duplicate object keys; all expected counts and consecutive IDs; HEX/RGB agreement; unique color names and palette memberships; the exact relationship between source and normalized colors; and every normalized palette's names, color IDs, HEX values, membership, and size. A failed check exits nonzero with a specific error.

## Source and credit

- Original work: **Sanzo Wada**, *A Dictionary of Color Combinations*.
- Upstream digital dataset: [mattdesl/dictionary-of-colour-combinations](https://github.com/mattdesl/dictionary-of-colour-combinations).
- The upstream README credits **Dain M. Blodorn Kim** for the original digitization and **Matt DesLauriers** for the corrected digital dataset and conversion work.
- [Publisher's volume-one page](https://en.seigensha.com/books/978-4-86152-247-5/) provides an authoritative book reference.
- [Publisher's volume-two page](https://en.seigensha.com/books/978-4-86152-772-2/) provides context for the original 1933–1934 collection and the modern reprint.

The upstream JSON Git blob is `256dbc53d5e36f9d1c645950fc5c3e3b4ac94299`. The exact bytes have no trailing newline; avoid reformatting that archival file. The license Git blob is `fa3c78432a59cc2b4b50d03e5f3bd5712045c524`. These are **file/blob identifiers**, not repository commit hashes. `provenance.json` also records SHA-256 digests of the local copies.

## Color interpretation and known source anomaly

HEX/RGB are digital screen approximations supplied by the digitization, not measured color standards or guarantees of a match to a particular printed copy. Render them as supplied sRGB colors. Keep the actual swatches free of blend modes, decorative overlays, color filters, and opacity that would change the underlying color. Shadows and texture may surround them. Names, numeric values, and relationships should remain readable independently of color.

The original color **Dull Violet Black** (normalized color ID **131**) has CMYK `[95, 106, 38, 50]`: the magenta component is 106, above the usual percentage range. This source anomaly is intentionally preserved and recorded in `provenance.json`. Do not silently clamp it or derive replacement RGB values from it. The supplied HEX `#1e0e3f` and RGB `[30, 14, 63]` remain the browser-display reference. Lab values are also retained as source data and are not independently recalculated or certified here.

`LICENSE-MIT.txt` is the license of the upstream digital repository. It is not a claim that modern book scans, publisher photographs, cover designs, or page artwork have the same license. This package supplies structured data and source links; no scanned book or publisher artwork is included. Create an original Colorways book object and compositions, with clear inspiration credit.

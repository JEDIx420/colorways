#!/usr/bin/env python3
"""Validate Colorways' pinned Wada references; standard library only, no writes."""

from __future__ import annotations

import hashlib
import json
import math
from collections import Counter
from pathlib import Path
import re
import sys


PROJECT_ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = PROJECT_ROOT / "references" / "data"
EXPECTED_COLORS = 159
EXPECTED_PALETTES = 348
EXPECTED_SIZES = {2: 120, 3: 120, 4: 108}
SOURCE_BLOB = "256dbc53d5e36f9d1c645950fc5c3e3b4ac94299"
LICENSE_BLOB = "fa3c78432a59cc2b4b50d03e5f3bd5712045c524"
EXPECTED_ANOMALIES = [(131, "Dull Violet Black", 1, 106)]
HEX = re.compile(r"#[0-9a-f]{6}\Z")


class ValidationError(ValueError):
    """A reference invariant failed."""


def require(condition: bool, message: str) -> None:
    if not condition:
        raise ValidationError(message)


def unique_object(pairs: list[tuple[str, object]]) -> dict:
    result = {}
    for key, value in pairs:
        require(key not in result, f"Duplicate JSON object key: {key!r}")
        result[key] = value
    return result


def reject_constant(value: str) -> None:
    raise ValidationError(f"Nonstandard JSON numeric constant: {value}")


def read_json(path: Path):
    return json.loads(
        path.read_text(encoding="utf-8"),
        object_pairs_hook=unique_object,
        parse_constant=reject_constant,
    )


def git_blob_sha(payload: bytes) -> str:
    header = b"blob " + str(len(payload)).encode("ascii") + b"\0"
    return hashlib.sha1(header + payload).hexdigest()


def integer(value) -> bool:
    return type(value) is int


def numeric(value) -> bool:
    return type(value) in (int, float) and math.isfinite(value)


def check_color_values(color: dict, label: str) -> None:
    require(isinstance(color, dict), f"{label}: color must be an object")
    require(isinstance(color.get("name"), str) and bool(color["name"].strip()),
            f"{label}: name must be a nonempty string")
    hx = color.get("hex")
    require(isinstance(hx, str) and bool(HEX.fullmatch(hx)),
            f"{label}: HEX must be a lowercase six-digit #rrggbb value")
    rgb = color.get("rgb")
    require(isinstance(rgb, list) and len(rgb) == 3
            and all(integer(v) and 0 <= v <= 255 for v in rgb),
            f"{label}: RGB must contain three integers in 0..255")
    require(rgb == list(bytes.fromhex(hx[1:])), f"{label}: HEX and RGB disagree")
    require(integer(color.get("swatch")) and 0 <= color["swatch"] <= 5,
            f"{label}: source swatch group must be an integer in 0..5")


def validate() -> None:
    provenance = read_json(DATA_DIR / "provenance.json")
    require(provenance.get("schema_version") == 1, "Unsupported provenance schema")
    files = provenance.get("files")
    expected_files = {"wada-colors.original.json", "sanzo-wada-palettes.json", "LICENSE-MIT.txt"}
    require(isinstance(files, dict) and set(files) == expected_files,
            "Provenance must list exactly the original, normalized, and license payloads")
    for name, expected in files.items():
        payload = (DATA_DIR / name).read_bytes()
        require(len(payload) == expected.get("size_bytes"), f"{name}: byte size changed")
        require(hashlib.sha256(payload).hexdigest() == expected.get("sha256"),
                f"{name}: SHA-256 mismatch; reference bytes changed")
        if "upstream_git_blob_sha" in expected:
            require(git_blob_sha(payload) == expected["upstream_git_blob_sha"],
                    f"{name}: upstream Git blob hash mismatch")
    require(files["wada-colors.original.json"].get("upstream_git_blob_sha") == SOURCE_BLOB,
            "Original source pin differs from the approved upstream blob")
    require(files["LICENSE-MIT.txt"].get("upstream_git_blob_sha") == LICENSE_BLOB,
            "License source pin differs from the approved upstream blob")
    require(provenance.get("upstream", {}).get("colors_blob_sha") == SOURCE_BLOB,
            "Provenance upstream color reference disagrees with the original file pin")

    source = read_json(DATA_DIR / "wada-colors.original.json")
    normalized = read_json(DATA_DIR / "sanzo-wada-palettes.json")
    require(isinstance(source, list) and len(source) == EXPECTED_COLORS,
            "Original source must contain 159 colors")
    require(isinstance(normalized, dict), "Normalized data must be an object")
    require(set(normalized) == {"metadata", "colors", "palettes"},
            "Unexpected normalized top-level schema")
    colors, palettes, metadata = normalized["colors"], normalized["palettes"], normalized["metadata"]
    require(isinstance(colors, list) and len(colors) == EXPECTED_COLORS,
            "Normalized data must contain 159 colors")
    require(isinstance(palettes, list) and len(palettes) == EXPECTED_PALETTES,
            "Normalized data must contain 348 palettes")
    require(isinstance(metadata, dict)
            and metadata.get("color_count") == EXPECTED_COLORS
            and metadata.get("palette_count") == EXPECTED_PALETTES
            and metadata.get("source_blob_sha") == SOURCE_BLOB,
            "Normalized metadata counts or upstream source pin disagree")
    embedded_license = metadata.get("license_text")
    require(isinstance(embedded_license, str)
            and embedded_license.rstrip() == (DATA_DIR / "LICENSE-MIT.txt").read_text().rstrip(),
            "Embedded license differs from the upstream license text")

    names = set()
    memberships = {palette_id: [] for palette_id in range(1, EXPECTED_PALETTES + 1)}
    observed_anomalies = []
    original_fields = {"name", "combinations", "swatch", "cmyk", "lab", "rgb", "hex"}
    normalized_fields = {"id", "name", "hex", "rgb", "swatch", "palette_ids"}
    for color_id, (original, color) in enumerate(zip(source, colors), 1):
        label = f"Color {color_id}"
        check_color_values(original, label + " original")
        check_color_values(color, label + " normalized")
        require(set(original) == original_fields, f"{label}: unexpected original fields")
        require(set(color) == normalized_fields, f"{label}: unexpected normalized fields")
        require(integer(color["id"]) and color["id"] == color_id,
                f"{label}: IDs must be consecutive and one-based in source order")
        require(original["name"] not in names, f"{label}: duplicate source color name")
        names.add(original["name"])
        for field in ("name", "hex", "rgb", "swatch"):
            require(color[field] == original[field], f"{label}: {field} changed in normalized data")
        combos = original["combinations"]
        require(isinstance(combos, list) and combos
                and all(integer(n) and 1 <= n <= EXPECTED_PALETTES for n in combos),
                f"{label}: invalid palette membership list")
        require(len(combos) == len(set(combos)), f"{label}: duplicate palette membership")
        require(color["palette_ids"] == combos, f"{label}: normalized memberships changed")
        for palette_id in combos:
            memberships[palette_id].append(color_id)
        cmyk, lab = original["cmyk"], original["lab"]
        require(isinstance(cmyk, list) and len(cmyk) == 4 and all(numeric(v) for v in cmyk),
                f"{label}: malformed source CMYK values")
        require(isinstance(lab, list) and len(lab) == 3 and all(numeric(v) for v in lab),
                f"{label}: malformed source Lab values")
        for channel, value in enumerate(cmyk):
            if not 0 <= value <= 100:
                observed_anomalies.append((color_id, original["name"], channel, value))
    require(observed_anomalies == EXPECTED_ANOMALIES,
            f"CMYK anomaly changed; expected the preserved magenta 106 in Dull Violet Black, got {observed_anomalies}")
    recorded_anomalies = provenance.get("known_source_anomalies", [])
    require(len(recorded_anomalies) == 1
            and recorded_anomalies[0].get("color_id") == 131
            and recorded_anomalies[0].get("field") == "cmyk[1]"
            and recorded_anomalies[0].get("value") == 106,
            "Provenance must record the preserved CMYK source anomaly")

    for palette_id, palette in enumerate(palettes, 1):
        label = f"Palette {palette_id}"
        require(isinstance(palette, dict) and set(palette) == {"id", "color_ids", "hex", "names"},
                f"{label}: unexpected normalized palette schema")
        require(integer(palette["id"]) and palette["id"] == palette_id,
                f"{label}: IDs must cover 1..348 in order")
        ids = memberships[palette_id]
        require(len(ids) in (2, 3, 4), f"{label}: expected 2, 3, or 4 colors")
        require(palette["color_ids"] == ids, f"{label}: source membership/order mismatch")
        require(palette["hex"] == [colors[n - 1]["hex"] for n in ids],
                f"{label}: HEX list disagrees with its colors")
        require(palette["names"] == [colors[n - 1]["name"] for n in ids],
                f"{label}: names disagree with its colors")
    observed_sizes = dict(Counter(len(ids) for ids in memberships.values()))
    require(observed_sizes == EXPECTED_SIZES, f"Palette-size distribution changed: {observed_sizes}")
    require(provenance.get("collection", {}) == {
        "color_count": EXPECTED_COLORS,
        "palette_count": EXPECTED_PALETTES,
        "palette_size_counts": {str(k): v for k, v in EXPECTED_SIZES.items()},
    }, "Provenance collection counts disagree with validated data")

    print("PASS: source, normalized data, and license checksums match the recorded snapshots.")
    print("PASS: 159 colors; 348 palettes; 120 pairs, 120 trios, 108 four-color palettes.")
    print("PASS: HEX/RGB values, IDs, names, palette order, and source memberships agree.")
    print("NOTE: preserved source anomaly — Dull Violet Black CMYK magenta is 106.")
    print("Data directory: " + str(DATA_DIR))


def main() -> int:
    try:
        validate()
    except (OSError, ValueError, TypeError, KeyError, IndexError) as error:
        print(f"FAIL: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())

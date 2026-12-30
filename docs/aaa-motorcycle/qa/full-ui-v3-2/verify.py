#!/usr/bin/env python3
"""Read-only, offline registration check. Run from the repository root with Python 3."""

import argparse
import csv
import hashlib
import io
import posixpath
import re
import sys
import zipfile
from collections import Counter
from pathlib import Path

MEMORY = Path("docs/aaa-motorcycle")
PACKAGE = MEMORY / "full-ui-v3-2"
REGISTERED = MEMORY / "super-master-v3"
COMPANION = "reference-v3-1/"
ORIGINAL = COMPANION + "reference-v3-original/"
REPOSITORY = "shararajat1823-tech/MobileApp_FreeGame"
GITHUB = "https://github.com/" + REPOSITORY
BLOB = GITHUB + "/blob/test/"
ARCHIVE_ROOT = "GameWePlay_Full_UI_V3_2/"
ARCHIVE_SHA = "4f877e53f0d435cc8c416b803db03c3a04f0455cdc5adee78a038eeab339ded7"
ORDER = "01_EXECUTION_ORDER.md"
ORDER_SHA = "00f58d0e1c39c5bf4a26467f2fdd5abf0c431730967e944ddbbba33ae6c08fd6"
# Pinned to the owner-supplied bytes. A rewritten manifest cannot bless a changed file.
MANIFESTS = {
    "": (209, "4547da79046cc75688c119465a8dec4e679d53384e253603df9400689e6ca16f"),
    COMPANION: (180, "ff2cda28a941205150ff5aae914d797e39ba03c062ca60e6bd7ffc97e4d8d33a"),
    ORIGINAL: (89, "b66552f5f8d72398d0d7cdfbfd43f1fcadfa6368c0e71933a2e1e08005027d3e"),
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def read_tree(root):
    require(root.is_dir() and not root.is_symlink(), f"missing or unsafe {root}, run from repository root")
    files = {}
    for path in sorted(root.rglob("*")):
        require(not path.is_symlink(), f"unexpected symlink {path}")
        if not path.is_dir():
            require(path.is_file(), f"unexpected object {path}")
            files[path.relative_to(root).as_posix()] = path.read_bytes()
    return files


def same_paths(actual, expected, name):
    missing = sorted(set(expected) - set(actual))
    extra = sorted(set(actual) - set(expected))
    require(not missing and not extra, f"{name} missing={missing} extra={extra}")


def manifests(files):
    for folder, (count, digest) in MANIFESTS.items():
        name = folder + "SHA256SUMS.txt"
        require(name in files and sha(files[name]) == digest, f"missing or changed {name}")
        entries = {}
        for line in files[name].decode().splitlines():
            match = re.fullmatch(r"([0-9a-f]{64})  (.+)", line)
            require(match, f"invalid entry in {name}")
            target = folder + match[2]
            require(target not in entries, f"duplicate {target} in {name}")
            entries[target] = match[1]
        require(len(entries) == count, f"wrong entry count in {name}")
        same_paths([n for n in files if n.startswith(folder) and n != name], entries, name)
        for target, expected in entries.items():
            require(sha(files[target]) == expected, f"content mismatch {target} in {name}")


def check_original(files):
    registered = read_tree(REGISTERED)
    nested = {n[len(ORIGINAL):]: data for n, data in files.items() if n.startswith(ORIGINAL)}
    same_paths(registered, nested, REGISTERED)
    for name, data in registered.items():
        require(data == nested[name], f"registered V3 differs at {name}")


def check_zip(files, path):
    data = path.read_bytes()
    require(sha(data) == ARCHIVE_SHA, "ZIP SHA-256 differs from supplied V3.2")
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        names = archive.namelist()
        require(len(names) == len(set(names)), "duplicate archive path")
        same_paths(names, [ARCHIVE_ROOT + name for name in files], path)
        for name, content in files.items():
            require(archive.read(ARCHIVE_ROOT + name) == content, f"ZIP differs at {name}")


def index(docs, path, count, width):
    rows = list(csv.reader(io.StringIO(docs[path], newline=""), strict=True))
    require(len(rows) == count + 1 and all(len(row) == width for row in rows), f"invalid CSV {path}")
    return rows[1:]


def table(doc, key, column=0):
    rows = [[cell.strip() for cell in line[1:-1].split("|")]
            for line in doc.splitlines() if line.startswith("|") and line.endswith("|")]
    return [row for row in rows if re.fullmatch(key, row[column])]


def prompts(docs):
    old = index(docs, ORIGINAL + "PHASE_INDEX.csv", 80, 4)
    new = index(docs, COMPANION + "08_PHASE_ORDER.csv", 80, 10)
    phase_map = table(docs[COMPANION + ORDER], r"\d{2}")
    require(phase_map == [row[:2] + row[3:6] for row in new], "V3.1 phase map differs from CSV")
    for i, (first, second) in enumerate(zip(old, new), 1):
        number, previous = f"{i:02d}", f"{i - 1:02d}"
        name = f"phases/phase-{number}.md"
        prompt = f"phase-prompts/phase-{number}.md"
        original = docs[ORIGINAL + name]
        companion = docs[COMPANION + prompt]
        require(first[0] == second[0] == number and second[-1] == prompt, f"phase index {number}")
        require(f"[{first[1]}]({name})" in docs[ORIGINAL + "README.md"], f"V3 README {number}")
        # Titles belong to the relevant edition. Phase 04 was retitled in V3.1.
        for row, body in ((first, original), (second, companion)):
            require(body.startswith(f"# Phase {number} — {row[1]}\n"), f"phase title {number}")
        require(original in companion, f"missing verbatim V3 in {prompt}")
        require(f"../reference-v3-original/{name}" in companion and
                f"{REGISTERED.as_posix()}/{name}" in companion, f"wrong V3 reference in {prompt}")
        require(second[2] == previous and
                re.search(r"\*\*Prerequisite:\*\* [^\n]*?Phase " + previous + r"\b", original) and
                f"- Formal predecessor: Phase {previous}." in companion, f"predecessor {number}")
        next_csv = f"{i + 1:02d}" if i < 80 else "Separate release approval"
        next_text = next_csv if i < 80 else "separate production/store authorization"
        require(second[7] == next_csv and f"- Next formal phase: {next_text}." in companion,
                f"successor {number}")

    work = index(docs, "UI_WORK_INDEX.csv", 18, 8)
    matrix = table(docs["08_SCREEN_REVIEW_MATRIX.md"], r"UI-\d+", column=1)
    require(matrix == [[row[1], row[0], row[4], "Pending"] for row in work], "UI review matrix")
    for i, row in enumerate(work, 1):
        key = f"UI-{i:02d}"
        path = f"ui-work-prompts/{key}.md"
        require(row[0] == key and row[-1] == path and docs[path].startswith(f"# {key} — {row[1]}\n"),
                f"UI prompt index {key}")
        require(all(value in docs[path] for value in row[2:7]), f"UI prompt details {key}")
    gates = table(docs["04_UI_QUALITY_GATE.md"], r"UQ\d+")
    require([row[0] for row in gates] == [f"UQ{i:02d}" for i in range(1, 16)]
            and all(len(row) == 3 and all(row) for row in gates), "UQ gate IDs or fields")
    require([row[0] for row in table(docs[ORDER], r"\d+")] == [str(i) for i in range(1, 17)],
            "execution order")


def repo_path(name, source):
    path = Path(name)
    require(not path.is_absolute() and ".." not in path.parts and not path.is_symlink(),
            f"unsafe path in {source}: {name}")
    require(path.is_dir() if name.endswith("/") else path.is_file(), f"missing {name} in {source}")


def references(docs):
    counts = Counter()
    blobs = set()
    for source, body in docs.items():
        if source.endswith("SHA256SUMS.txt"):
            continue
        folder = posixpath.dirname(source)

        def local(target, base=folder):
            name = posixpath.normpath(posixpath.join(base, target))
            found = any(n.startswith(name + "/") for n in docs) if target.endswith("/") else name in docs
            require(found, f"broken {target} in {source}")

        for url in re.findall(r"https?://[^)\s\]`>]+", body):
            if url.startswith(BLOB + MEMORY.as_posix() + "/"):
                repo_path(url[len(BLOB):], source)
                blobs.add(url)
                counts["TEST blobs"] += 1
            else:
                require(url in (GITHUB, GITHUB + "/tree/test", "https://gameweplay.com/"),
                        f"unexpected URL in {source}: {url}")
                counts["root URLs"] += 1
        for target in re.findall(r"\]\(([^)]+)\)", body):
            if not target.startswith("https://"):
                local(target)
                counts["Markdown links"] += 1
        for raw in re.findall(r"`([^`\n]+)`", body):
            if raw in ("origin/test", REPOSITORY) or not ("/" in raw or "." in raw):
                continue
            if raw == "studies/A/Vela.blend":
                counts["external asset mentions"] += 1
                continue
            if (source == COMPANION + "06_REGISTER_COMPANION_PROMPT.md" and
                    raw == "docs/aaa-motorcycle/visual-first-v3-1/"):
                counts["historical proposed destinations"] += 1
                continue
            counts["code references"] += 1
            if raw == "node docs/aaa-motorcycle/qa/verify.mjs --remote":
                raw = raw.split()[1]
            if raw.startswith(("web/", "docs/")):
                repo_path(raw, source)
            elif "phase-NN.md" in raw:
                for i in range(1, 81):
                    local(raw.replace("NN", f"{i:02d}"))
                    counts["NN resolutions"] += 1
            elif raw in ("reference/ORIGINAL_MASTER_V2.txt", "standards/TECHNICAL_STANDARDS.md"):
                # These are root-relative in both original V3 and its verbatim inserts.
                local(raw, ORIGINAL)
            else:
                local(raw)
        prose = re.sub(r"\[[^\]\n]*\]\([^)]+\)|`[^`\n]+`", "", body)
        for name in re.findall(r"(?<![\w/])[\w./-]+\.(?:md|csv|txt|mjs|html)\b", prose):
            if name in ("AGENTS.md", "CLAUDE.md", "web/index.html"):
                repo_path(name, source)
            elif source.endswith(".csv") or name in (
                    "REGISTER_PACKAGE.md", "START_PHASE_TEMPLATE.md", "05_REGISTER_PROMPT.md"):
                local(name)
            else:
                repo_path((MEMORY / name).as_posix(), source)
            counts["prose/CSV references"] += 1
    counts["distinct TEST blobs"] = len(blobs)
    return counts


def self_test(files, docs):
    # Inject errors into copies and exercise each check separately, without disk writes.
    def reject(check, input_data, label):
        try:
            check(input_data)
        except ValueError:
            return
        raise ValueError(f"self-test accepted {label}")

    missing = files.copy()
    del missing[ORDER]
    reject(manifests, missing, "missing file")
    reject(manifests, {**files, "unexpected": b""}, "extra file")
    reject(manifests, {**files, ORDER: files[ORDER] + b"\n"}, "changed content")
    reject(manifests, {**files, "SHA256SUMS.txt": b""}, "replaced manifest")
    reject(check_original, {**files, ORIGINAL + "README.md": b""}, "different V3")
    target = COMPANION + "phase-prompts/phase-80.md"
    bad = docs[target].replace("Formal predecessor: Phase 79", "Formal predecessor: Phase 78")
    reject(prompts, {**docs, target: bad}, "skipped predecessor")
    for link in ("[missing](missing.md)", "`missing.md`", BLOB.replace("/test/", "/other/") + "file",
                 BLOB.replace(REPOSITORY, "wrong/owner") + "docs/aaa-motorcycle/CURRENT_TASK.md"):
        reject(references, {"bad.md": link}, link)
    print("PASS 10 in-memory negative controls")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--zip", type=Path, help="compare the original V3.2 ZIP")
    parser.add_argument("--order", type=Path, help="compare the original standalone execution order")
    parser.add_argument("--self-test", action="store_true", help="run in-memory negative controls")
    args = parser.parse_args()
    files = read_tree(PACKAGE)
    manifests(files)
    print(f"PASS {len(files)} files, 3 pinned manifests, 209 + 180 + 89 SHA-256 entries, exact coverage")
    check_original(files)
    print("PASS all 90 original V3 files identical to registered super-master-v3")
    require(sha(files[ORDER]) == ORDER_SHA, "execution order digest")
    if args.zip:
        check_zip(files, args.zip)
        print(f"PASS ZIP SHA-256 {ARCHIVE_SHA} and all {len(files)} member bytes")
    else:
        print("SKIP optional ZIP comparison")
    if args.order:
        require(args.order.read_bytes() == files[ORDER], "standalone execution order mismatch")
        print(f"PASS standalone order identical, SHA-256 {ORDER_SHA}")
    else:
        print("SKIP optional standalone order comparison")
    docs = {name: data.decode("utf-8") for name, data in files.items()}
    prompts(docs)
    print("PASS 80 V3 + 80 V3.1 prompts, embedded originals, phase map and predecessor/successor chain")
    print("PASS 18 UI prompts + 18 pending reviews, 15 UQ IDs, 16 execution rows")
    counts = references(docs)
    print("PASS offline references " + ", ".join(f"{v} {k}" for k, v in sorted(counts.items())))
    print("INFO studies/A/Vela.blend and proposed visual-first-v3-1/ are outside the package.")
    if args.self_test:
        self_test(files, docs)
    print("PASS V3.2 registration content only. No network, deployment, game or approval checks.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, IndexError, csv.Error, zipfile.BadZipFile) as error:
        sys.exit(f"FAIL {error}")

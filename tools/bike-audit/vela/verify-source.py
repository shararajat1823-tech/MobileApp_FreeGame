"""Check a recovered Vela study A source or review ZIP without exporting or extracting it."""

import argparse
import hashlib
from pathlib import Path, PurePosixPath
from zipfile import BadZipFile, ZipFile, is_zipfile


EXPECTED = "f8f463b9b09940268c2dfcae58bb76430d0c2168e9eb2250121eab8e7f1b3270"
MEMBER = PurePosixPath("studies/A/Vela.blend")


def source_digest(path):
    if not is_zipfile(path):
        with path.open("rb") as stream:
            return hashlib.file_digest(stream, "sha256").hexdigest()

    with ZipFile(path) as archive:
        matches = [
            member for member in archive.infolist()
            if PurePosixPath(member.filename).parts[-3:] == MEMBER.parts
        ]
        if len(matches) != 1:
            raise ValueError(f"Expected one {MEMBER} inside the review archive, found {len(matches)}")
        with archive.open(matches[0]) as stream:
            return hashlib.file_digest(stream, "sha256").hexdigest()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    args = parser.parse_args()
    try:
        digest = source_digest(args.source)
    except (OSError, BadZipFile, ValueError) as error:
        parser.exit(1, f"{error}\n")
    if digest != EXPECTED:
        parser.exit(1, f"Source differs from the approved study A ({digest})\n")
    print(f"Approved editable study A verified ({digest})")

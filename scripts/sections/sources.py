"""Read a restricted subset of a verified historical CNXML release into staging."""

import json
import re
import subprocess
import sys
import tarfile
from pathlib import Path

root = Path(sys.argv[1])
books = json.loads((root / "books.json").read_text())
for key in sys.argv[2:] or books:
    dest = root / key
    dest.mkdir(exist_ok=True)
    url = (
        books[key][2].replace("github.com", "codeload.github.com").replace("/blob/", "/tar.gz/")
    )
    if not re.fullmatch(
        r"https://codeload.github.com/openstax/osbooks-[a-z-]+/tar.gz/[0-9a-f]{40}", url
    ):
        raise ValueError(url)
    print("Reading", key, flush=True)
    with subprocess.Popen(
        ["curl", "--fail", "--silent", "--show-error", "--location", url],
        stdout=subprocess.PIPE,
    ) as proc:
        with tarfile.open(mode="r|gz", fileobj=proc.stdout) as tar:
            for info in tar:
                match = re.fullmatch(
                    r"[^/]+/(LICENSE|README.md|modules/(m\d+)/index.cnxml)", info.name
                )
                if match and info.isfile():
                    name = match[2] + ".cnxml" if match[2] else match[1]
                    (dest / name).write_bytes(tar.extractfile(info).read())
    assert proc.returncode == 0
    assert (dest / "LICENSE").read_text().startswith("Attribution 4.0 International")
    print("Verified", len(list(dest.glob("*.cnxml"))), "modules", flush=True)

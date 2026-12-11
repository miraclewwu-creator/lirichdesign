#!/usr/bin/env python3
"""Historical regression, not a new release approval."""
import argparse
import json
from pathlib import Path
import subprocess
import sys
import tempfile
from check import commit, git, tree, delta

BASE = "9155ec6"
GOOD = "a3765c77a2ec2f3372fe1946e83e1d144dd09d01"
BAD = "9ff4dde704f5b699d520ed5abf1b7745880e37f3"
LABELS = ["COLLECTIONS", "CONTRACT", "CONTACTS"]
LINKS = [("COLLECTIONS", "/furniture.html"),
         ("CONTRACT", "/services.html#procurement"), ("CONTACTS", "/contact.html")]

parser = argparse.ArgumentParser()
parser.add_argument("--repo", default=".")
args = parser.parse_args()
base = commit(args.repo, BASE)
changes = delta(tree(args.repo, base), tree(args.repo, GOOD))
pages = sorted(p for p in changes if p.endswith(".html"))
assert len(pages) == 27, pages
assert all(p not in changes for p in ("collections.html", "bespoke-process.html"))
plan = dict(version=1, base=base, candidate=GOOD, changes=changes, labels=LABELS,
            navigation={p: [[g, label, href] for g in ("desktop", "mobile") for label, href in LINKS]
                        for p in pages},
            must_not_publish=["collections.html", "collections/index.html", "bespoke-process.html"])
def run(candidate, base_ref, manifest):
    completed = subprocess.run([sys.executable, str(Path(__file__).with_name("check.py")),
                                "--repo", args.repo, "--base", base_ref, "--candidate", candidate,
                                "--approved-manifest", str(manifest)], capture_output=True, text=True)
    return completed.returncode, json.loads(completed.stdout)
with tempfile.TemporaryDirectory() as td:
    file = Path(td) / "historical.json"
    file.write_text(json.dumps(plan))
    good, g = run(GOOD, base, file)
    bad, b = run(BAD, base, file)
    stale, s = run(GOOD, BAD, file)
    missing, m = run(GOOD, base, Path(td) / "missing.json")
    # Prove that the wrong links and leaked page fail even when a SHA matches.
    plan["candidate"] = BAD
    file.write_text(json.dumps(plan))
    wrong, w = run(BAD, base, file)
    assert good == 0 and g["nav_links_checked"] == 162, g
    assert bad == wrong == stale == missing == 1, (b, w, s, m)
    assert "Unapproved changed path: collections.html" in w["errors"], w
    assert any("index.html: desktop/mobile link mismatch" in e for e in w["errors"]), w
    assert "Must not publish: collections.html" in w["errors"], w
    print(json.dumps({"approved_rollback":g,"unapproved_release":{"status":b["status"],
                      "examples":[e for e in b["errors"] if "collections.html" in e][:3]},
                      "wrong_links_even_with_matching_sha":w["status"],
                      "changed_base":s["status"],"missing_manifest":m["status"]},
                     ensure_ascii=False, indent=2))

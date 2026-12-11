#!/usr/bin/env python3
"""Create an UNAPPROVED candidate manifest for a human to review."""
import argparse
import json
from check import Page, commit, delta, git, tree

parser = argparse.ArgumentParser()
parser.add_argument("--repo", default=".")
parser.add_argument("--base", required=True)
parser.add_argument("--candidate", required=True)
parser.add_argument("--forbid", action="append", default=[])
a = parser.parse_args()
base, candidate = [commit(a.repo, v) for v in (a.base, a.candidate)]
before, after = [tree(a.repo, v) for v in (base, candidate)]
labels = ["COLLECTIONS", "CONTRACT", "CONTACTS"]
navigation = {}
for name, (mode, kind, oid) in after.items():
    if not name.endswith(".html") or mode not in ("100644", "100755"):
        continue
    p = Page()
    p.feed(git(a.repo, "cat-file", "blob", oid).decode())
    p.close()
    tracked = [link for link in p.nav if link[1].upper() in labels]
    if tracked:
        navigation[name] = tracked
print(json.dumps(dict(version=1, base=base, candidate=candidate, changes=delta(before, after),
                      labels=labels, navigation=navigation, must_not_publish=a.forbid),
                 ensure_ascii=False, indent=2))

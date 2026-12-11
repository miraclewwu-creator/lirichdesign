#!/usr/bin/env python3
"""Compare the exact release against a separately approved manifest. No writes."""
from collections import Counter
import argparse
from html.parser import HTMLParser
import json
import posixpath
import re
import subprocess
from urllib.parse import unquote, urljoin, urlsplit

ORIGIN = "https://lirichdesign.com"
SHA = re.compile(r"[0-9a-f]{40}")
NAV_CLASSES = {"desktop-nav": "desktop", "mobile-menu": "mobile"}


def git(repo, *args):
    return subprocess.check_output(["git", "-C", repo, *args])


def commit(repo, ref):
    return git(repo, "rev-parse", "--verify", "--end-of-options", ref + "^{commit}").decode().strip()


def tree(repo, sha):
    result = {}
    for item in git(repo, "ls-tree", "-r", "-z", sha).split(b"\0"):
        if item:
            details, name = item.split(b"\t", 1)
            mode, kind, oid = details.decode().split()
            result[name.decode()] = [mode, kind, oid]
    return result


def delta(before, after):
    return {
        p: [before.get(p), after.get(p)]
        for p in sorted(before.keys() | after.keys())
        if before.get(p) != after.get(p)
    }


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.nav = []
        self.group = None
        self.anchor = None
        self.ids = set()
        self.base = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids.add(attrs["id"])
        if tag == "base":
            self.base.append(attrs.get("href"))
        if tag == "nav":
            self.group = next((v for k, v in NAV_CLASSES.items()
                               if k in (attrs.get("class") or "").split()), None)
        if tag == "a" and self.group:
            self.anchor = [attrs.get("href"), []]

    def handle_data(self, data):
        if self.anchor is not None:
            self.anchor[1].append(data)

    def handle_endtag(self, tag):
        if tag == "a" and self.anchor is not None:
            href, chunks = self.anchor
            self.nav.append((self.group, " ".join("".join(chunks).split()), href))
            self.anchor = None
        if tag == "nav":
            self.group = None


def website_path(path):
    return "/" + (path[:-len("index.html")] if path.endswith("/index.html") or path == "index.html" else path)


def destination(source, href, base_override):
    if not href:
        raise ValueError("missing href")
    url = urlsplit(urljoin(ORIGIN + ("/" if base_override else website_path(source)), href))
    if url.scheme != "https" or url.netloc != urlsplit(ORIGIN).netloc or url.query:
        raise ValueError("not an approved same-site URL")
    path = unquote(url.path).lstrip("/")
    file = (path + "index.html") if not path or path.endswith("/") else path
    if file != posixpath.normpath(file) or file.startswith("../"):
        raise ValueError("invalid path")
    return file, unquote(url.fragment)


def verify(repo, plan, candidate, base):
    errors = []
    for key in ("base", "candidate"):
        if not isinstance(plan.get(key), str) or not SHA.fullmatch(plan[key]):
            raise ValueError("manifest must pin a full SHA: " + key)
    if plan.get("version") != 1:
        raise ValueError("unsupported manifest version")
    if candidate != plan["candidate"]:
        errors.append("Candidate does not match approved SHA")
    if base != plan["base"]:
        errors.append("Release base changed; refresh and reapprove")
    before, after = tree(repo, base), tree(repo, candidate)
    changes = delta(before, after)
    if not isinstance(plan.get("changes"), dict):
        raise ValueError("manifest has no approved file delta")
    for path in sorted(changes.keys() | plan["changes"].keys()):
        if path not in plan["changes"]:
            errors.append("Unapproved changed path: " + path)
        elif changes.get(path) != plan["changes"][path]:
            errors.append("Approved file signature mismatch: " + path)
        if path in changes and path in after and after[path][0] not in {"100644", "100755"}:
            errors.append("Unsupported file type: " + path)

    pages = {}
    def load(path):
        if path not in pages:
            if path not in after or after[path][0] not in {"100644", "100755"}:
                raise ValueError("destination is not a deployed regular file: " + path)
            p = Page()
            p.feed(git(repo, "cat-file", "blob", after[path][2]).decode())
            p.close()
            pages[path] = p
        return pages[path]

    nav = plan.get("navigation")
    labels = plan.get("labels")
    if not isinstance(nav, dict) or not isinstance(labels, list) or not labels or not nav:
        raise ValueError("missing navigation expectations")
    observed = 0
    for path in sorted(set(nav) | {p for p in changes if p in after and p.endswith(".html")}):
        try:
            page = load(path)
            if page.base and page.base != ["/"]:
                errors.append(path + ": unexpected base URL override")
            actual = Counter((g, label, href) for g, label, href in page.nav if label.casefold() in {
                label.casefold() for label in labels})
            if path not in nav:
                if actual:
                    errors.append(path + ": missing approved navigation map")
                continue
            expected = Counter(tuple(x) for x in nav[path])
            if actual != expected:
                errors.append(f"{path}: desktop/mobile link mismatch; expected {list(expected.elements())}; got {list(actual.elements())}")
            for (group, label, href) in actual:
                observed += actual[group, label, href]
                file, frag = destination(path, href, page.base)
                result = load(file)
                if frag and frag not in result.ids:
                    errors.append(f"{path}: {label} fragment missing: {href}")
        except (ValueError, UnicodeError) as ex:
            errors.append(f"{path}: {ex}")
    for path in plan.get("must_not_publish", []):
        if path in after:
            errors.append("Must not publish: " + path)
    return {"status": "fail" if errors else "pass", "base": base, "candidate": candidate,
            "changed_paths": len(changes), "nav_pages_checked": len(nav),
            "nav_links_checked": observed, "errors": errors}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--repo", default=".")
    parser.add_argument("--approved-manifest", required=True)
    parser.add_argument("--base", required=True)
    parser.add_argument("--candidate", required=True)
    args = parser.parse_args()
    try:
        with open(args.approved_manifest, encoding="utf-8") as f:
            plan = json.load(f)
        report = verify(args.repo, plan, commit(args.repo, args.candidate), commit(args.repo, args.base))
    except (OSError, ValueError, KeyError, TypeError, subprocess.CalledProcessError) as ex:
        report = {"status": "fail", "errors": [str(ex)]}
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return int(report["status"] != "pass")


if __name__ == "__main__":
    raise SystemExit(main())

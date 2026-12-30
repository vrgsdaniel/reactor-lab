"""Resolve a stable release and its previous APK from GitHub release metadata."""
import json
import re
import sys


def version(tag):
    part = r"(0|[1-9][0-9]{0,2})"
    match = re.fullmatch("v" + r"\.".join([part] * 3), tag)
    if match:
        major, minor, patch = map(int, match.groups())
        return 2 + major * 1_000_000 + minor * 1_000 + patch


def resolve(tag, releases):
    code = version(tag)
    stable = {r["tag_name"]: r for r in releases if not r["draft"] and not r["prerelease"]}
    if not code or tag not in stable:
        raise ValueError("Expected a published stable vMAJOR.MINOR.PATCH release")
    previous = {}
    for name, release in stable.items():
        filename = f"Reactor-Lab-{name}.apk"
        if version(name) and any(a["name"] == filename for a in release["assets"]):
            if version(name) >= code:
                raise ValueError("Refusing to overwrite or downgrade an existing APK")
            previous[version(name)] = name
    return code, previous[max(previous)] if previous else ""


if __name__ == "__main__":
    pages = json.load(sys.stdin)
    code, previous = resolve(sys.argv[1], [r for page in pages for r in page])
    print(f"code={code}")
    print(f"previous={previous}")

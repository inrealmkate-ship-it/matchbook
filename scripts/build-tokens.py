#!/usr/bin/env python3
"""Turns tokens.json into CSS variables. Run after changing tokens.json."""
import json, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
tokens = json.loads((root / "tokens.json").read_text())
BRAND = "raspberry"


def resolve(value):
    match = re.fullmatch(r"\{(.+)\}", value)
    if not match:
        return value
    path = match.group(1).split(".")
    if path[0] == "brand":
        path.insert(1, BRAND)
    node = tokens
    for key in path:
        node = node[key]
    return resolve(node["$value"])


def walk(node, path):
    if "$value" in node:
        yield path, resolve(node["$value"])
        return
    for key, child in node.items():
        if not key.startswith("$"):
            yield from walk(child, path + [key])


lines = ["/* Made by scripts/build-tokens.py from tokens.json. Do not edit by hand. */", ":root {"]
for group, prefix in (("semantic", []), ("space", ["space"]), ("font", ["font"])):
    for path, value in walk(tokens[group], prefix):
        lines.append(f"  --{'-'.join(path)}: {value};")
lines.append("}")
(root / "site/css/tokens.css").write_text("\n".join(lines) + "\n")

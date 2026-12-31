"""Compile portable content from mobile assets, without a JS runtime at play time."""
from pathlib import Path
import ast
import json
import re
import sys

assets = Path(__file__).resolve().parents[2] / "app/src/main/assets"


def read(name):
    return (assets / name).read_text(encoding="utf-8")


def literal(text):
    return "\n".join(json.dumps(text[i:i + 96], ensure_ascii=False) for i in range(0, len(text), 96))


def book(name):
    return json.loads(read(name).split("=", 1)[1].strip().removesuffix(";"))


def chapters(name, items):
    yield f"static const Chapter {name}[] = {{"
    for label, paras in items:
        yield "{" + literal(label) + ",\n" + literal("\n\n".join(paras)) + "},"
    yield "};"


def world():
    yield "/* Generated from app/src/main/assets by desktop/assets/build-world.py. */"
    # Only literal data. If the mobile source changes schema, stop the
    # package build instead of silently shipping a stale list or stale timers.
    yard = read("farm-yard.js")
    crop_map = re.search(r"const\s+crops\s*=\s*\{([^}]+)\}", yard)[1]
    names = dict(re.findall(r"(\w+)\s*:\s*'([^']+)'", crop_map))
    mix = ast.literal_eval(re.search(r"const\s+mix\s*=\s*(\[[^\]]+\])", yard)[1])
    if not mix or set(names) != set(mix):
        raise ValueError("FarmYard crop names and seed rotation differ")
    yield "static const Crop crops[] = {"
    for key in mix:
        yield "{" + literal(key) + "," + literal(names[key]) + "},"
    yield "};"
    capacity = int(re.search(r"capacity\s*=\s*(\d+)", yard)[1])
    minute = int(re.search(r"minute\s*=\s*(\d+)", yard)[1])
    sprout = int(re.search(r"ms\s*>=\s*(\d+)\s*\?\s*'sprout'", yard)[1])
    if not (0 < capacity < 100 and 0 < sprout < minute and minute % 1000 == sprout % 1000 == 0):
        raise ValueError("Unexpected FarmYard watering rules")
    yield f"enum {{ CAN = {capacity}, SPROUT_SEC = {sprout // 1000}, RIPE_SEC = {minute // 1000} }};"

    worth = book("farm-day-worth-text.js")
    letters = book("farm-on-time-text.js")
    yield 'static const char *const titles[] = {' + literal(worth["title"]) + ', "On Time"};'
    yield from chapters("worth", [
        (c["title"], [part["title"], *c["paras"]])
        for part in worth["parts"] for c in part["chapters"]
    ] + [("About this book", [worth["sub"], worth["about"], worth["note"]])])
    yield from chapters("on_time", [
        (f'{m["from"]}  /  {m["date"]}', [m["subject"], *m["paragraphs"]])
        for m in letters["letters"]
    ] + [("Notes", [f"[{n}] {s}" for n, s in letters["notes"].items()])])


if __name__ == "__main__":
    output = Path(sys.argv[1])
    if output.name == "version.h":
        version = json.loads(read("ancestral-checkpoint.json"))["version"]
        content = f"#define ANCESTRAL_VERSION {literal(version)}"
    else:
        content = "\n".join(world())
    output.write_text(content + "\n", encoding="utf-8")

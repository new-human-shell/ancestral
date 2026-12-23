"""Exercise the installed Ancestral release on a clean emulator, entirely offline."""
import os
import re
import subprocess as sp
import time
import xml.etree.ElementTree as ET

PACKAGE = "org.rootenterprise.ancestral"
DUMP = f"/data/local/tmp/ancestral-records-{os.getpid()}.xml"


def adb(*args):
    return sp.check_output(["adb", "-e", *args], timeout=25,
                           stderr=sp.STDOUT).decode(errors="replace")


def launch():
    adb("shell", "am", "force-stop", PACKAGE)
    adb("shell", "am", "start", "-W", "-n", PACKAGE + "/.MainActivity")


def visible(width, height, outside_dialog):
    adb("shell", "uiautomator", "dump", DUMP)
    tree = ET.fromstring(adb("exec-out", "cat", DUMP))

    def walk(node):
        kind = node.get("class", "")
        resource = node.get("resource-id", "").split("/")[-1]
        if node.get("visible-to-user") == "false":
            return
        if outside_dialog and (kind.endswith("Dialog") or resource.startswith("ws-")):
            return
        box = re.findall(r"-?\d+", node.get("bounds", ""))
        if node.get("package") == PACKAGE and len(box) == 4:
            x, y, right, bottom = map(int, box)
            x, y, right, bottom = max(x, 0), max(y, 0), min(width, right), min(height, bottom)
            if x < right and y < bottom:
                for key in ("text", "content-desc"):
                    label = " ".join(node.get(key, "").lower().split())
                    if label:
                        yield (label, kind.endswith("Button"), node.get("enabled") != "false",
                               (x + right) // 2, (y + bottom) // 2)
        for child in node:
            yield from walk(child)

    return list(walk(tree))


def run():
    width, height = map(int, re.findall(r"(\d+)x(\d+)", adb("shell", "wm", "size"))[-1])

    def look(label, *, tap=False, scroll=False, page=False, exact=False):
        target = label.lower()
        for trial in range(10):
            time.sleep(.5)
            try:
                rows = visible(width, height, page)
            except (sp.SubprocessError, ET.ParseError):
                continue
            found = [r for r in rows if (r[0] == target if exact else target in r[0])
                     and (not tap or r[2] and len(r[0]) < 120)]
            # Android can report the two-line caption or just its visible
            # "Agent" label in place of the accessible name on narrow screens.
            if not found and target == "connect agent":
                found = [r for r in rows if r[0] in ("agent", "connectagent") and r[2]]
            if found:
                best = min(found, key=lambda r: (not r[1], r[0] != target, len(r[0])))
                if tap:
                    adb("shell", "input", "tap", str(best[3]), str(best[4]))
                print("Tapped" if tap else "Found", label, flush=True)
                return rows
            if scroll and trial >= 1:
                adb("shell", "input", "swipe", str(width // 2), str(height * 76 // 100),
                    str(width // 2), str(height * 47 // 100), "450")
        raise AssertionError("Timed out waiting for " + label)

    def empty_home():
        # Require the visible household row. An example in a closed workshop
        # mentions Susie, so only a person label counts as a restored record.
        look("Welcome home", page=True)
        rows = look("Add family", page=True, scroll=True)
        if any(re.match(r"^susie\b", r[0]) for r in rows):
            raise AssertionError("Susie is still on Home")
        # The actual Family empty state also rules out an off-screen member.
        look("Family", tap=True, page=True, exact=True)
        look("Know your people", page=True, scroll=True)

    launch()
    empty_home()
    look("Connect agent", tap=True)
    look("Add someone", tap=True, scroll=True)
    look("Add Susie to Family", tap=True, scroll=True)
    look("All family", page=True)
    look("Susie", page=True, exact=True)
    look("All family", tap=True, page=True)
    look("Your profile", page=True)
    look("Susie", page=True, scroll=True)
    launch()
    look("Welcome home", page=True)
    look("Family", tap=True, exact=True, page=True)
    look("Your profile", page=True)
    look("Susie", page=True, scroll=True)
    look("Connect agent", tap=True)
    look("Undo last family edit", tap=True, scroll=True)
    empty_home()
    launch()
    empty_home()
    print("Ancestral saved Susie across restart, then preserved Undo across restart.", flush=True)


if __name__ == "__main__":
    if not any(adb("shell", "getprop", key).strip() == "1"
               for key in ("ro.kernel.qemu", "ro.boot.qemu")):
        raise SystemExit("Select a clean Android SDK emulator.")
    try:
        run()
    finally:
        adb("shell", "rm", "-f", DUMP)

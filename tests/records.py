"""Exercise the installed Ancestral release on a clean emulator, entirely offline."""
import os
import re
import subprocess as sp
import time
import xml.etree.ElementTree as ET

PACKAGE = "org.rootenterprise.ancestral"
DUMP = "/data/local/tmp/check.xml"


def adb(*args):
    return sp.check_output(["adb", "-e", *args], timeout=25,
                           stderr=sp.STDOUT).decode(errors="replace")


def launch(stop=True):
    if stop:adb("shell","am","force-stop",PACKAGE)
    print(adb("shell","am","start","-W","-n",PACKAGE+"/.MainActivity"),flush=True)


def visible(width, height, outside_dialog):
    info=adb("shell","uiautomator","dump",DUMP)
    xml=adb("exec-out","cat",DUMP)
    try: tree=ET.fromstring(xml)
    except ET.ParseError:
        print(info,xml[:140],flush=True)
        raise
    rows=[]
    for node in tree.iter("node"):
        line=" ".join((node.get("text","")+" "+node.get("content-desc","")).split()).lower()
        x,y,r,b=map(int,re.findall(r"-?\d+",node.get("bounds")))
        if node.get("package")!=PACKAGE:
            if line=="wait" and node.get("clickable")=="true" and node.get("package")=="android":
                adb("shell","input","tap",str((x+r)//2),str((y+b)//2))
            continue
        if line and x<r and y<b and b>0 and y<height:
            rows.append((line,node.get("class","").endswith("Button"),node.get("enabled")!="false",(x+r)//2,(y+b)//2))
    if not rows:
        print("No app rows",[(n.get("package"),n.get("class"),n.get("text","")[:35]) for n in list(tree.iter("node"))[:12]],flush=True)
    return rows


def run():
    width, height = map(int, re.findall(r"(\d+)x(\d+)", adb("shell", "wm", "size"))[-1])

    def look(label, *, tap=False, scroll=False, page=False, exact=False):
        target = label.lower()
        rows = []
        for trial in range(8):
            time.sleep(.85)
            try:
                rows = visible(width, height, page)
            except (sp.SubprocessError, ET.ParseError) as e:
                print(str(e)[:120],flush=True)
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
        print("Available controls", [r[0][:70] for r in rows][:36],flush=True)
        raise AssertionError("Timed out waiting for " + label)

    def empty_home():
        # Require the visible household row. An example in a closed workshop
        # mentions Susie, so only a person label counts as a restored record.
        rows = look("Connect agent", page=True)
        if any(re.match(r"^susie\b", r[0]) for r in rows):
            raise AssertionError("Susie is still on Home")
        # The actual Family empty state also rules out an off-screen member.
        look("Family", tap=True, page=True, exact=True)
        look("Know your people", page=True, scroll=True)

    launch(False)
    look("Settings", tap=True, exact=True)
    look("Connect agent", tap=True)
    look("Add someone", tap=True, scroll=True)
    look("Add Susie to Family", tap=True, scroll=True)
    look("All family", page=True)
    look("Susie", page=True, exact=True)
    look("All family", tap=True, page=True)
    look("Your profile", page=True)
    look("Susie", page=True, scroll=True)
    launch()
    look("Settings", tap=True, exact=True)
    look("Family", tap=True, exact=True, page=True)
    look("Your profile", page=True)
    look("Susie", page=True, scroll=True)
    look("Connect agent", tap=True)
    look("Undo last family edit", tap=True, scroll=True)
    empty_home()
    launch()
    look("Settings", tap=True, exact=True)
    empty_home()
    print("Ancestral saved Susie across restart, then preserved Undo across restart.", flush=True)


if __name__ == "__main__":
    if not any(adb("shell", "getprop", key).strip() == "1"
               for key in ("ro.kernel.qemu", "ro.boot.qemu")):
        raise SystemExit("Select a clean Android SDK emulator.")
    try:
        run()
    except Exception:
        print([l[:220] for l in adb("logcat","-d","-s","chromium:E","AndroidRuntime:E").splitlines() if "Uncaught" in l or "FATAL" in l][:6])
        raise
    finally:
        adb("shell", "rm", "-f", DUMP)

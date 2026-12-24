"""Exercise reviewed edits, undo, snippet state and Codex proposals through a real PTY."""
import contextlib
import json
import os
from pathlib import Path
import tempfile

from pty_app import Session


def click(row):
    return f"\x1b[<0;5;{row}M"


with tempfile.TemporaryDirectory() as temp:
    tmp = Path(temp)
    home = tmp / "family"
    env = {**os.environ, "ANCESTRAL_HOME": str(home), "PATH": str(tmp) + os.pathsep + os.environ["PATH"]}
    changes = tmp / "changes.json"
    changes.write_text(json.dumps([{"op": "addProject", "title": "Bean trials"}]))
    original = {
        "format": "agent-snippets", "app": "Ancestral", "version": 1, "items": [
            {
                "id": "bc53c3937815a0764d48eb143b7c670a", "enabled": True, "states": {},
                "tool": {
                    "title": "Field notebook", "place": "home",
                    "blocks": [
                        {"type": "note", "label": "Observation", "key": "note"},
                        {"type": "check", "label": "Watered", "key": "watered", "start": 0},
                    ],
                },
            }
        ],
    }
    mobile = tmp / "android-snippets.json"
    mobile.write_text(json.dumps(original))
    exported = tmp / "exported.json"
    codex = tmp / "codex"
    # A local command fixture, with no network or account, exercises exec, JSON parsing and review.
    codex.write_text("""#!/usr/bin/env python3
import json, pathlib, sys
args = sys.argv[1:]
assert args[0] == "exec" and "--ephemeral" in args
assert args[args.index("--sandbox") + 1] == "read-only"
assert "Add an orchard." in sys.stdin.read()
path = pathlib.Path(args[args.index("--output-last-message") + 1])
path.write_text(json.dumps([{"op":"addProject","title":"Orchard"}]))
""")
    codex.chmod(0o700)

    with contextlib.closing(Session(env, "xterm-256color")) as app:
        app.expect("Farm lane")
        app.press("m", "The homestead")
        app.press("4", "Review changes from a JSON file")
        app.press(click(4), "Open file path")
        app.press(str(changes) + "\r", "Proposed family changes")
        assert not (home / "family.json").exists()
        app.press("\r", "Save these changes?")
        app.press("y", "Changes saved. Undo is available")
        assert json.loads((home / "family.json").read_text())["projects"][0]["title"] == "Bean trials"
        app.press("\r", "Undo last agent change")
        app.press(click(5), "Undo last change?")
        app.press("y", "Review changes from a JSON file")
        assert json.loads((home / "family.json").read_text())["projects"] == []

        app.press(click(6), "Open file path")
        app.press(str(mobile) + "\r", "Import snippets?")
        app.press("y", "Field notebook")
        app.press(click(10), "Disable tool")
        app.press("\r", "Observation")
        app.press(click(3), "Edit note")
        app.press("Radishes sprouted.\r", "Observation   Radishes sprouted.")
        app.press(click(4), "Watered   1")
        app.press("q", "Agent workshop")
        app.press(click(7), "Save to file path")
        app.press(str(exported) + "\r", "Review changes from a JSON file")
        result = json.loads(exported.read_text())
        assert result["items"][0]["tool"] == original["items"][0]["tool"]
        assert result["items"][0]["states"]["@"] == {"note": "Radishes sprouted.", "watered": 1}

        app.press(click(3), "Describe a family change")
        app.press("Add an orchard.\r", "Proposed family changes")
        assert json.loads((home / "family.json").read_text())["projects"] == []
        app.press("\r", "Save these changes?")
        app.press("y", "Changes saved. Undo is available")
        assert json.loads((home / "family.json").read_text())["projects"][0]["title"] == "Orchard"
        app.press("\r", "Review changes from a JSON file")
        app.press("q", "The homestead")
        app.press("q","Farm lane")
        os.write(app.master, b"q")
        app.process.wait(timeout=3)
        assert app.process.returncode == 0

    print("Workshop verified: preview, apply, undo, mobile snippet import, editable state, export and a local Codex command fixture.")

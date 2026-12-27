"""Drive the native app through a PTY; no X server, browser, or private records."""
import contextlib
import json
import os
from pathlib import Path
import tempfile
from pty_app import Session, run_cli


with tempfile.TemporaryDirectory() as directory:
    tmp = Path(directory)
    env = {**os.environ, "ANCESTRAL_HOME": str(tmp / "homestead")}
    fixture = {
        "version": 1, "profile": {"id": "self", "name": "Test gardener", "relation": "Me"},
        "members": [], "projects": [], "drafts": {}, "settings": {"revenueGoal": 1500},
        "heartStart": {"version": 1, "people": {}}, "extension": {"keep": [1, "two"]},
    }
    seed, exported = tmp / "seed.json", tmp / "exported.json"
    seed.write_text(json.dumps(fixture))
    run_cli(env, "--import", seed)
    run_cli(env, "--export", exported)
    assert json.loads(exported.read_text()) == fixture
    seed.write_text("null")
    run_cli(env, "--import", seed, good=False)

    with contextlib.closing(Session(env, "linux")) as app:
        app.expect("Farm lane")
        app.press("m", "The homestead")
        app.press("1", "Open a profile")
        app.press("\r", "What name do you use")
        app.press("Fern\r", "Edit profile")
        # Rows occupy one line on this display. Pick the notes field directly by index.
        app.press("jjjjjj\r", "Edit the text below")
        app.press("Greenhouses and café\r", "Things they like   ·   Greenhouses")
        app.press("q", "Open a profile")
        app.press("q", "The homestead")
        app.press("2", "Projects for the family")
        app.press("\r", "What would you like to build")
        app.press("Seed library\r", "Idea board")
        app.press("\r", "+  Add task")
        app.press("\r", "What is the next step")
        app.press("Collect packets\r", "[ ]  Collect packets")
        app.press("\r", "Open task")
        app.press("\r", "Completed task")
        app.press("q", "[x]  Collect packets")
        app.press("q", "Idea board")
        app.press("q", "Projects for the family")
        app.press("q", "The homestead")
        app.press("q","Farm lane")
        os.write(app.master, b"q")
        app.process.wait(timeout=3)
        assert app.process.returncode == 0

    with contextlib.closing(Session(env, "xterm-256color")) as app:
        app.expect("Farm lane")
        app.press("m", "The homestead")
        app.press("\x1b[<0;6;6M", "Open a profile")
        app.press("\x1b[<0;8;9M", "Open conversation")
        # A profile opens in read view. Private notes are a separate explicit action.
        app.press("\x1b[<0;8;7M", "Add a private note")
        app.press("\r", "Note category")
        app.press("\r", "Add a private note")
        app.press("\x1b[200~First harvest\x1b[201~\r", "Memory   ·   First harvest")
        app.press("q", "Edit profile")
        app.press("q", "Open a profile")
        app.press("q", "The homestead")
        app.press("5", "Settings & backups")
        app.press("\x1b[<0;8;9M", "Planned collaboration revenue")
        app.press("\x152500\r", "Harvest goal   ·   $2500")
        app.press("q", "The homestead")
        app.press("q","Farm lane")
        os.write(app.master, b"q")
        app.process.wait(timeout=3)

    run_cli(env, "--export", exported)
    after = json.loads(exported.read_text())
    member = after["members"][0]
    assert member["likes"] == "Greenhouses and café"
    assert member["privateNotes"][0]["body"] == "First harvest"
    assert after["settings"]["revenueGoal"] == 2500
    assert after["projects"][0]["tasks"][0]["done"] is True
    assert after["extension"] == fixture["extension"]
    print("Native TTY verified: Linux console controls, Unicode, click, profiles, private notes, ideas, tasks, settings, backup round trip.")

    # A tap opens the profile. A long press moves the entire record, including
    # unknown fields, without disturbing the pinned profile or linked tasks.
    people = [member] + [
        {"id": f"id-{i}", "name": f"Guest {i}", "custom": [i, "kept"]} for i in range(21)
    ]
    after["members"] = people
    seed.write_text(json.dumps(after))
    run_cli(env, "--import", seed)
    with contextlib.closing(Session(env, "xterm-256color")) as app:
        app.expect("Farm lane")
        app.press("m1", "Hold and drag")
        app.press("\x1b[<0;8;9M\x1b[<0;8;9m", "Open conversation")
        app.press("q", "Hold and drag")
        app.press("\x1b[<0;8;9M", "Moving   ·")
        app.press("\x1b[<32;8;11M", "Moving   ·")
        run_cli(env, "--export", exported)
        assert json.loads(exported.read_text()) == after
        app.press("\x1b[<0;8;11m", "Hold and drag")
        people.insert(2, people.pop(0))
        run_cli(env, "--export", exported)
        assert json.loads(exported.read_text()) == after
        # Releasing over the pinned self row cancels the drag.
        app.press("\x1b[<0;8;11M\x1b[<32;8;9M\x1b[<0;8;8m", "Hold and drag")
        run_cli(env, "--export", exported)
        assert json.loads(exported.read_text()) == after
    with contextlib.closing(Session(env, "linux")) as app:
        app.expect("Farm lane")
        app.press("m1", "Open a profile")
        app.press("jjjjj ", "Moving   ·")
        app.press("\x1b[F\r", "Open a profile")
        people.append(people.pop(2))
        run_cli(env, "--export", exported)
        assert json.loads(exported.read_text()) == after
        app.press(" ", "Moving   ·")
        app.press("\x1b[H\x1b", "Open a profile")
        run_cli(env, "--export", exported)
        assert json.loads(exported.read_text()) == after
        app.press(" ", "Moving   ·")
        app.press("\x1b[H\r", "Open a profile")
        people.insert(0, people.pop())
        run_cli(env, "--export", exported)
        assert json.loads(exported.read_text()) == after
    print("Family order verified across mouse drag, keyboard moves, cancellation and backup.")

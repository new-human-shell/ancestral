"""Teach a resident through the same terminal used by the AppImage, with a local Codex fixture."""
import contextlib
import json
import os
from pathlib import Path
import tempfile

from pty_app import Session, run_cli

with tempfile.TemporaryDirectory() as directory:
    tmp = Path(directory)
    home = tmp / "home"
    env = {**os.environ, "ANCESTRAL_HOME": str(home), "PATH": str(tmp) + os.pathsep + os.environ["PATH"],
           "VOICE_FIXTURE": str(tmp)}
    backup = tmp / "family-backup.json"
    member = {"id": "one", "name": "Rowan", "relation": "Wife", "likes": "Rabbits", "age": 36,
              "notes": "secret-marker", "phone": "+10005551234"}
    family = {"version": 1, "members": [member, {"id": "two", "name": "Unrelated person", "relation": "Parent"}],
              "profile": {"id": "self", "name": "Alex"}, "projects": [], "settings": {}, "drafts": {}}
    backup.write_text(json.dumps(family))
    run_cli(env, "--import", backup)
    # Exercise the full input, including multiline paste and editing after a long note.
    description = "Calls me 小苗 and checks the seedlings. 🌱\n" * 1700
    guide = description + "Remembers the last row."
    lines = ["Pip, the %s seedlings need water before lunch." % kind for kind in
             ["pea", "basil", "dill", "fennel", "kale", "carrot", "sage", "bean"]]

    codex = tmp / "codex"
    codex.write_text("""#!/usr/bin/env python3
import json, os, pathlib, sys
from pathlib import Path
tmp = Path(os.environ["VOICE_FIXTURE"])
request = sys.stdin.read()
assert "secret-marker" not in request and "Unrelated person" not in request and "+10005551234" not in request
ctx = json.loads(request[request.rindex("\\n{")+1:])
assert ctx["guidance"] == (tmp / 'guide').read_text()
assert ctx["personId"] == "one" and ctx["personName"] == "Rowan" and ctx["listenerName"] == "Alex"
assert ctx["relationship"] == "Wife" and ctx["age"] == 36 and ctx["likes"] == "Rabbits"
assert set(ctx) == {"guidance","personId","personName","listenerName","relationship","age","likes","knows","skills"}
reply = json.loads((tmp / 'reply').read_text())
Path(sys.argv[sys.argv.index('--output-last-message')+1]).write_text(json.dumps(reply))
""")
    codex.chmod(0o700)
    (tmp / 'guide').write_text(guide)
    valid = {"version": 1, "personId": "one", "personName": "Rowan", "lines": lines}
    reply = tmp / 'reply'
    reply.write_text(json.dumps({**valid, "personId": "two"}))

    def enter(app):
        app.expect("Enter Our house")
        app.press(" ", "Our house")
        app.press("aaaaawwww", "Talk to Rowan")
        app.press(" ", "Teach their voice")

    with contextlib.closing(Session(env, 'xterm-256color')) as app:
        enter(app)
        app.press("v", "Tell Codex how they speak")
        app.press("\x1b[200~" + description + "\x1b[201~Remembers the last row.", "Remembers the last row.")
        app.press("\r", "The reply needs this person's ID")
        assert "voice" not in json.loads((home/'family.json').read_text())['members'][0]
        app.press("\r", "Tell Codex how they speak")
        reply.write_text(json.dumps({**valid,"lines": [lines[0]] * 8}))
        app.press("\r", "The reply needs this person's ID")
        app.press("\r", "Tell Codex how they speak")
        reply.write_text(json.dumps(valid))
        app.press("\r", "seedlings need water")
        data = json.loads((home/'family.json').read_text())
        assert data["members"][0]["voice"] == {"version":1, "guidance":guide, "lines":lines}
        assert "voice" not in data["members"][1]
        for _ in range(7):
            app.press("\r", "Talk to Rowan")
            app.press(" ", "seedlings need water")

    run_cli(env, "--export", backup)
    assert json.loads(backup.read_text())["members"][0]["voice"] == data["members"][0]["voice"]
    with contextlib.closing(Session(env, 'linux')) as app:
        enter(app)
        app.press("v", "Tell Codex how they speak")
        # An edit in another process while the request is pending must survive.
        changed = json.loads((home/'family.json').read_text())
        changed['members'][0]['name'] = 'Updated elsewhere'
        (home/'family.json').write_text(json.dumps(changed))
        app.press("\r", "Family changed in another window")
        assert json.loads((home/'family.json').read_text()) == changed

print("Farm voice verified: per-person JSON, scoped prompt, failed replies, immediate dialogue, backups and concurrent edits.")

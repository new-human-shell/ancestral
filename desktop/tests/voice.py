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
    # Exercise the full input, including multiline paste and editing after a long note.
    description = "Calls me 小苗 and checks the seedlings. 🌱\n\n\n\n\n" * 1700
    guide = description + "Remembers the last row."
    lines = ["Pip, the %s seedlings need water before lunch." % kind for kind in
             ["pea", "basil", "dill", "fennel", "kale", "carrot", "sage", "bean"]]

    legacy = "Calls me Pip."
    original = {"version":1, "guidance":legacy, "lines":["Old greeting " + str(i) for i in range(8)]}
    member["voice"] = original
    backup.write_text(json.dumps(family))
    run_cli(env, "--import", backup)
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
    (tmp / 'guide').write_text(legacy + '\n\n' + guide)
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
        app.press("v", "Earlier note")
        app.press("\r", "How do they speak")
        app.press("\x1b[200~" + description + "\x1b[201~Remembers the last row.", "Remembers the last row.")
        app.press("\r", "Voice history")
        data = json.loads((home/'family.json').read_text())
        notes = data["members"][0]["voiceNotes"]
        assert [note["text"] for note in notes] == [legacy, guide]
        assert notes[0] == {"id":"legacy", "createdAt":None, "deletedAt":None, "text":legacy}
        assert notes[1]["createdAt"].endswith("Z") and notes[1]["id"] and notes[1]["deletedAt"] is None
        assert data["members"][0]["voice"] == original
        assert "voiceNotes" not in data["members"][1]
        app.press("j\r", "The reply needs this person's ID")
        assert json.loads((home/'family.json').read_text()) == data
        app.press("\r", "Voice history")
        reply.write_text(json.dumps({**valid,"lines": [lines[0]] * 8}))
        app.press("\r", "The reply needs this person's ID")
        app.press("\r", "Voice history")
        reply.write_text(json.dumps(valid))
        app.press("\r", "seedlings need water")
        data = json.loads((home/'family.json').read_text())
        taught = {"version":1, "guidance":legacy + "\n\n" + guide, "lines":lines}
        assert data["members"][0]["voice"] == taught
        assert data["members"][0]["voiceHistory"] == [
            {"noteIds":["legacy"],"lines":original["lines"]}, {"noteIds":[n["id"] for n in notes],"lines":lines}]
        assert "voice" not in data["members"][1]
        for _ in range(7):
            app.press("\r", "Talk to Rowan")
            app.press(" ", "seedlings need water")

    run_cli(env, "--export", backup)
    assert json.loads(backup.read_text())["members"][0]["voice"] == data["members"][0]["voice"]
    with contextlib.closing(Session(env, 'linux')) as app:
        enter(app)
        app.press("v", "Voice history")
        app.press("jjjj\r", "Read note")
        app.press("\r", "Calls me 小苗")
        app.press("\x1b[F", "Remembers the last row.")
        app.press("q", "Voice history")
        app.press("\r", "Move to trash")
        app.press("j\r", "Trash (1)")
        trashed = json.loads((home/'family.json').read_text())['members'][0]
        assert trashed['voice'] == original and trashed["voiceNotes"][1]["deletedAt"]
        app.press("\x1b[Hjj\r", "Trashed voice notes")
        app.press("j\r", "Restore note")
        app.press("j\r", "Back to voice history")
        restored = json.loads((home/'family.json').read_text())['members'][0]
        assert restored == data['members'][0]
        app.press("q", "Voice history")
        app.press("\r", "How do they speak")
        app.press("A third independent note.\r", "Trash (0)")
        current = json.loads((home/'family.json').read_text())
        assert [note['text'] for note in current['members'][0]['voiceNotes']] == [legacy, guide, 'A third independent note.']
        assert current['members'][0]['voice'] == taught
        # Removing a generated note with an ungenerated note still active selects a safe subset.
        app.press("\x1b[Hjjjj\r", "Move to trash")
        app.press("j\r", "Trash (1)")
        assert json.loads((home/'family.json').read_text())['members'][0]['voice'] == original
        # Removing the only remaining generated input falls back to the default dialogue.
        app.press("\x1b[Hjjj\r", "Move to trash")
        app.press("j\r", "Trash (2)")
        assert "voice" not in json.loads((home/'family.json').read_text())['members'][0]
        # An edit in another process during note entry must survive. Preserve the draft on conflict.
        app.press("\x1b[H\r", "How do they speak")
        changed = json.loads((home/'family.json').read_text())
        changed['members'][0]['name'] = 'Updated elsewhere'
        (home/'family.json').write_text(json.dumps(changed))
        app.press("Pending edit\r", "Family changed in another window")
        app.press("\r", "Pending edit")
        assert json.loads((home/'family.json').read_text()) == changed

print("Verified per-person voice history, long notes, scoped generation, backups, trash, restore and concurrent edits.")

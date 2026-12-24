"""Exercise the same farm that ships in the raw terminal and in Electron."""
import contextlib
import json
import os
from pathlib import Path
import tempfile

from pty_app import Session, run_cli

with tempfile.TemporaryDirectory() as directory:
    tmp=Path(directory)
    save=tmp/'homestead'
    env={**os.environ, 'ANCESTRAL_HOME':str(save)}
    backup=tmp/'family.json'
    backup.write_text(json.dumps({
        "version":1,"profile":{"id":"self","name":"Alex"},
        "members":[
            {"id":"one","name":"Rowan","relation":"My wife"},
            {"id":"two","name":"Kit","relation":"step-daughter","birthday":"2020-10-12"},
            {"id":"three","name":"Fern","relation":"Mom"}],
        "projects":[],"settings":{},"drafts":{}
    }))
    run_cli(env,"--import",backup)
    with contextlib.closing(Session(env, 'xterm-256color')) as app:
        app.expect("Enter Our house")
        app.press(" ", "Our house")
        # Entry is south of the two residents; walk toward Rowan at the window.
        app.press("aaaaawwww", "Talk to Rowan")
        app.press(" ", "Farm greeting")
        app.press("\r", "Talk to Rowan")
        app.press("aaaw", "Use house phone")
        app.press(" ", "Fern")
        app.press("\r", "Add a mobile number to this profile first.")
        app.press("\r","Use house phone")
        app.press("\x1b","Farm lane")
        app.press("a"*32, "Enter Fern’s house")
        app.press(" ", "ANCESTRAL  /  Fern’s house")
        app.press("aaaaawwww", "Talk to Fern")
        app.press("m", "The homestead")
        app.press("6","Homes & residents")
        app.press("j\r", "Name this house")
        app.press("Granary\r","Rename   ·   Granary")
        # First resident: Room assignment can explicitly override automatic spouses.
        app.press("j\r","Where they live")
        app.press("jjjj\r","Rowan   ·   Granary")
        app.press("q","The homestead")
        app.press("q","ANCESTRAL  /  Granary")
        app.press("\x1b","Farm lane")
        os.write(app.master,b"q")
        app.process.wait(timeout=3)
        assert app.process.returncode == 0
    run_cli(env,"--export",backup)
    after=json.loads(backup.read_text())
    assert after["farm"]["names"]=={"kin:three":"Granary"}
    assert after["farm"]["residence"]=={"one":"kin:three"}
    print("Farm verified: main house, nearby family, phone routing, neighbor lane, renaming and moving residents.")

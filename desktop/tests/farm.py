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

with tempfile.TemporaryDirectory() as directory:
    tmp=Path(directory)
    env={**os.environ,'ANCESTRAL_HOME':str(tmp/'home')}
    with contextlib.closing(Session(env,'xterm-256color')) as app:
        app.expect("Enter Our house")
        # Only combined movement on both axes takes us out of reach in two presses.
        app.press("33","Your farmhouse is beside the lane.")
        app.press("77","Enter Our house")
        app.press("m","The homestead")
        app.press("1","Add pet")
        app.press("j\r","Kind of pet")
        app.press("\r","Breed or coat")
        app.press("j\r","What is their name?")
        app.press("Juniper\r","Golden Retriever")
        app.press("\r","Edit pet")
        app.press("j\r","Kind of pet")
        app.press("j\r","Breed or coat")
        app.press("jj\r","Black Cat")
        app.press("q","Black Cat")
        app.press("q","Add pet")
        app.press("q","The homestead")
        app.press("q","Farm lane")
        app.press(" ","Our house")
        app.press("aaaaawwww","Pet Juniper")
        app.press(" ","A soft purr starts up.")
        app.press("\r","Pet Juniper")
        app.press(" ","A curled tail brushes your ankles.")
    backup=tmp/'pet.json'
    run_cli(env,"--export",backup)
    member=next(p for p in json.loads(backup.read_text())['members'] if p['name']=='Juniper')
    assert member['pet']=={'species':'cat','breed':'black'}
    assert member['relation']=='Cat'
    print("Native pet creation, change of breed and species, resident interaction and backup passed.")

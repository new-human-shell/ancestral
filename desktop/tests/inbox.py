"""Exercise the native Linux transport against the same inbox service used by Android.
Only the relay is contacted. Generated identities use an invalid NANP area code.
"""
import contextlib
from pty_app import Session, run_cli
import ctypes
import json
import os
import secrets
import subprocess
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as temp:
    base = Path(temp)
    so = base / "native.so"
    subprocess.run(["cc", "-fPIC", "-shared", str(root / "service.c"), str(root / "vendor/cJSON.c"), "-lcurl", "-lm", "-o", str(so)], check=True)
    service = ctypes.CDLL(str(so)).ancestral_service
    service.argtypes = [ctypes.c_char_p] * 3
    service.restype = ctypes.c_void_p
    free = ctypes.CDLL(None).free
    free.argtypes = [ctypes.c_void_p]

    def call(device, action, **args):
        directory = base / device
        directory.mkdir(mode=0o700, exist_ok=True)
        ptr = service(os.fsencode(directory), action.encode(), json.dumps(args).encode())
        try:
            result = json.loads(ctypes.string_at(ptr))
        finally:
            free(ptr)
        assert "error" not in result, (action, result.get("error"))
        return result

    pair = secrets.randbelow(5_000_000)
    a = "+1000%07d" % (2 * pair)
    b = "+1000%07d" % (2 * pair + 1)
    assert call("A", "claim", phone=a)["phone"] == a
    assert not call("A", "peer", peer=b)["registered"]
    body = "A message waiting before setup."
    payload = dict(peer=b, body=body, clientId="pending-one")
    queued = call("A", "send", **payload)
    assert not queued["registered"]
    assert call("A", "send", **payload)["message"]["id"] == queued["message"]["id"]
    assert call("B", "claim", phone=b)["phone"] == b
    assert call("B", "inbox")["threads"][0]["peer"] == a
    assert call("B", "thread", peer=a)["messages"][0]["body"] == body
    assert call("B", "send", peer=a, body="Received.", clientId="reply")["registered"]
    key = call("A", "recovery")["recoveryKey"]
    assert call("restored", "claim", phone=a, recoveryKey=key)["phone"] == a
    assert call("restored", "thread", peer=b)["messages"][-1]["body"] == "Received."
    print("Native Linux inbox verified: queued before claim, retry, receipt, reply and second-device recovery.")

    note = call("B","send",peer=a,body="There are plums on the kitchen table.",clientId="another")
    call("A","send",peer=b,body="My own line.",clientId="self")
    family = base/"test-family.json"
    family.write_text(json.dumps({
        "version":1,"profile":{"id":"self","name":"Alex"},
        "members":[{"id":"resident","name":"Rae","relation":"Spouse","phone":b}],
        "projects":[],"settings":{},"drafts":{}
    }))
    env={**os.environ,"ANCESTRAL_HOME":str(base/"A")}
    run_cli(env,"--import",family)
    with contextlib.closing(Session(env,"linux")) as app:
        app.expect("Enter Our house");app.press(" ","Our house")
        app.press("aaaaawwww","Talk to Rae")
        os.write(app.master,b" ")
        app.expect("Read message",timeout=35)
        app.press("jj\r","Tell Codex how they speak")
        app.press("\x1b","Read message")
        app.press("kk","Read message")
        assert "desktopInbox" not in json.loads((base/"A/family.json").read_text())
        app.press("\r","Received.")
        app.press("\r","Next message")
        app.press("\r","There are plums on the kitchen table.")
        app.press("\r","Back to the room")
        app.press("\r","Talk to Rae")
        os.write(app.master,b" ");app.expect("Farm greeting",timeout=35)
        app.press("\r","Read last message")
        app.press("j\r","There are plums on the kitchen table.")
        app.press("\r","Talk to Rae")
        os.write(app.master,b"q")
        app.process.wait(timeout=4)
    current=json.loads((base/"A/family.json").read_text())
    assert current["desktopInbox"][a]["read"][b] == note["message"]["id"]
    print("Live native farm verified: oldest incoming first, Next, per-message receipt and replay of the last actual line.")

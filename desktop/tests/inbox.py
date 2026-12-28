"""Exercise the native Linux transport against a disposable loopback Worker."""
import contextlib
import pty_app
from pty_app import Session, run_cli
import ctypes
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

@contextlib.contextmanager
def relay():
    server = subprocess.Popen(['node',root.parent/'tests/mail-relay.mjs'],stdout=subprocess.PIPE,text=True)
    try:
        yield int(server.stdout.readline())
    finally:
        server.terminate()
        server.wait(timeout=5)

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as temp, relay() as port:
    base = Path(temp)
    # Route only a throwaway copy of both native test clients to loopback.
    build = base / "desktop"
    shutil.copytree(root, build, ignore=shutil.ignore_patterns("*.o","node_modules","ancestral","build"))
    for d in ("tools","app"):
        (base/d).symlink_to(root.parent/d,target_is_directory=True)
    source=build/"service.c"
    code=source.read_text()
    assert code.count("https://thedynamiclinker.com/api/ancestral/v1/")==1
    source.write_text(code.replace("https://thedynamiclinker.com/api/ancestral/v1/",f"http://127.0.0.1:{port}/api/ancestral/v1/"))
    subprocess.run(["make","-s","-j2","ancestral"],cwd=build,check=True)
    pty_app.executable=build/"ancestral"
    so = base / "native.so"
    subprocess.run(["cc", "-fPIC", "-shared", source, build/"vendor/cJSON.c", "-lcurl", "-lm", "-o", so], check=True)
    service = ctypes.CDLL(str(so)).ancestral_service
    service.argtypes = [ctypes.c_char_p] * 3
    service.restype = ctypes.c_void_p
    free = ctypes.CDLL(None).free
    free.argtypes = [ctypes.c_void_p]

    def call(device, action, expect_error=False, **args):
        directory = base / device
        directory.mkdir(mode=0o700, exist_ok=True)
        ptr = service(os.fsencode(directory), action.encode(), json.dumps(args).encode())
        try:
            result = json.loads(ctypes.string_at(ptr))
        finally:
            free(ptr)
        assert ("error" in result) == expect_error, (action, result.get("error"))
        return result

    a, b = "+12025550151", "+12025550152"
    call("A", "claim", phone=a, expect_error=True)
    call("A", "claim", phone=a, recoveryKey="x"*43, expect_error=True)
    assert not (base/"A/inbox.json").exists()
    assert call("A", "claim", phone=a, recoveryKey="a"*43)["phone"] == a
    assert call("A", "peer", peer=b)["registered"]
    body = "A message waiting before recovery."
    payload = dict(peer=b, body=body, clientId="pending-one")
    queued = call("A", "send", **payload)
    assert queued["registered"]
    assert call("A", "send", **payload)["message"]["id"] == queued["message"]["id"]
    assert call("B", "claim", phone=b, recoveryKey="b"*43)["phone"] == b
    assert call("B", "inbox")["threads"][0]["peer"] == a
    assert call("B", "thread", peer=a)["messages"][0]["body"] == body
    assert call("B", "send", peer=a, body="Received.", clientId="reply")["registered"]
    key = call("A", "recovery")["recoveryKey"]
    assert call("restored", "claim", phone=a, recoveryKey=key)["phone"] == a
    assert call("restored", "thread", peer=b)["messages"][-1]["body"] == "Received."
    print("Native Linux inbox verified: recovery required, retry, receipt, reply and second-device recovery.")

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
        app.press("jj\r","No voice notes yet")
        app.press("\x1b","Read message")
        app.press("\x1b[H","Read message")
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

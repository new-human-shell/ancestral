"""Minimal PTY driver shared by the native terminal and Workshop integration tests."""
import fcntl
import os
from pathlib import Path
import pty
import select
import struct
import subprocess
import termios
import time

root = Path(__file__).resolve().parents[1]
executable = root / "ancestral"

class Session:
    def __init__(self, env, term):
        self.master, slave = pty.openpty()
        self.buffer = bytearray()
        fcntl.ioctl(slave, termios.TIOCSWINSZ, struct.pack("HHHH", 28, 90, 0, 0))
        self.process = subprocess.Popen(
            [executable],
            env={**env, "TERM": term, "LANG": "C.UTF-8"},
            stdin=slave, stdout=slave, stderr=slave,
        )
        os.close(slave)

    def drain(self, delay):
        if select.select([self.master], [], [], delay)[0]:
            try:
                self.buffer.extend(os.read(self.master, 65536))
            except OSError:
                pass

    def expect(self, label, timeout=4):
        needle = label.encode()
        deadline = time.monotonic() + timeout
        while needle not in self.buffer and time.monotonic() < deadline:
            self.drain(0.05)
        assert needle in self.buffer, (label, bytes(self.buffer[-1800:]))
        self.buffer.clear()

    def press(self, keys, label):
        while select.select([self.master], [], [], 0)[0]:
            self.drain(0)
        self.buffer.clear()
        os.write(self.master, keys.encode())
        self.expect(label)

    def close(self):
        if self.process.poll() is None:
            self.process.terminate()
        os.close(self.master)
        self.process.wait(timeout=3)


def run_cli(env, *args, good=True):
    run = subprocess.run([executable, *args], env=env, capture_output=True, text=True)
    assert (run.returncode == 0) == good, (run.stderr, args)



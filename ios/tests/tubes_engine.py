"""PYTHONPATH=/path/to/Ancestral.app/app python3.13 -BS ios/tests/tubes_engine.py"""
import http.server
import os
import sys
import tempfile
import threading
import types
import unittest
from pathlib import Path

# Only the iOS simulator can run the real Objective-C/JavaScriptCore bridge.
sys.modules["_ytdl_native"] = types.SimpleNamespace(evaluate_js=lambda src: "42")
os.environ["NO_PROXY"] = "127.0.0.1"
import engine


class LocalMedia(http.server.BaseHTTPRequestHandler):
    payload = b"synthetic transfer test" * 8192

    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "video/mp4")
        self.send_header("Content-Length", str(len(self.payload)))
        self.end_headers()
        self.wfile.write(self.payload)

    def log_message(self, *args):
        pass


class EngineTests(unittest.TestCase):
    def test_imports_and_ejs(self):
        result = engine.fetch("ytdl-internal-selftest", "", "video", lambda *_: True)
        self.assertEqual(result, {"title": "ready"})

    def test_selection(self):
        def stream(ext, video, audio, height=0):
            return dict(protocol="https", url="https://example.invalid/media", ext=ext,
                        vcodec=video, acodec=audio, height=height)

        audio = stream("m4a", "none", "mp4a.40.2")
        combined = stream("mp4", "avc1", "mp4a.40.2", 360)
        hd = stream("mp4", "avc1", "none", 1080)
        incompatible = stream("webm", "vp9", "opus", 2160)
        private = dict(hd, has_drm=True, height=2160)
        streams = [audio, combined, hd, incompatible, private]
        self.assertEqual(engine.select_streams(streams, "video"), [combined])
        self.assertEqual(engine.select_streams(streams, "best"), [hd, audio])
        self.assertEqual(engine.select_streams(streams, "mp3"), [audio])
        self.assertEqual(engine.select_streams([audio, hd], "video"), [hd, audio])
        self.assertEqual(engine.select_streams([combined], "mp3"), [combined])
        with self.assertRaises(ValueError):
            engine.select_streams([private], "video")
        for rejected in ([incompatible], [hd], [audio], [private, audio]):
            with self.assertRaises(ValueError):
                engine.select_streams(rejected, "best")

    def test_local_transfer_and_cancel(self):
        with http.server.ThreadingHTTPServer(("127.0.0.1", 0), LocalMedia) as server:
            worker = threading.Thread(target=server.serve_forever, daemon=True)
            worker.start()
            try:
                url = f"http://127.0.0.1:{server.server_port}/fixture.mp4"
                for mode in ("video", "best", "mp3"):
                    with tempfile.TemporaryDirectory() as folder:
                        fractions = []
                        result = engine.fetch(url, folder, mode,
                                              lambda n, _: fractions.append(n) is None)
                        path = Path(result["file"])
                        self.assertEqual(path.parent, Path(folder))
                        self.assertEqual(path.read_bytes(), LocalMedia.payload)
                        self.assertEqual(fractions[-1], 1)
                with tempfile.TemporaryDirectory() as folder:
                    with self.assertRaises(engine.DownloadCancelled):
                        engine.fetch(url, folder, "video", lambda n, _: n < 0)
                    self.assertFalse(list(Path(folder).iterdir()))
            finally:
                server.shutdown()
                worker.join()


if __name__ == "__main__":
    unittest.main()

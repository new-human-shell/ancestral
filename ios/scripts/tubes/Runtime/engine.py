"""iOS yt-dlp adapter. The Swift host handles AVFoundation muxing and MP3 encoding."""
import os
import ssl
import time
from pathlib import Path
from urllib.parse import urlsplit

import certifi
from _ytdl_native import evaluate_js

# Never look for code in writable directories or fetch packages at runtime.
os.environ["YTDLP_NO_PLUGINS"] = "1"
from yt_dlp import YoutubeDL
from yt_dlp.extractor.youtube.jsc._builtin.ejs import EJSBaseJCP
from yt_dlp.extractor.youtube.jsc.provider import register_provider
from yt_dlp.utils import DownloadCancelled


@register_provider
class JavaScriptCoreJCP(EJSBaseJCP):
    """Run the exact EJS wheel pinned by yt-dlp using Apple's in-process JS engine."""
    JS_RUNTIME_NAME = "JavaScriptCore"

    def is_available(self):
        return self._available

    def _run_js_runtime(self, stdin):
        return evaluate_js(stdin)


_VIDEO = {"mp4", "mov", "m4v", "ts", "webm", "mkv"}
_AUDIO = {"m4a", "mp3", "aac", "wav", "flac"}
_PROTOCOLS = {"http", "https", "http_dash_segments", "m3u8_native", "m3u8"}


def _compatible_video(fmt):
    codec = (fmt.get("vcodec") or "").lower()
    return fmt["ext"] in {"mp4", "m4v", "mov"} and (
        not codec or codec.startswith(("avc", "h264", "hvc", "hev", "h265")))


def _compatible_audio(fmt):
    codec = (fmt.get("acodec") or "").lower()
    return fmt["ext"] in _AUDIO | {"mp4", "mov", "m4v"} and (
        not codec or codec.startswith(("mp4a", "aac", "mp3", "alac", "flac", "pcm")))


def select_streams(formats, mode):
    """yt-dlp has already sorted formats in ascending order of preference."""
    streams = [fmt for fmt in reversed(formats)
               if fmt.get("protocol") in _PROTOCOLS and not fmt.get("has_drm")
               and fmt.get("ext") in _AUDIO | _VIDEO
               and urlsplit(fmt.get("url") or "").scheme in ("http", "https")]
    combined = [fmt for fmt in streams if fmt["ext"] in _VIDEO
                and fmt.get("vcodec") != "none" and fmt.get("acodec") != "none"]
    muxed = next((f for f in combined if f["ext"] == "mp4"
                  and _compatible_video(f) and _compatible_audio(f)), None)
    audios = [f for f in streams if _compatible_audio(f)
              and (f.get("vcodec") == "none" or f["ext"] in _AUDIO)]
    if mode == "mp3":
        source = next(iter(audios), None) or next((f for f in combined if _compatible_audio(f)), None)
        if source:
            return [source]
        raise ValueError("No audio track compatible with this iPhone was found.")

    video = next((f for f in streams if f.get("acodec") == "none" and _compatible_video(f)), None)
    audio = next((f for f in audios if f["ext"] in {"m4a", "mp4", "aac"}), None)
    if video and audio and (not muxed or (
            mode == "best" and (video.get("height") or 0) >= (muxed.get("height") or 0))):
        return [video, audio]
    if muxed:
        return [muxed]
    # The proposed filename promises MP4 with sound. Never silently substitute
    # WebM, a silent clip, or an audio-only stream.
    raise ValueError("No compatible MP4 with sound was found.")



def _selftest(ydl):
    # Exercised in the simulator. No network connection or media required.
    from yt_dlp.extractor.youtube.jsc._director import initialize_jsc_director
    provider = initialize_jsc_director(ydl.get_info_extractor("Youtube")).providers["JavaScriptCore"]
    if not provider._lib_script.code or not provider._core_script.code:
        raise RuntimeError("Missing JavaScript support files.")
    if provider._run_js_runtime("console.log(6 * 7)") != "42":
        raise RuntimeError("JavaScript runtime test failed.")
    if not ssl.create_default_context(cafile=certifi.where()).get_ca_certs():
        raise RuntimeError("Missing network trust store.")
    return {"title": "ready"}


def fetch(url, directory, mode, progress):
    if mode not in ("video", "mp3", "best"):
        raise ValueError("Choose Video, MP3 or Best.")
    if url != "ytdl-internal-selftest":
        link = urlsplit(url)
        if link.scheme not in ("http", "https") or not link.hostname or link.username is not None:
            raise ValueError("Enter a valid media link.")

    def report(value, message):
        if not progress(value, message):
            raise DownloadCancelled("Download canceled")

    last_update = 0

    def track(event):
        nonlocal last_update
        now = time.monotonic()
        if event.get("status") != "downloading" or now - last_update < 0.1:
            return
        last_update = now
        total = event.get("total_bytes") or event.get("total_bytes_estimate")
        fraction = min(1, event.get("downloaded_bytes", 0) / total) if total else -1
        report(fraction, message)

    report(-1, "Finding media…")
    with YoutubeDL({
        "quiet": True, "no_warnings": True, "noprogress": True, "color": "never",
        "noplaylist": True, "playlistend": 1, "extract_flat": "in_playlist",
        "js_runtimes": {}, "remote_components": [], "cachedir": False,
        "format": "best*", "check_formats": False, "fixup": "never",
        "external_downloader": "native", "skip_unavailable_fragments": False,
        "socket_timeout": 20, "retries": 2, "fragment_retries": 2, "extractor_retries": 2,
        "progress_hooks": [track],
    }) as ydl:
        if url == "ytdl-internal-selftest":
            return _selftest(ydl)
        info = ydl.extract_info(url, download=False)
        if not info or info.get("_type", "video") != "video":
            raise ValueError("Use a link to one video or audio track.")
        if info.get("is_live"):
            raise ValueError("Live broadcasts can’t be saved until they finish.")
        chosen = select_streams(info.get("formats") or [info], mode)
        result = {"title": info.get("title") or "download"}
        for i, stream in enumerate(chosen):
            message = "Downloading audio…" if i or mode == "mp3" else "Downloading…"
            report(0, message)
            # No user or extractor-controlled file name is interpreted as a path.
            path = Path(directory) / f"track-{i}.{stream['ext']}"
            ok, _ = ydl.dl(str(path), {**info, **stream})
            if not ok or not path.is_file() or not path.stat().st_size:
                raise ValueError("The download was incomplete. Try again.")
            result["audio" if i else "file"] = str(path)
            report(1, message)
        return result

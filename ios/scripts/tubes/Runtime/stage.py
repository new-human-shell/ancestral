"""Stage the pinned CPython framework and pure Python wheels, without running pip."""
import hashlib
import os
import platform
import plistlib
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

SUPPORT = (
    "https://github.com/beeware/Python-Apple-support/releases/download/3.13-b20/Python-3.13-iOS-support.b20.tar.gz",
    "817b564fc4cc89be39ae1b165c8e1840efcbbfa3dfdd4e66dc2937319ce229a5",
)
# yt-dlp's EJS provider uses a private interface. Upgrade and test both together.
WHEELS = [
    ("https://files.pythonhosted.org/packages/c8/b0/648ddb4e9c0a03af66f85e363f8034def1ca281c48e73118238e00676299/yt_dlp-2026.12.12-py3-none-any.whl",
     "76b13e5485f34841bf10807be1103bb9d8e0551c0aef9aedbfd0e8eb69d9d974"),
    ("https://files.pythonhosted.org/packages/96/5b/283da7401a1450e3da44781dc95c6877ffb66769094e4cccf2a3f5443a66/yt_dlp_ejs-0.9.0-py3-none-any.whl",
     "26645e3c6ef8cf9fe1ecd99fbbc56c4e2571ee00d0e405bf042b8ceeed55659b"),
    ("https://files.pythonhosted.org/packages/6d/39/5eec3296860b94ac20bb8ed807725b88f6adfab3f343df592afd975f5f86/certifi-2026.11.20-py3-none-any.whl",
     "7422df25243767b9877031a2248cb14d09ddac9beee846f4cef3d5c9191d488f"),
]


def dependency(folder, url, digest):
    path = folder / url.rsplit("/", 1)[1]
    if not path.exists():
        temporary = path.with_suffix(".download")
        subprocess.run(["curl", "--fail", "--silent", "--show-error", "--location",
                        "--proto", "=https", "--retry", "3", "--max-time", "240",
                        "--output", temporary, url], check=True)
        temporary.replace(path)
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        path.unlink()
        raise ValueError(f"Checksum mismatch for {path.name}")
    return path


def framework_modules(root, sdk, app, stdlib):
    # CPython 3.13 AppleFrameworkLoader resolves each .fwork marker relative
    # to the executable. No loose .so may be left outside of Frameworks.
    template = plistlib.loads((root / "build/iOS-dylib-Info-template.plist").read_bytes())
    template["CFBundlePackageType"] = "FMWK"
    template["CFBundleSupportedPlatforms"] = ["iPhoneOS" if sdk == "iphoneos" else "iPhoneSimulator"]
    for lib in (stdlib / "lib-dynload").glob("*.so"):
        name = lib.name.split(".")[0]
        framework = app / "Frameworks" / f"{name}.framework"
        framework.mkdir(exist_ok=True)
        executable = framework / name
        lib.replace(executable)
        info = dict(template, CFBundleExecutable=name, CFBundleName=name,
                    CFBundleIdentifier=f"org.python.module.{name.replace('_', '-')}")
        (framework / "Info.plist").write_bytes(plistlib.dumps(info))
        marker = lib.with_suffix(".fwork")
        marker.write_text(str(executable.relative_to(app)) + "\n")
        executable.with_suffix(".origin").write_text(str(marker.relative_to(app)) + "\n")
        privacy = lib.with_name(name + ".xcprivacy")
        if privacy.exists():
            privacy.replace(framework / "PrivacyInfo.xcprivacy")


def stage(deps, app, sdk):
    if sdk not in ("iphoneos", "iphonesimulator"):
        raise ValueError(f"Unsupported platform {sdk}")
    deps.mkdir(parents=True, exist_ok=True)
    app.mkdir(parents=True, exist_ok=True)
    archive = dependency(deps, *SUPPORT)
    subprocess.run(["tar", "-xzf", archive, "-C", deps, "Python.xcframework"], check=True)
    root = deps / "Python.xcframework"
    arch = "arm64" if sdk == "iphoneos" else (os.environ.get("ARCHS") or platform.machine()).split()[0]
    selected = root / ("ios-arm64" if sdk == "iphoneos" else "ios-arm64_x86_64-simulator")
    link = deps / "slice"
    if link.is_symlink():
        link.unlink()
    link.symlink_to(selected, target_is_directory=True)
    ignore = shutil.ignore_patterns("test", "tests", "idlelib", "ensurepip", "tkinter",
                                    "turtledemo", "venv", "__pycache__", "_test*.so",
                                    "_ctypes_test.*", "xx*.so", "_xxtestfuzz.*")
    stdlib = app / "python/lib/python3.13"
    for layer in (root / "lib", selected / f"lib-{arch}"):
        shutil.copytree(layer / "python3.13", stdlib, ignore=ignore, dirs_exist_ok=True)
    shutil.copytree(selected / "Python.framework", app / "Frameworks/Python.framework",
                    ignore=shutil.ignore_patterns("Headers", "Modules"), dirs_exist_ok=True)
    framework_modules(root, sdk, app, stdlib)
    packages = app / "app"
    packages.mkdir(exist_ok=True)
    for wheel in WHEELS:
        with zipfile.ZipFile(dependency(deps, *wheel)) as archive:
            # Skip the CLI's data files. Keep wheel metadata and licenses.
            archive.extractall(packages, [name for name in archive.namelist()
                                          if not name.split("/")[0].endswith(".data")])
    shutil.copy2(Path(__file__).with_name("engine.py"), packages)
    for name in ("_ssl", "_socket", "zlib", "_hashlib", "Python"):
        if not (app / "Frameworks" / f"{name}.framework" / name).is_file():
            raise RuntimeError(f"Missing {name} runtime module")


if __name__ == "__main__":
    stage(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve(), sys.argv[3])

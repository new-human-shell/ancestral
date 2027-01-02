"""Seal the unsigned APK with the release service public transport certificate."""
import base64
import hashlib
import json
import os
from pathlib import Path
import runpy
import secrets
import subprocess
import sys
import tempfile
import time
from zipfile import ZipFile

APP = 'ancestral'
PACKAGE = 'org.rootenterprise.ancestral'
WORKER = 'yhwh-apk-ancestral'
DIR = Path('.github/ancestral')
PLAN = DIR / 'release.json'
ENVELOPE = DIR / 'ancestral.cms'
RELEASE = APP + '-published'
TRANSPORT = APP + '-transport'
SIGNING = APP + '-signing'


# Only the exact native launchers packaged from the two pinned 0.18.1 AARs
# are part of the LuTube build. Old archives contain none of these libraries.
LUTUBE = {
    'lib/arm64-v8a/libffmpeg.so': '1b8d5c371ea79e6e7a1930b31f2ad6a2731e48d75ceddc9c36dffda6e0092401',
    'lib/arm64-v8a/libffprobe.so': 'a4d4a6d1562aa87934e99ee1a43f8090ec1040659cedb667d6edf3aa08408c5e',
    'lib/arm64-v8a/libpython.so': '58ba29cfc5a6d88281c07b2b480fb1d8cce1b78f280b002347f792cfd9cf5901',
    'lib/arm64-v8a/libqjs.so': 'a0fe160a8cd76eec34132f945664856e96687d701e3b1ff28dff44ea1fad13bc',
    'lib/armeabi-v7a/libpython.so': '33fb8c0fd0a6c2b0d8178f68c05c4d62e09d30d49455ec65ce3a4edb52fa74d0',
    'lib/x86/libpython.so': '7984cfef7f1213628043d1b4b025ac2f3697e4f72a3c8dc7a15969af04de36a2',
    'lib/x86_64/libpython.so': '894dd7e4f8dcc47dd8e87b5d2696e0e6eb03d125683e8b81475682fb8f619e87',
}


def verify_bare(apk):
    with ZipFile(apk) as z:
        names = z.namelist()
        required = {'AndroidManifest.xml','resources.arsc','classes.dex','assets/index.html','assets/style.css','assets/app.js'}
        if 'assets/lutube/index.html' in names:
            required.update(LUTUBE)
            if any(name not in names or hashlib.sha256(z.read(name)).hexdigest() != digest
                   for name, digest in LUTUBE.items()):
                raise ValueError('Missing or changed LuTube launcher')
        if not required.issubset(names) or len(set(names)) != len(names) or z.testzip():
            raise ValueError('Missing or invalid Ancestral files')
        if any(not (p in required or p.startswith(('assets/', 'res/'))) or '..' in p for p in names):
            raise ValueError('Unexpected file in APK')


def fingerprint(data):
    return hashlib.sha256(data).hexdigest()


def prepare(apk, der, code):
    verify_bare(apk)
    DIR.mkdir(parents=True, exist_ok=True)
    pem = subprocess.check_output(['openssl', 'x509', '-inform', 'DER', '-in', der])
    subprocess.run(['openssl', 'cms', '-encrypt', '-binary', '-aes256', '-in', apk,
                    '-outform', 'DER', '-out', ENVELOPE, '-recip', '/dev/stdin',
                    '-keyopt', 'rsa_padding_mode:oaep', '-keyopt', 'rsa_oaep_md:sha256'],
                   input=pem, check=True)
    plan = dict(code=int(code), sha256=fingerprint(Path(apk).read_bytes()),
                transport=fingerprint(Path(der).read_bytes()), envelope=fingerprint(ENVELOPE.read_bytes()))
    PLAN.write_text(json.dumps(plan, indent=2) + '\n')
    print(PLAN, ENVELOPE, plan['sha256'])



if __name__ == '__main__':
    prepare(*sys.argv[2:])

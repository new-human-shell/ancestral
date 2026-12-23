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
def verify_bare(apk):
    with ZipFile(apk) as z:
        names = z.namelist()
        required = {'AndroidManifest.xml','resources.arsc','classes.dex','assets/index.html','assets/style.css','assets/app.js'}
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

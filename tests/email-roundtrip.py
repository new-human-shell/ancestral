"""Run python3 tests/email-roundtrip.py with Python 3.10+, JDK 17+, OpenSSL and curl.

Fetch pinned dependencies from Maven Central, or set EMAIL_TEST_JARS to an
offline directory with mail.jar, activation.jar and json.jar. No Android SDK or
accounts needed. An ephemeral trust store, ports and hosts file apply only to
the fixture process. The UI counterpart is python3 tests/farm-email.py with
Playwright and CHROMIUM pointing to a Chromium executable.
"""
import email
import email.policy
import hashlib
import os
from pathlib import Path
import re
import socketserver
import ssl
import subprocess
import tempfile
import threading
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
SERVER = 'mail.example.invalid'
DEPS = {
    'mail': ('com/sun/mail/android-mail/1.6.7/android-mail-1.6.7.jar',
             '12c4240aa3a4ccda37c49b4e6b880a797a21e03a4f8c7421a1b51e0db552b79c'),
    'activation': ('com/sun/mail/android-activation/1.6.7/android-activation-1.6.7.jar',
                   '285713b2b549f382f26a57919ecddc4c83d9755737969fb7c006c905322bb253'),
    'json': ('org/json/json/20250107/json-20250107.jar',
             '85d4c1ab192d3117fd02c7fff1ec0fe63ade45cf56def7fe950ef060cf06e99f'),
}


def dependencies(work):
    paths = []
    for name, (path, digest) in DEPS.items():
        jar = Path(os.environ.get('EMAIL_TEST_JARS', work)).resolve() / (name + '.jar')
        if not os.environ.get('EMAIL_TEST_JARS'):
            subprocess.run(['curl', '-fsSL', '--retry', '3', 'https://repo.maven.apache.org/maven2/' + path,
                            '-o', str(jar)], check=True)
        assert hashlib.sha256(jar.read_bytes()).hexdigest() == digest
        # The bare APK has no META-INF, so exercise the explicit MIME defaults.
        stripped = work / (name + '-bare.jar')
        with ZipFile(jar) as src, ZipFile(stripped, 'w') as dest:
            for item in src.namelist():
                if item.endswith('.class') and not item.startswith('META-INF/'):
                    dest.writestr(item, src.read(item))
        paths.append(str(stripped))
    return os.pathsep.join(paths)


class Server(socketserver.ThreadingTCPServer):
    daemon_threads = True

    def __init__(self, context, protocol):
        self.context = context
        self.protocol = protocol
        self.sent = []
        self.recipients = []
        self.marked = False
        super().__init__(('127.0.0.1', 0), Peer)
        threading.Thread(target=self.serve_forever, daemon=True).start()

    def get_request(self):
        sock, addr = super().get_request()
        sock.settimeout(10)
        return self.context.wrap_socket(sock, server_side=True), addr


class Peer(socketserver.StreamRequestHandler):
    def send(self, line):
        self.wfile.write((line + '\r\n').encode())
        self.wfile.flush()

    def handle(self):
        imap = self.server.protocol == 'imap'
        self.send('* OK [CAPABILITY IMAP4rev1] testing' if imap else '220 testing')
        for raw in self.rfile:
            line = raw.decode().strip()
            if not line:
                break
            if imap:
                self.imap(line)
            else:
                self.smtp(line)

    def imap(self, line):
        tag, command, *_ = line.split()
        if command == 'CAPABILITY':
            self.send('* CAPABILITY IMAP4rev1')
        elif command == 'LIST':
            self.send(r'* LIST (\HasNoChildren) "/" "INBOX"')
            self.send(r'* LIST (\HasNoChildren \All) "/" "Archiv"')
        elif command in ['SELECT', 'EXAMINE']:
            self.archive = line.endswith(('Archiv', '"Archiv"'))
            if self.archive:
                root = self.server.sent[0]['Message-ID']
                # Same subject throughout. Only the actual SMTP ID and the parsed From address count.
                self.letters = [
                    ('test', root, None, None),
                    ('person', '<reply@example.invalid>', root, None),
                    ('person', '<later@example.invalid>', '<reply@example.invalid>', f'{root} <reply@example.invalid>'),
                    ('Friend', '<friend@example.invalid>', None, None),
                    ('test', '<outside@example.invalid>', None, None),
                    ('promo', '<lookalike@example.invalid>', None, None),
                    ('person', '<other@example.invalid>', '<outside@example.invalid>', None),
                ]
            self.send(f'* {len(self.letters) if self.archive else 1} EXISTS')
            self.send('* 1 RECENT')
            self.send('* FLAGS (\\Seen \\Flagged)')
            self.send(f'* OK [UIDVALIDITY {20 if self.archive else 10}] Validity')
            self.send(f'* OK [UIDNEXT {101+len(self.letters) if self.archive else 43}] Next')
            mode = 'READ-ONLY' if command == 'EXAMINE' else 'READ-WRITE'
            return self.send(f'{tag} OK [{mode}] available')
        elif command == 'UID':
            self.send('* 1 FETCH (UID 42)')
        elif command == 'FETCH' and self.archive:
            self.archive_fetch(line)
        elif command == 'FETCH':
            if 'BODY.PEEK[' in line or 'BODY[' in line:
                if '[TEXT]' in line:
                    section, value = 'TEXT', '你好\r\nWorld\r\n'.encode()
                else:
                    section = 'HEADER.FIELDS (MESSAGE-ID)' if 'HEADER.FIELDS' in line else 'HEADER'
                    value = b'Content-Type: text/plain; charset=UTF-8\r\nMessage-ID: <123@example.invalid>\r\n\r\n'
                self.send(f'* 1 FETCH (BODY[{section}] {{{len(value)}}}')
                self.wfile.write(value + b')\r\n')
            elif 'BODYSTRUCTURE' in line:
                self.send('* 1 FETCH (BODYSTRUCTURE ("TEXT" "PLAIN" ("CHARSET" "UTF-8") NIL NIL "8BIT" 15 2 NIL NIL NIL NIL))')
            else:
                addr = '((NIL NIL "test" "example.invalid"))'
                to = '((NIL NIL "person" "example.invalid"))'
                self.send('* 1 FETCH (UID 42 FLAGS () RFC822.SIZE 120 INTERNALDATE "31-Dec-2026 22:00:00 +0000" '
                          'ENVELOPE ("Thu, 31 Dec 2026 22:00:00 +0000" "=?UTF-8?B?VGVzdGluZyBjYWbDqQ==?=" '
                          f'{addr} {addr} {addr} {to} NIL NIL NIL "<123@example.invalid>"))')
        elif command == 'STORE':
            self.server.marked = '+FLAGS (\\Seen)' in line
        elif command == 'LOGOUT':
            self.send('* BYE')
        self.send(tag + ' OK done')

    def archive_fetch(self, line):
        fields = re.search(r'HEADER\.FIELDS \(([^)]*)\)', line, re.I)
        first, _, last = line.split()[2].partition(':')
        for i in range(int(first), int(last or first)+1):
            sender, mid, reply, refs = self.letters[i-1]
            name = '"friend@example.invalid"' if sender == 'promo' else 'NIL'
            addr = f'(({name} NIL "{sender}" "example.invalid"))'
            to = 'person' if sender == 'test' else 'test'
            parent = f'"{reply}"' if reply else 'NIL'
            prefix = (f'* {i} FETCH (UID {100+i} FLAGS () RFC822.SIZE 120 INTERNALDATE "31-Dec-2026 22:00:0{i} +0000" '
                      f'ENVELOPE ("Thu, 31 Dec 2026 22:00:0{i} +0000" "Notes" {addr} {addr} {addr} '
                      f'((NIL NIL "{to}" "example.invalid")) NIL NIL {parent} "{mid}")')
            if fields:
                headers = {'message-id': mid, 'in-reply-to': reply, 'references': refs}
                value = ''.join(f'{key}: {headers[key.lower()]}\r\n' for key in fields[1].split()
                                if headers.get(key.lower())).encode() + b'\r\n'
                self.send(f'{prefix} BODY[{fields[0]}] {{{len(value)}}}')
                self.wfile.write(value + b')\r\n')
            else:
                self.send(prefix + ')')

    def smtp(self, line):
        cmd = line.split()[0].upper()
        if cmd == 'EHLO':
            self.send('250-mail.example.invalid\r\n250 AUTH PLAIN')
        elif cmd == 'AUTH':
            self.send('235 authenticated')
        elif cmd == 'RCPT':
            self.server.recipients.append(line)
            self.send('250 OK')
        elif cmd == 'DATA':
            self.send('354 ready')
            data = bytearray()
            for part in self.rfile:
                if part == b'.\r\n':
                    break
                data.extend(part)
            self.server.sent.append(email.message_from_bytes(bytes(data), policy=email.policy.default))
            self.send('250 queued')
        elif cmd == 'QUIT':
            self.send('221 complete')
        else:
            self.send('250 OK')


def run(work):
    def execute(*cmd):
        subprocess.run(cmd, cwd=work, check=True, timeout=45)

    jars = dependencies(work)
    execute('openssl', 'req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes',
            '-keyout', 'test.key', '-out', 'test.crt', '-days', '1', '-subj', '/CN=' + SERVER,
            '-addext', 'subjectAltName=DNS:' + SERVER)
    execute('keytool', '-importcert', '-file', 'test.crt', '-keystore', 'test.p12', '-storepass', 'fixture', '-noprompt')
    (work / 'hosts').write_text('127.0.0.1 ' + SERVER + ' localhost\n')
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.load_cert_chain(work / 'test.crt', work / 'test.key')
    with Server(ctx, 'imap') as imap, Server(ctx, 'smtp') as smtp:
        imap.sent = smtp.sent
        try:
            source = (ROOT / 'app/src/main/java/org/rootenterprise/ancestral/InternetMail.java').read_text()
            # Substitute only the two privileged TCP ports. DNS, TLS and authentication still run.
            assert 'imap,993,address' in source and 'smtp,port,address' in source
            source = source.replace('imap,993,address', f'imap,{imap.server_address[1]},address')
            source = source.replace('smtp,port,address', f'smtp,{smtp.server_address[1]},address')
            (work / 'InternetMail.java').write_text(source)
            (work / 'Html.java').write_text('package android.text; public class Html {'
                                           'public static String fromHtml(String s){throw new AssertionError();}}')
            execute('java', '-m', 'jdk.compiler/com.sun.tools.javac.Main', '-encoding', 'UTF-8',
                    '-cp', jars, '-d', '.', 'Html.java', 'InternetMail.java', str(ROOT / 'tests/EmailRoundtrip.java'),
                    str(ROOT / 'app/src/main/java/org/rootenterprise/ancestral/EmailScope.java'))
            execute('java', '-Djavax.net.ssl.trustStore=test.p12', '-Djavax.net.ssl.trustStorePassword=fixture',
                    '-Djdk.net.hosts.file=hosts', '-cp', '.' + os.pathsep + jars, 'org.rootenterprise.ancestral.EmailRoundtrip')
            assert imap.marked and len(smtp.sent) == 1
            assert any('private@example.invalid' in r for r in smtp.recipients)
            msg = smtp.sent[0]
            assert re.fullmatch(r'<[^<>\s@]+@[^<>\s@]+>', msg['Message-ID'])
            assert 'bcc' not in msg and msg['subject'] == 'Testing café' and '你好' in msg.get_body().get_content()
            assert msg['In-Reply-To'] == '<a@example.invalid>'
            assert next(msg.iter_attachments()).get_content() == bytes([1, 2, 3])
        finally:
            imap.shutdown()
            smtp.shutdown()


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as directory:
        run(Path(directory))
    print('PASS TLS IMAP/SMTP login, read, mark seen, send, MIME, Unicode, Bcc, header validation and both email worlds')

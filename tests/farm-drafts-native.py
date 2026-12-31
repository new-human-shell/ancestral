"""Exercise both native guards for drafts with the recipient left to the player."""
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
JAVA = ROOT / 'app/src/main/java/org/rootenterprise/ancestral/PorchNative.java'
SWIFT = ROOT / 'ios/Ancestral/HomesteadViewController.swift'
REQUEST = 'https://ld0.org/ancestral/approve/#00123456'
COME = 'https://ld0.org/yhwh/ios/ancestral/#come=' + 'f0' * 16
PRIVATE = 'https://ld0.org/ancestral/verify/#' + 'a' * 64
CASES = {
    REQUEST: REQUEST,
    'Please help. ' + REQUEST: REQUEST,
    COME: COME,
    'Come play!\n' + COME: COME,
    PRIVATE + ' ' + COME: COME,  # Discard all text preceding the public URL.
    PRIVATE: None, REQUEST + ' ' + PRIVATE: None, COME + '?x=y': None,
    REQUEST[:-1]: None, REQUEST + '0': None, 'x' + REQUEST: None,
    REQUEST.replace('ld0.org', 'ld0.org.invalid'): None,
    COME.replace('https:', 'http:'): None, COME[:-1]: None, COME + 'a': None,
    COME[:-1] + 'F': None, COME + '\n': None, 'x' * 512 + ' ' + COME: None,
}


def check(command):
    lines = subprocess.check_output([*command, *CASES], text=True).splitlines()
    assert len(lines) == len(CASES)
    for (original, link), result in zip(CASES.items(), lines):
        if link is None:
            assert result == '-', original
        elif link == COME:
            assert result == 'Come play Ancestral with me! Open this link and tap Join. ' + COME
        else:
            assert PRIVATE not in result and 'Help sign in' in result and result.endswith(' ' + REQUEST)


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tmp:
        java = Path(tmp) / 'Guard.java'
        guard = re.search(r'    static String publicDraft\(.*?\n    }', JAVA.read_text(), re.S)[0]
        java.write_text('class Guard {\n' + guard + '''
            public static void main(String[] args) {
                for (String input : args) {
                    String result = publicDraft(input);
                    System.out.println(result == null ? "-" : result);
                }
            }
        }''')
        check(['java', str(java)])
        print('PASS Android public invitation and approval drafts')
        if shutil.which('swift'):
            swift = Path(tmp) / 'Guard.swift'
            guard = re.search(r'    static func publicDraft\(.*?\n    }', SWIFT.read_text(), re.S)[0]
            swift.write_text('import Foundation\nstruct Guard {\n' + guard + '''
            }
            for input in CommandLine.arguments.dropFirst() { print(Guard.publicDraft(input) ?? "-") }
            ''')
            check(['swift', str(swift)])
            print('PASS iOS public invitation and approval drafts')
        else:
            print('SKIP iOS draft guard execution. Swift is not installed.')

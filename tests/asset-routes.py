"""Check native URL routing without building the app or reading media blobs.

Use --tree HEAD in sparse CI jobs, or --tree with the staged git write-tree ID.
Without a tree, check the files in the working copy.
"""
import argparse
import json
from pathlib import Path
import re
import subprocess

root = Path(__file__).resolve().parents[1]
assets = 'app/src/main/assets'
android = 'app/src/main/java/org/rootenterprise/ancestral/LocalAssets.java'
apple = 'ios/Ancestral/HomesteadViewController.swift'


def git(*args):
    return subprocess.check_output(['git', *args], cwd=root, text=True)



# A new native-only entry point needs a desktop/browser decision. This list
# records the boundary, not a second list of gameplay features or phone apps.
android_ports = {
    'AppUpdates': 'check install',
    'ChatAssistant': 'command',
    'DeviceTools': 'request',
    'EmailClient': 'request',
    'FamilyMailJob': 'configure enabled whatConfigure whatEnabled whatFast whatFastEnabled whatRefresh',
    'FolderStream': 'acknowledgeBatch cancel open pick pickForTool',
    'FoosballJob': 'configure enabled notify',
    'GPTBridge': 'chooseCover compose copy openEclipse openFaceLink openRecord playRecord recordFrame start stop stopRecord',
    'LuTubeActivity': 'postMessage',
    'MainActivity': 'appPermissions bedtime canUndoAgent catHaptic clipPart dictate exportBackup gameIcon githubRead githubSetup importBackup importPeople inviteContacts load mailRequest markSmsRead markSmsRowsRead openBook openCamera openGithub openLuTube openMaury openSms openWebsite openWobot physical pickContact requestAppPermission requestSms requestSmsRole save saveAgent sendSms setGameIcon smsAccess smsSenders smsSettings smsThreadPage speakQuest speakZoo stopQuestVoice takeSmsIntent thread undoAgent wobotPanel wobotRead wobotState wobotStop wobotVoices',
    'NativeCapabilities': 'describe openSuiteUpdates request setSurfaceRules surfaceCatalog',
    'PorchNative': 'checkout copy draft email openWhatLink request reviewSignIn share signInTexts signInTextsAsked signInTextsEnabled',
    'TubeFiles': 'request',
    'SnippetFiles': 'exportFile importFile',
}
ios_ports = 'agent appPermissions bedtime camera catHaptic clipPart contact contacts emailCompose export foosballConfigure foosballNotify github githubRead githubSetup gptCompose gptCopy gptStart gptStop import inviteContacts mail mailConfigure maury microphone notifications openBook openEclipse openFaceLink openLuTube openRecord openWhatLink people phonePrompt playRecord porchCheckout porchCopy porchDraft porchEmail porchRequest porchReview porchShare recordFrame release savePhotos sms speech stopRecord tubes website whatConfigure whatRefresh wobot wobotRead wobotStop'


def check_ports(java_files, swift):
    observed = {}
    for name, source in java_files:
        methods = sorted(re.findall(r'@JavascriptInterface\s+public\s+\w+\s+(\w+)\s*\(', source))
        if methods:
            observed[Path(name).stem] = ' '.join(methods)
    cases = re.findall(r'^        case ((?:"\w+",?)+)', swift, re.M)
    apple = ' '.join(sorted(set(re.findall(r'"(\w+)"', ' '.join(cases)))))
    changes = [name for name in set(android_ports) | set(observed)
               if android_ports.get(name) != observed.get(name)]
    if apple != ios_ports:
        changes.append('iOS')
    if changes:
        raise SystemExit('Native interface changed in ' + ', '.join(sorted(changes)) +
                         '. Add the web/Linux adapter or document the hardware fallback in desktop/README.md, '
                         'then update tests/asset-routes.py.')
    print('PASS native interface inventory for web and Linux')


def check(paths, java, swift):
    # Read the actual rules. Both handlers require a full match, but only the
    # Android handler includes the leading slash in the path.
    expressions = re.findall(r'path\.matches\(("[^"]+")\)\)\s*type\s*=', java)
    literals = re.findall(r'("[^"]+")\.equals\(path\)\)\s*type\s*=', java)
    routes = [re.compile(json.loads(s)) for s in expressions]
    exact = {json.loads(s) for s in literals}
    pattern = re.search(r'path\.range\(of:#"(.+?)"#', swift)
    types = re.search(r'let types\s*=\s*(\[.+?\])', swift)
    if not routes or not exact or not pattern or not types:
        raise SystemExit('Could not read native asset rules. Check both URL handlers.')
    ios = re.compile(pattern[1].removeprefix(r'\A').removesuffix(r'\z'))
    extensions = set(re.findall(r'"(\w+)"\s*:', types[1]))

    # Temporary Tubes handles must go through the native playback registry.
    # They must never resolve as packaged assets, including on web and Linux.
    for ext in ('mp3','mp4','mov','m4v','webm','mkv','3gp','3gpp'):
        handle='tube-movies/00000000-0000-4000-8000-000000000000.'+ext
        if ios.fullmatch(handle) or any(r.fullmatch('/'+handle) for r in routes):
            raise SystemExit('Local Tubes recordings may not be packaged asset paths.')
    if ('movies.open(path, request)' not in java or 'tubes.playing[url.path]' not in swift):
        raise SystemExit('Review the native Tubes stream handlers and the desktop fallback.')

    # The publisher reads the checkpoint. Font notices are distribution files.
    runtime = [p for p in paths if p != 'ancestral-checkpoint.json'
               and not re.fullmatch(r'fonts/OFL(?:-[\w-]+)?\.txt', p)]
    if 'index.html' not in runtime:
        raise SystemExit('Missing app assets. Use --tree HEAD for sparse checkouts.')
    failures = []
    for path in sorted(runtime):
        platforms = []
        if '/' + path not in exact and not any(r.fullmatch('/' + path) for r in routes):
            platforms.append('Android')
        if not ios.fullmatch(path) or path.rpartition('.')[2] not in extensions:
            platforms.append('iOS')
        if platforms:
            failures.append(f'{path} is unreachable on {" and ".join(platforms)}')
    if failures:
        raise SystemExit('\n'.join(failures))
    print(f'PASS native URL rules accept all {len(runtime)} runtime asset paths')


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--tree', help='Git commit or tree to inspect')
    args = cli.parse_args()
    if args.tree:
        tree = git('rev-parse', '--verify', '--end-of-options', args.tree + '^{tree}').strip()
        paths = git('ls-tree', '-rz', '--name-only', tree + ':' + assets).rstrip('\0').split('\0')
        ios = git('show', tree + ':' + apple)
        check(paths, git('show', tree + ':' + android), ios)
        java = git('ls-tree', '-r', '--name-only', tree, '--', 'app/src/main/java').splitlines()
        check_ports(((p, git('show', tree + ':' + p)) for p in java if p.endswith('.java')), ios)
    else:
        folder = root / assets
        paths = (f.relative_to(folder).as_posix() for f in folder.rglob('*') if f.is_file())
        ios = (root / apple).read_text()
        check(paths, (root / android).read_text(), ios)
        check_ports(((f.name, f.read_text()) for f in (root/'app/src/main/java').rglob('*.java')), ios)

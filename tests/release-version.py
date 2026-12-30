"""Release counters can grow independently of all three version fields."""
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory

module=runpy.run_path(str(Path(__file__).resolve().parents[1]/'release/bump.py'))
parse,bump,plan=map(module.get,['parse','bump','plan'])
assert bump('0.96.6','minor')=='0.97.0'
assert bump('0.99.12','minor')=='0.100.0'
assert bump('0.100.0','patch')=='0.100.1'
assert bump('0.100.999','minor')=='0.101.0'
assert bump('0.999999.5','minor')=='0.1000000.0'
assert bump('0.100.6','major')=='1.0.0'
assert parse('0.99.12')<parse('0.100.0')<parse('0.1000000.0')
with TemporaryDirectory() as tmp:
    tmp=Path(tmp)
    for f in ['app/src/main/AndroidManifest.xml','ios/Build.xcconfig']:
        (tmp/f).parent.mkdir(parents=True)
    a=tmp/'app/src/main/AndroidManifest.xml'
    i=tmp/'ios/Build.xcconfig'
    a.write_text('<manifest android:versionName="0.99.0" android:versionCode="941"/>')
    i.write_text('MARKETING_VERSION = 0.99.0\nCURRENT_PROJECT_VERSION = 1024\n')
    files,android,apple=plan(tmp,'minor')
    assert android[1:3]==('0.100.0','942') and apple[1:3]==('0.100.0','1025')
    i.write_text(i.read_text().replace('0.99.0','0.98.0'))
    try:plan(tmp,'minor')
    except ValueError:pass
    else:raise AssertionError('Mismatched platform versions')
print('PASS release versions through 0.100.0 and 0.1000000.0 and independent build counters')
# Keep both native validators in step with the three numeric fields.
import re
root=Path(__file__).resolve().parents[1]
android=(root/'app/src/main/java/org/rootenterprise/ancestral/AppUpdates.java').read_text()
ios=(root/'ios/Ancestral/Secrets.swift').read_text()
formats=[android.split('getString("versionName").matches("')[1].split('"')[0],
         ios.split('version.range(of:#"')[1].split('"')[0].removeprefix(r'\A').removesuffix(r'\z')]
for regex in formats:
    for value in ['0.99.9','0.100.0','0.1000000.0']:
        assert re.fullmatch(regex,value)
    for value in ['0.100','v0.100.0','0.100.0.0','0.100.-1','0.100.x','0.99.0\n']:
        assert not re.fullmatch(regex,value)
print('PASS Android and Apple receipt patterns accept larger minor versions and reject malformed fields')

# This note is part of the signed APK, and only the CEO page uses it.
import json
note=json.loads((root/'app/src/main/assets/ancestral-checkpoint.json').read_text())
manifest=(root/'app/src/main/AndroidManifest.xml').read_text()
assert note['version']==re.search(r'android:versionName="([^"]+)"',manifest)[1]
assert 1<=len(note['summary'].strip())<=280
print('PASS versioned CEO checkpoint description')

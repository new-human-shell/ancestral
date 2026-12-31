"""Only the system SMS and app-return intents reach Ancestral. No link can admit a player."""
from pathlib import Path
from xml.etree import ElementTree

MAIN = Path(__file__).resolve().parents[1] / 'app/src/main'
JAVA = MAIN / 'java/org/rootenterprise/ancestral'
A = '{http://schemas.android.com/apk/res/android}'


def manifest():
    document = ElementTree.parse(MAIN / 'AndroidManifest.xml')
    app = document.find('application')
    assert document.find('uses-feature[@'+A+'name="android.hardware.telephony"]').get(A+'required') == 'false'
    queries = document.findall('queries/intent')
    assert {'sms','smsto'} <= {q.find('data').get(A+'scheme') for q in queries
                             if q.find('action').get(A+'name') == 'android.intent.action.SENDTO'}
    activity = app.find(f'activity[@{A}name=".MainActivity"]')
    assert activity.get(A+'launchMode') == 'singleTask'
    actions = {node.get(A+'name') for node in activity.findall('intent-filter/action')}
    assert 'android.intent.action.SENDTO' in actions
    assert 'android.intent.action.SEND' not in actions
    schemes = {node.get(A+'scheme') for node in activity.findall('intent-filter/data')}
    assert 'ancestral-home' in schemes and not {'http', 'https'} & schemes
    source = (JAVA / 'MainActivity.java').read_text()
    assert 'captureInvitation' not in source and 'FarmTrust' not in source
    # Outgoing messages still use an addressed composer. Only the bundled
    # WebView may ask the transport to post a sign-in request.
    assert 'web.addJavascriptInterface(porch,"PorchNative")' in source
    transport = (JAVA / 'PorchNative.java').read_text()
    assert 'LocalAssets.HOME.equals(view.getUrl())' in transport
    assert 'view.hasWindowFocus()' in transport
    assert 'host.openOtherSms(phone,body)' in transport
    assert '"".equals(phone)?publicDraft(text):text' in transport
    assert '"".equals(address)?publicDraft(text):text' in transport
    assert 'Intent.ACTION_SENDTO,mail' in transport
    assert 'Intent.ACTION_VIEW,mail' in transport
    assert 'c.setInstanceFollowRedirects(false)' in transport


if __name__ == '__main__':
    manifest()
    print('PASS Android sign-in uses no shared credentials or invitation intents')

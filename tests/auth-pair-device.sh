#!/usr/bin/env bash
# Two disposable Android installs sharing one runner-local Ancestral Worker.
# ANDROID_SERIAL and GUEST_SERIAL may identify two emulators or the same one.
# ANCESTRAL_PORCH must point to the service checkout's ancestral/porch.mjs.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 - <<'PY'
import contextlib, hashlib, json, os, pathlib, re, secrets, shutil, socketserver, subprocess, tempfile, threading, time

root = pathlib.Path.cwd()
worker = pathlib.Path(os.environ['ANCESTRAL_PORCH']).resolve(strict=True)
host = os.environ.get('ANDROID_SERIAL') or subprocess.check_output(['adb','-e','get-serialno'],text=True).strip()
guest = os.environ.get('GUEST_SERIAL') or host
serials = sorted({host,guest})
port = 46442
tag = 'AncestralPair'+secrets.token_hex(4)
package = 'org.rootenterprise.ancestralpair'
phone = '+12025550133'

def adb(serial,*args,timeout=40):
    return subprocess.check_output(['adb','-s',serial,*args],text=True,timeout=timeout)

def verify_emulator(serial):
    if not re.fullmatch(r'emulator-\d+',serial):
        raise RuntimeError('Use disposable emulators only')
    adb(serial,'wait-for-device',timeout=65)
    for _ in range(30):
        try:
            props=adb(serial,'shell','getprop')
            if re.search(r'^\[ro\.(?:kernel|boot)\.qemu\]: \[1\]',props,re.M) and '[sys.boot_completed]: [1]' in props:
                return
        except subprocess.CalledProcessError:
            pass
        time.sleep(1)
    raise RuntimeError('Emulator not ready: '+serial)

# Exercise the real UI handlers in the bundled WebViews. Each app has its own
# UID, localStorage, Keystore and process. Only the host gets a test household.
driver = r"""
(async()=>{
  const owner=Pair.owner(), phone='PHONE', report=s=>Pair.report(s);
  let stage='startup';
  const until=async test=>{
    for(let i=0;i<500;i++){
      const x=test(); if(x)return x;
      await new Promise(ok=>setTimeout(ok,100));
    }
    throw Error('timeout');
  };
  const find=sel=>until(()=>{
    const el=document.querySelector(sel);
    return el&&!el.disabled&&el.getClientRects().length&&el;
  });
  const tap=async key=>(await find('[data-choice="'+key+'"]')).click();
  async function fill(sel,value){
    const field=await find(sel);
    field.value=value;
    field.dispatchEvent(new Event('input',{bubbles:true}));
  }
  const number=async()=>{
    const digits=(await find('strong.sign-in-number')).textContent.replace(/\s/g,'');
    if(!/^\d{8}$/.test(digits))throw Error();
    return digits;
  };
  try {
    if(owner){
      stage='invite';
      (await find('#farm-telephone')).click();
      (await find('[data-app=invite]')).click();
      await find('[data-choice=identity-help]');
      await fill('#invite-name','Ramya');
      await tap('invite-ramya');
      await fill('#invite-phone',phone);
      await tap('keys-prepare');
      stage='help';
      await tap('identity-help');
      await find('.request-heading');
      report('invited');
      stage='pending';
      const request=await find('[data-choice=identity-pending]');
      if(!request.textContent.includes('Ramya'))throw Error();
      request.click();
      stage='approve';
      report('review-'+await number());
      const approve=await find('[data-choice=identity-decide]');
      if(!approve.textContent.includes('Ramya'))throw Error();
      approve.click();
      await tap('identity-done');
      report('approved');
    }else{
      const restart=!!PorchNative.playerRead('session');
      if(!restart){
        stage='pair';
        await fill('.invite-entry',phone);
        await tap('identity-pair');
        const code=await number();
        if(FarmFamilyKeys.authorized()||!PorchNative.playerRead('pending'))throw Error();
        report('request-'+code);
      }
      stage=restart?'restart':'enter';
      await until(()=>FarmFamilyKeys.authorized()&&FarmTogether.familyActive()&&FarmLife.role==='ramya');
      await find('#farm-telephone');
      if(FarmJoin.waiting()||!PorchNative.playerRead('session')||modal.open)throw Error();
      report(restart?'restored':'joined');
    }
  }catch(e){report('failed-'+stage);}
})();
""".replace('PHONE',phone)

# The APK's production post method is unreachable. Send the native bridge
# payload over a loopback-only adb reverse tunnel to the local Worker instead.
relay = r"""
    private void pairPost(String id,String raw) {
        try (java.net.Socket s=new java.net.Socket("127.0.0.1",PORT)) {
            s.setSoTimeout(12000);
            s.getOutputStream().write((raw+"\n").getBytes(StandardCharsets.UTF_8));
            String line=new java.io.BufferedReader(new java.io.InputStreamReader(s.getInputStream(),StandardCharsets.UTF_8)).readLine();
            org.json.JSONArray result=new org.json.JSONArray(line);
            reply(id,result.getInt(0),result.getJSONObject(1).toString());
        } catch(Exception e) { reply(id,0,FAILURE); }
    }
""".replace('PORT',str(port))

def build(temp,role):
    folder=temp/role
    main=folder/'app/src/main'
    shutil.copytree('app/src/main',main)
    (folder/'tools').mkdir()
    shutil.copy('tools/build.sh',folder/'tools')
    src=main/'java/org/rootenterprise/ancestral'
    app=package+role
    for f in [main/'AndroidManifest.xml',*src.glob('*.java')]:
        text=f.read_text().replace('org.rootenterprise.ancestral',app).replace('thedynamiclinker.com','offline.invalid')
        f.write_text(text.replace('<uses-permission android:name="android.permission.SEND_SMS"/>',''))
    def replace(path,old,new):
        text=path.read_text()
        assert text.count(old)==1,(path,old)
        path.write_text(text.replace(old,new))
    native=src/'PorchNative.java'
    replace(native,'try{workers.execute(()->post(id,raw));}','try{workers.execute(()->pairPost(id,raw));}')
    replace(native,'    private void post(String id,String raw) {',relay+'    private void post(String id,String raw) {')
    replace(native,'return SignInTexts.asked(host);','return true;')
    (src/'Pair.java').write_text('package '+app+''';
public final class Pair {
    @android.webkit.JavascriptInterface public boolean owner(){ return '''+str(role=='owner').lower()+'''; }
    @android.webkit.JavascriptInterface public void report(String marker){
        if(marker.matches("[a-z0-9-]{1,32}"))android.util.Log.i("'''+tag+'''",marker);
    }
}
''')
    replace(src/'MainActivity.java','web.loadUrl(LocalAssets.HOME);',
        'web.addJavascriptInterface(new Pair(),"Pair");web.loadUrl(LocalAssets.HOME);')
    assets=main/'assets'
    if role=='owner':
        shutil.copy('tests/fixture-household.js',assets)
        replace(assets/'index.html','<script src="app.js"></script>',
                '<script src="fixture-household.js"></script><script src="app.js"></script>')
    (assets/'pair-fixture.js').write_text(driver)
    replace(assets/'index.html','</body>','<script src="pair-fixture.js"></script></body>')
    env={**os.environ,'UNSIGNED_ONLY':'0','ANCESTRAL_KEYSTORE':str(folder/'test.jks'),
         'ANCESTRAL_KEY_ALIAS':'fixture','ANCESTRAL_KEY_PASSWORD':secrets.token_hex(24)}
    subprocess.run(['bash','tools/build.sh'],cwd=folder,env=env,check=True,stdout=subprocess.DEVNULL)
    return folder/'build/Ancestral.apk'

ops=set()
lock=threading.Lock()
class Relay(socketserver.StreamRequestHandler):
    def handle(self):
        self.connection.settimeout(15)
        request=json.loads(self.rfile.readline(65536))
        with lock:
            proc.stdin.write(json.dumps(request)+'\n')
            proc.stdin.flush()
            line=proc.stdout.readline()
            if not line:raise RuntimeError('Local family Worker stopped')
            status,body=json.loads(line)
            if status==200:ops.add(request['op'])
        self.wfile.write(line.encode())

def wait(serial,event):
    pattern=r'\b'+event+r'\b'
    for _ in range(135):
        log=adb(serial,'logcat','-d','-s',tag+':I','*:S')
        failed=re.search(r'failed-[a-z-]+',log)
        if failed:raise RuntimeError(serial+' '+failed.group())
        match=re.search(pattern,log)
        if match:return match
        time.sleep(.5)
    raise RuntimeError('Timed out on '+serial+' waiting for '+event)

def launch(serial,role):
    adb(serial,'shell','am','start','-W','-n',package+role+'/.MainActivity')

for serial in serials:verify_emulator(serial)
with tempfile.TemporaryDirectory() as name,contextlib.ExitStack() as stack:
    builds={role:build(pathlib.Path(name),role) for role in ('owner','guest')}
    env={**os.environ,'ANCESTRAL_PORCH':str(worker),'TEST_IDENTITY_DELIVERY':'',
         'TEST_FAMILY_PIN':hashlib.sha256(b'a'*64).hexdigest()}
    proc=subprocess.Popen(['node','tests/porch-test.mjs'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,env=env)
    stack.callback(proc.wait)
    stack.callback(proc.terminate)
    server=stack.enter_context(socketserver.ThreadingTCPServer(('127.0.0.1',0),Relay))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    stack.callback(server.shutdown)
    for serial in serials:
        adb(serial,'reverse','--no-rebind',f'tcp:{port}',f'tcp:{server.server_address[1]}')
        stack.callback(adb,serial,'reverse','--remove',f'tcp:{port}')
    for serial,role in [(host,'owner'),(guest,'guest')]:
        result=adb(serial,'install',str(builds[role]),timeout=90)
        if 'Success' not in result:raise RuntimeError('Install failed: '+result)
        stack.callback(adb,serial,'uninstall',package+role)
    launch(host,'owner')
    wait(host,'invited')
    print('PASS Android inviter saved Ramya and opened Help sign in',flush=True)
    launch(guest,'guest')
    code=wait(guest,r'request-(\d{8})').group(1)
    if host==guest:launch(host,'owner')
    assert wait(host,r'review-(\d{8})').group(1)==code
    wait(host,'approved')
    if host==guest:launch(guest,'guest')
    wait(guest,'joined')
    print('PASS Android request matched, approved and signed in on the other install',flush=True)
    adb(guest,'shell','am','force-stop',package+'guest')
    launch(guest,'guest')
    wait(guest,'restored')
    assert {'identity-assign','identity-pair','identity-review','identity-approve','identity-check','family-me'}<=ops
    assert not {'identity-forward','identity-request','identity-confirm'}&ops
    print('PASS Android cold restart as Ramya without a link or SMS on',len(serials),'emulator(s)',flush=True)
PY

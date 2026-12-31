#!/usr/bin/env bash
# Only the disposable package can see the synthetic identity and model.
# Set BUILD_ONLY=1 to validate compilation without an emulator.
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ ${BUILD_ONLY:-0} != 1 ]]; then
    export ANDROID_SERIAL="${ANDROID_SERIAL:-$(adb -e get-serialno)}"
    if [[ ! $ANDROID_SERIAL =~ ^emulator-[0-9]+$ ]] ||
       ! adb shell getprop | grep -E '^\[ro\.(kernel|boot)\.qemu\]: \[1\]' >/dev/null; then
        echo 'Use an Android SDK emulator.' >&2
        exit 2
    fi
fi
app=org.rootenterprise.ancestralfixture
temp=$(mktemp -d "${TMPDIR:-/tmp}/ancestral-auth.XXXXXXXX")
installed=false
cleanup() {
    if $installed; then adb uninstall "$app" >/dev/null || true; fi
    rm -rf -- "$temp"
}
trap cleanup EXIT
mkdir -p "$temp/app/src" "$temp/tools"
cp -R app/src/main "$temp/app/src/"
cp tests/fixture-household.js "$temp/app/src/main/assets/"
cp tools/build.sh "$temp/tools/"
cp tests/SignInFixture.java tests/VoiceRequestTest.java "$temp/app/src/main/java/org/rootenterprise/ancestral/"
cd "$temp"
tag="FamilyFixture$$"
python3 - "$tag" <<'PY'
import pathlib,re,sys
main=pathlib.Path("app/src/main")
base=main/"java/org/rootenterprise/ancestral"
for f in [main/"AndroidManifest.xml",*base.glob("*.java")]:
    f.write_text(f.read_text().replace('org.rootenterprise.ancestral','org.rootenterprise.ancestralfixture')
        .replace('AncestralAuthTest',sys.argv[1]))

def replace(name,old,new):
    file=base/(name+'.java')
    source=file.read_text()
    if source.count(old)!=1:raise RuntimeError('Fixture entry changed in '+name)
    file.write_text(source.replace(old,new))

replace("ChatAssistant","activity.startActivity(browser)","SignInFixture.open(activity,url)")
replace("MainActivity",'web.loadUrl(LocalAssets.HOME);',
        'web.addJavascriptInterface(new SignInFixture(web), "Fixture"); web.loadUrl(LocalAssets.HOME);')
# Never send the synthetic household to the real family service.
replace("PorchNative","try{workers.execute(()->post(id,raw));}",
        'try{workers.execute(()->reply(id,0,FAILURE));}')
protocol=base/"PlanProtocol.java"
source,n=re.subn(r'(String request\(String endpoint,String access,String body,boolean events,JSONObject receipt\) throws Exception *\{).*?^    \}',
    lambda m:m.group(1)+'\n        return SignInFixture.request(endpoint,access,body,events,receipt);\n    }',
    protocol.read_text(),flags=re.M|re.S)
if n!=1 or '.openConnection(' in source:raise RuntimeError('Fixture transport entry changed')
protocol.write_text(source)
index=main/'assets/index.html'
html=index.read_text()
anchor='<script src="app.js"></script>'
assert html.count(anchor)==1
index.write_text(html.replace(anchor,'<script src="fixture-household.js"></script>'+anchor)
    .replace('</body>', '<script src="fixture.js"></script></body>'))
PY

cat > app/src/main/assets/fixture.js <<'JS'
(async()=>{
  const $=s=>document.querySelector(s);
  const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  async function until(test){
    for(let i=0;i<350;i++){
      const value=test();
      if(value)return value;
      await sleep(150);
    }
    throw Error('timeout');
  }
  const find=s=>until(()=>{const e=$(s);return e&&!e.disabled&&e.getClientRects().length&&e});
  const card='[data-workshop="home"] .ws-card';
  const count=()=>$(card+' .ws-step output')?.textContent.trim();
  const firstNote='She calls the orchard her office.';
  const voiceDescription='Calls me Sprout and loves gardening.\n'+
    'She jokes about the peas and asks about my day.\n'.repeat(3500)+'She ends with “晚安”.';
  let stage='launch';
  let catalog=false;
  window.addEventListener('plan-result',e=>{
    const d=e.detail;
    if(d.type==='textModels' && d.accounts[d.selected]?.connected && d.textModels?.[0]?.slug==='fixture-text')
      catalog=true;
  });
  try {
    await find('#farm-settings');
    // Use the real Android Keystore and bundled WebView, with a disposable
    // value unrelated to the offline household or any online account.
    stage='player-vault';
    const sample=JSON.stringify({key:'e'.repeat(64),as:'fixture'});
    if(localStorage.getItem('fixture-installed')==='yes'){
      if(PorchNative.playerRead('legacy')!==sample)throw Error('Lost vault entry');
      if(!PorchNative.playerWrite('legacy','')||PorchNative.playerRead('legacy')!=='')throw Error('Delete failed');
      Fixture.report('passed-player-vault');
    }else{
      if(!PorchNative.playerWrite('legacy',sample)||PorchNative.playerRead('legacy')!==sample)throw Error('Write failed');
      // Wait for layout. Focus arrives with the first tap on an emulator.
      stage='invite-visible';
      await until(()=>document.readyState!=='loading');
      await sleep(500);
      const transport=FarmTogether.transport;
      FarmTogether.transport=async req=>req.op==='identity-list'?{code:200,body:{assignments:[]}}:{code:403,body:{}};
      stage='invite-phone';
      FarmLife.open('phone');
      (await find('[data-shortcut=invite]')).click();
      stage='invite-search';
      const input=await find('.invite-picker input');
      input.value='Luna';input.dispatchEvent(new Event('input'));
      (await find('[data-choice=invite-luna]')).click();
      stage='invite-profile';
      await find('[data-choice=keys-prepare]');
      if(document.querySelector('[data-choice=identity-remove]'))throw Error('Revoke before an invitation');
      stage='invite-focus';
      const mobile=await find('#invite-phone');
      const receive=FarmInvites.contactResults;
      let status;
      FarmInvites.contactResults=(id,rows,result)=>{status=result;receive(id,rows,result);};
      mobile.scrollIntoView({block:'center'});
      await sleep(350);
      const rect=mobile.getBoundingClientRect();
      Fixture.tapField((rect.left+rect.width/2)/innerWidth,(rect.top+rect.height/2)/innerHeight);
      await until(()=>document.activeElement===mobile);
      // A fresh emulator has no READ_CONTACTS permission. Verify the actual
      // Java callback without prompting for permission or reading any data.
      stage='invite-callback';
      await until(()=>status);
      FarmInvites.contactResults=receive;
      stage='invite-permission';
      if(status!=='permission')throw Error('Missing permission response');
      await find('#invite-phone-results button');
      mobile.blur();
      await sleep(500);
      stage='invite-back';
      if(!handleBack()||(await find('.invite-picker input')).value!=='Luna')throw Error('Back lost query');
      stage='invite-launcher';
      handleBack();await find('[data-shortcut=invite]');
      closeModal();
      FarmTogether.transport=transport;
      Fixture.report('passed-invite');
      stage='cat-sort';
      await ABCHouse.open();
      (await find('[data-abc-page="2"]')).click();
      (await find('[data-visit=cats]')).click();
      (await find('[data-cat=style]')).click();
      if($('#abc-cats').dataset.style!=='soft')throw Error('Style');
      for(const perch of [1,4,2,0,2,3,0,2,0,3]){
        (await find('[data-perch="'+perch+'"]')).click();
        await sleep(90);
      }
      await find('[data-cat=next]');
      if($('#abc-total').textContent!=='3')throw Error('Tickets');
      ABCHouse.back();ABCHouse.back();
      Fixture.report('passed-cat-sort');
    }
    stage='launch';
    (await find('#farm-settings')).click();
    (await find('#kit-family')).click();
    await find('nav [data-tab=home][aria-current=page]');
    if(localStorage.getItem('fixture-installed')==='yes'){
      stage='restart';
      await until(()=>count()==='5' && $(card).textContent.includes('Test title'));
      // Query the catalog again in a fresh process. There should be no second login.
      Plan.command('textModels','{}');
      await until(()=>catalog);
      if(getPerson('voice-resident')?.voice?.lines.length!==12)throw Error('Voice missing after cold restart');
      const resident=getPerson('voice-resident');
      if(resident.voice.guidance!==voiceDescription)throw Error('Voice description changed after restart');
      if(JSON.stringify(resident.voiceNotes.map(n=>n.text))!==JSON.stringify([firstNote,voiceDescription]))
        throw Error('Teaching history changed after restart');
      Fixture.report('passed-restarted');
      return;
    }
    stage='agent';
    (await find('#agent-connect')).click();
    await find('#ws-dialog');
    stage='sign-in';
    if(!$('#ws-account-box').open)(await find('#ws-account-name')).click();
    (await find('#ws-login')).click();
    stage='models';
    await until(()=>catalog && !document.hidden);
    stage='diagnostic';
    if(!$('#ws-account-box').open)$('#ws-account-name').click();
    (await find('#ws-test')).click();
    await until(()=>$('#ws-receipt')?.dataset.result==='passed' && $('#ws-receipt').textContent.includes('19 total'));
    stage='request';
    await find('#ws-ask');
    const fill=()=>{
      const box=$('#ws-ask');
      if(!box||box.disabled)return;
      box.value='Add a visit tracker with a counter that starts at four.';
      box.dispatchEvent(new Event('input',{bubbles:true}));
    };
    fill();
    const send=await until(()=>{
      const button=$('#ws-send');
      if(!$('#ws-ask')?.value)fill();
      return button&&!button.disabled&&button.getClientRects().length&&button;
    });
    send.click();
    stage='preview';
    (await find('#ws-install')).click();
    stage='install';
    await until(()=>count()==='4' && $(card).textContent.includes('Test title'));
    const buttons=document.querySelectorAll(card+' .ws-step button');
    if(buttons.length<2)throw Error('stepper');
    stage='interaction';
    buttons[buttons.length-1].click();
    await until(()=>count()==='5');
    stage='voice';
    Workshop.back();
    const resident = person({name:'Fern',relation:'Wife',likes:'Gardening',notes:'private fixture note',phone:'+10005550101'},'voice-resident');
    state.members.push(resident);
    if(!save())throw Error('fixture save');
    FarmVoice.edit(resident,()=>closeModal());
    let hints = await find('[name=guidance]');
    hints.value = firstNote;
    hints.dispatchEvent(new Event('input',{bubbles:true}));
    (await find('#farm-voice-add')).click();
    hints = await find('[name=guidance]');
    if(hints.value!=='')throw Error('Saved note remained in editor');
    hints.value = voiceDescription;
    hints.dispatchEvent(new Event('input',{bubbles:true}));
    (await find('#farm-voice-generate')).click();
    await until(()=>getPerson('voice-resident').voice?.lines.length===12);
    const learned=FarmLines.greeting(getPerson('voice-resident'),null);
    if(!learned.startsWith('Sprout,'))throw Error('Fixture voice did not play');
    localStorage.setItem('fixture-installed','yes');
    Fixture.report('passed-installed');
  }catch(e){Fixture.report('failed-'+stage)}
})();
JS
unset ANCESTRAL_KEYSTORE ANCESTRAL_KEY_ALIAS
export ANCESTRAL_KEY_PASSWORD="$(python3 -c 'import secrets;print(secrets.token_hex(24))')"
HOME="$temp" UNSIGNED_ONLY=0 bash tools/build.sh >/dev/null
if [[ ${BUILD_ONLY:-0} == 1 ]]; then echo 'Ancestral Android fixture compiled and signed.'; exit 0; fi
adb install build/Ancestral.apk >/dev/null
installed=true
python3 - "$app" "$tag" <<'PY'
import re,sys,time,subprocess
app,tag=sys.argv[1:]

def adb(*args):
    return subprocess.check_output(['adb',*args],stderr=subprocess.DEVNULL,timeout=25).decode(errors='replace')

def launch():
    adb('shell','am','start','-W','-n',app+'/.MainActivity')

def markers():
    return adb('logcat','-d','-s',tag+':I','*:S')

def until(word,seconds=65):
    end=time.monotonic()+seconds
    while time.monotonic()<end:
        text=markers()
        failed=re.search(r'failed-[a-z-]+|loopback-failed',text)
        if failed:sys.exit('Ancestral fixture '+failed.group())
        if word in text:
            print('Ancestral fixture',word,flush=True)
            return
        time.sleep(.5)
    sys.exit('Timeout waiting for '+word)

launch()
until('passed-invite')
until('passed-cat-sort')
until('settings-open')
time.sleep(4)
screen=adb('shell','dumpsys','activity','activities')
if not any('com.android.settings' in line and 'resumedactivity' in line.lower() for line in screen.splitlines()):
    sys.exit('Settings did not take foreground')
services=adb('shell','dumpsys','activity','services',app)
if 'PlanLoginService' not in services or 'isForeground=true' not in services:
    sys.exit('No foreground service during approval')
for marker in ['loopback-ok','grant-ok','identity-issued']:until(marker)
launch()
for marker in ['renew-ok','initial-session','check-ok','extend-ok','voice-interrupted','voice-ok','passed-installed']:until(marker)
# Background the WebView as a user would before a cold launch. Chromium
# batches localStorage writes. Killing the foreground renderer immediately
# after setItem can lose the fixture marker and repeat initial setup.
adb('shell','input','keyevent','KEYCODE_HOME')
time.sleep(5)
adb('shell','am','force-stop',app)
launch()
until('reopened-session')
until('passed-restarted')
until('passed-player-vault')
if markers().count('settings-open')!=1:sys.exit('Unexpected second sign-in')
print('Ancestral passed simulated sign-in, refresh, connection test, snippet installation, interrupted voice generation, retry and persistence.')
PY

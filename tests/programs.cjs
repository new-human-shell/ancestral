/* Run from the repo root with playwright-core and CHROME_PATH. */
'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const assets=path.resolve(__dirname,'..','app/src/main/assets');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
  try{
    const p=await browser.newPage({viewport:{width:360,height:790},isMobile:true,hasTouch:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(5000);
    await p.route('**/*',route=>{
      const f=path.resolve(assets,'.'+new URL(route.request().url()).pathname);
      if(!f.startsWith(assets+'/')||!fs.existsSync(f))return route.abort();
      return route.fulfill({path:f});
    });
    await p.addInitScript(()=>{
      window.requests=[];
      window.Plan={command(type,json){
        const packet={type,selected:0,accounts:[{connected:true,signedIn:true}],textModels:[{slug:'fixture'}]};
        if(type==='extend'){
          requests.push(JSON.parse(json));
          if(requests.length===1){
            packet.reason='HTTP 429 · subscription_sharing_usage_limit_exceeded';
            packet.message='Usage limit';
          }else packet.result=JSON.stringify({title:'Sample',place:'home',blocks:[
            {type:'program',key:'game',init:{points:0,player:''},view:[
              {type:'input',label:'Player',key:'player'},
              {type:'text',text:['cat','User ', '$player']},
              {type:'text',text:['cat','Points ', '$points']},
              {type:'button',label:'Advance',disabled:['=','$player',''],repeat:20,until:['>=','$points',10],
               steps:[{points:['+','$points',1]},{points:['*','$points',2]}]}
            ]}
          ]});
        }
        setTimeout(()=>window.dispatchEvent(new CustomEvent('plan-result',{detail:packet})),15);
      }};
    });
    await p.goto('https://local.test/index.html');
    await p.click('#farm-settings');
    await p.click('#agent-connect');
    await p.fill('#ws-ask','Build a counter');
    await p.click('#ws-send');
    await p.waitForSelector('#ws-credits[open]',{state:'attached'});
    await p.click('#ws-account-box:not([open]) > summary');
    await p.waitForSelector('#ws-credits[open] #ws-retry');
    assert.match(await p.innerText('#ws-credits'),/100%/);
    assert.equal(await p.inputValue('#ws-ask'),'Build a counter');
    await p.locator('#ws-credits button').first().click();
    await p.waitForFunction(()=>document.querySelector('#ws-status').textContent.includes('After checking'));
    assert.equal(await p.evaluate(()=>requests.length),1);
    await p.click('#ws-retry');
    await p.click('#ws-install');
    const requests=await p.evaluate(()=>window.requests);
    assert.equal(requests.length,2);
    assert.equal(requests[0].input,requests[1].input);
    assert.match(requests[1].instructions,/program block/);
    const score=p.locator('[data-workshop] .program-view').first();
    const button=score.getByText('Advance');
    const field=score.locator('input[type=text]');
    assert(await button.isDisabled());
    await field.focus();
    await p.keyboard.type('Example');
    assert.equal(await field.inputValue(),'Example');
    assert(await field.evaluate(el=>el===document.activeElement));
    assert.match(await score.innerText(),/User Example/);
    assert(await button.isEnabled());
    await button.click();
    assert.match(await score.innerText(),/Points 14/);
    await p.reload();
    await p.click('#farm-settings');
    assert.match(await score.innerText(),/Points 14/);
    assert.deepEqual(errors,[]);
    console.log('Usage recovery, explicit retry and program persistence passed.');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

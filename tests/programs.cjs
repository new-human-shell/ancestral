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
            {type:'program',key:'game',init:{points:0},view:[
              {type:'text',text:['cat','Points ', '$points']},
              {type:'button',label:'Advance',repeat:20,until:['>=','$points',10],
               steps:[{points:['+','$points',1]},{points:['*','$points',2]}]}
            ]}
          ]});
        }
        setTimeout(()=>window.dispatchEvent(new CustomEvent('plan-result',{detail:packet})),15);
      }};
    });
    await p.goto('https://local.test/index.html');
    await p.click('#agent-connect');
    await p.fill('#ws-ask','Build a counter');
    await p.click('#ws-send');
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
    await p.locator('[data-workshop]').getByText('Advance').click();
    const score=p.locator('[data-workshop] .program-view').first();
    assert.match(await score.innerText(),/Points 14/);
    await p.reload();
    assert.match(await score.innerText(),/Points 14/);
    assert.deepEqual(errors,[]);
    console.log('Usage recovery, explicit retry and program persistence passed.');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

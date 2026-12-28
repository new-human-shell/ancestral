// No network. The native bridge returns the same public fields as on Android.
'use strict';
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const assets=path.resolve(__dirname,'../app/src/main/assets');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
  try{
    const page=await browser.newPage({viewport:{width:320,height:730},isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(6000);
    page.setDefaultNavigationTimeout(45000);
    await page.route('**/*',route=>{
      const file=path.resolve(assets,'.'+new URL(route.request().url()).pathname);
      if(!file.startsWith(assets+'/')||!fs.existsSync(file))return route.abort();
      return route.fulfill({path:file});
    });
    await page.addInitScript(()=>{
      let selected=0;
      window.calls=[];
      window.Plan={command(type,json){
        const input=JSON.parse(json);
        calls.push([type,input]);
        if(type==='select')selected=input.index;
        const packet={type,selected,accounts:[0,1].map(()=>({email:'same@example.invalid',connected:true,signedIn:true})),
          textModels:[{slug:'fixture-one'},{slug:'fixture-two'}]};
        if(type==='checkPlan'){
          const count=calls.filter(x=>x[0]===type).length;
          if(count===1)packet.result=JSON.stringify({model:input.model,matched:true,completedAt:1797200000000,
              input_tokens:12,output_tokens:7,total_tokens:19,requestId:'req_'+'x'.repeat(64)});
          if(count===2)packet.result=JSON.stringify({matched:false});
          if(count===3)Object.assign(packet,{message:'Limit',reason:'HTTP 429 · subscription_sharing_usage_limit_exceeded'});
          if(count===4)Object.assign(packet,{message:'Reconnect this account.',reason:'HTTP 401',textModels:[]});
        }
        setTimeout(()=>window.dispatchEvent(new CustomEvent('plan-result',{detail:packet})),20);
      }};
    });
    await page.goto('https://local.test/index.html');
    await page.click('#farm-settings');
    await page.click('#kit-family');
    await page.click('#agent-connect');
    await page.fill('#ws-ask','private draft');
    await page.selectOption('#ws-model','fixture-two');
    await page.click('#ws-account-name');
    assert.equal(await page.locator('#ws-account option').first().textContent(),'1 · same@example.invalid');
    assert.match(await page.innerText('#ws-test'),/fixture-two/);
    const calls=()=>page.evaluate(()=>window.calls.filter(c=>c[0]==='checkPlan'));
    assert.deepEqual(await calls(),[]);
    await page.click('#ws-test');
    await page.waitForSelector('#ws-receipt[data-result="passed"]');
    assert.deepEqual(await calls(),[['checkPlan',{model:'fixture-two'}]]);
    assert.match(await page.innerText('#ws-receipt'),/19 total[\s\S]*Billing source unknown/);
    assert.equal(await page.locator('#ws-dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1),true);
    assert.equal(await page.evaluate(()=>localStorage.getItem('ancestral.v1')),null);
    await page.click('#ws-usage');
    await page.waitForSelector('#ws-account:enabled');
    assert.equal(await page.isVisible('#ws-receipt'),true);
    await page.selectOption('#ws-account','1');
    await page.waitForSelector('#ws-test:enabled');
    assert.equal(await page.isVisible('#ws-receipt'),false);
    await page.click('#ws-test');
    await page.getByText('Could not verify the test reply.').waitFor();
    assert.equal(await page.isVisible('#ws-receipt'),false);
    await page.click('#ws-test');
    await page.waitForSelector('#ws-credits[open]');
    assert.equal(await page.isVisible('#ws-retry'),false);
    assert.equal(await page.inputValue('#ws-ask'),'private draft');
    assert.equal((await calls()).length,3);
    await page.click('#ws-test');
    await page.getByText(/Reconnect this account/).waitFor();
    assert.equal(await page.isVisible('#ws-test'),false);
    assert.equal(await page.isVisible('#ws-receipt'),false);
    assert.equal(await page.isEnabled('#ws-send'),false);
    assert.deepEqual(errors,[]);
    console.log('Synthetic plan check passed: explicit request, prompt isolation, receipt, account switch, failed check, limit, expired access.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

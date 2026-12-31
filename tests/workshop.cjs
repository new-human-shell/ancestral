'use strict';
// This test runs in both source trees. Only local assets + a synthetic model.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const family=fs.existsSync(path.resolve(__dirname,'../app/src/main/assets'));
const root=path.resolve(__dirname,family?'../app/src/main/assets':'../assets');
const open=family?'#agent-connect':'#loom-agent',name=family?'Ancestral':'Optimal';
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  let target=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
  if(!target.startsWith(root+path.sep)||!fs.existsSync(target))return res.writeHead(404).end();
  const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.svg':'image/svg+xml','.css':'text/css','.png':'image/png','.webp':'image/webp','.tif':'image/tiff'};
  res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream'});fs.createReadStream(target).pipe(res);
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
  const errors=[];
  async function device(width){
    const p=await browser.newPage({viewport:{width,height:805},isMobile:true,hasTouch:true});
    p.setDefaultTimeout(9500);p.setDefaultNavigationTimeout(75000);
    p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
    await p.addInitScript(family=>{
      if(family){
        localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.jason');
      }
      window.calls=[];
      window.Plan={command(type,data){
        calls.push([type,JSON.parse(data)]);
        if(type==='login')sessionStorage.login='ok';
        const on=!!sessionStorage.login;
        const textModels=type==='textModels'||type==='extend'?[{slug:'test-model',display:'Test model'}]:[];
        const reply={title:'Field tracker',place:'home',options:{green:'#135679'},blocks:[
          {type:'stepper',label:'Count',key:'counter',start:4},
          {type:'value',label:'Double',expr:['*','counter',2]},
          {type:'note',key:'memo',label:'Notes'},
          {type:'text',text:'Five!',when:['=','counter',5]},
          {type:'button',label:'Clear',set:{counter:0}}
        ]};
        if(type==='extend'&&JSON.parse(JSON.parse(data).input).revise)reply.title='Revised counter';
        setTimeout(()=>dispatchEvent(new CustomEvent('plan-result',{detail:{type,selected:on?0:-1,accounts:on?[{email:'test@example.invalid',connected:true,signedIn:true}]:[],textModels,result:JSON.stringify(reply)}})),10);
      }};
    },family);
    await p.goto(url);
    if(family)await p.evaluate(()=>FarmAdmin.open('home'));
    await p.waitForSelector(open);return p;
  }
  try{
    const a=await device(376);
    const css='[data-workshop="home"] .ws-card';
    await a.click(open);
    await a.screenshot({path:'build/workshop.png'});
    if(!await a.isVisible('#ws-login'))await a.click('#ws-account-box:not([open]) > summary');
    await a.click('#ws-login');await a.fill('#ws-ask','Add a counter');await a.click('#ws-send');
    await a.waitForSelector('#ws-install');assert.equal(await a.locator(css).count(),0);
    await a.click('#ws-install');await a.click(css+' .ws-step button:last-child');
    assert.equal(await a.textContent(css+' .ws-value output'),'10');
    await a.fill(css+' textarea','local-private-fixture');await a.reload();
    if(family)await a.evaluate(()=>FarmAdmin.open('home'));
    await a.waitForSelector(css);assert.equal(await a.inputValue(css+' textarea'),'local-private-fixture');
    await a.click(css+' .ws-title button');
    await a.fill('#ws-ask','Rename it');await a.click('#ws-send');
    await a.getByText('Revised counter',{exact:true}).waitFor();await a.click('#ws-install');
    assert.equal(await a.textContent(css+' .ws-step output'),'5');
    const requests=await a.evaluate(()=>window.calls.filter(x=>x[0]==='extend'));
    assert.equal(requests.length,1);assert(!JSON.stringify(requests).includes('local-private-fixture'));
    assert(requests[0][1].input.includes('Field tracker'));
    await a.click(open);await require('./preview-fixture.cjs')(a,'Task board');await a.click('#ws-install');
    assert.equal(await a.locator(css).count(),2);
    await a.screenshot({path:'build/tools.png'});
    await a.click(open);
    const [file]=await Promise.all([a.waitForEvent('download'),a.click('#ws-export')]);
    const data=fs.readFileSync(await file.path(),'utf8'),bundle=JSON.parse(data);
    assert.equal(bundle.app,name);assert.equal(bundle.items.length,2);
    assert(!data.includes('test@example.invalid'));assert(data.includes('local-private-fixture'));
    const b=await device(320);await b.click(open);
    const importFile=async body=>b.setInputFiles('#ws-file',{name:'backup.json',mimeType:'application/json',buffer:Buffer.from(body)});
    await importFile(JSON.stringify({...bundle,app:'Other'}));await b.waitForSelector('#ws-message:not(:empty)');assert(!await b.isVisible('#ws-replace'));
    await importFile(data);await b.click('#ws-replace');await b.click('#ws-done');
    assert.equal(await b.locator(css).count(),2);assert.equal(await b.inputValue(css+' textarea'),'local-private-fixture');
    await b.click(open);await b.locator('#ws-items input').first().uncheck();assert.equal(await b.locator(css).count(),1);
    await b.click('#ws-undo');assert.equal(await b.locator(css).count(),2);
    if(family){
      await b.click('#ws-reset');await b.click('#ws-back');
      assert(await b.isVisible('#ws-dialog'));assert(!await b.isVisible('#ws-restore'));
    }
    await b.click('#ws-reset');await b.click('#ws-replace');assert.equal(await b.locator(css).count(),0);
    await b.click('#ws-undo');await b.click('#ws-source summary');
    await b.fill('#ws-json',JSON.stringify({title:'Not supported',place:'home',blocks:[{type:'button',label:'test',action:'eval'}]}));await b.click('#ws-check');
    assert(!await b.isVisible('#ws-install'));assert.equal(await b.locator(css).count(),2);
    assert.equal(await b.evaluate(()=>document.getElementById('ws-dialog').scrollWidth>document.getElementById('ws-dialog').clientWidth+1),false);
    assert.deepEqual(errors,[]);console.log(name+' passed: mock login, live install, interactive formulas, revision, privacy, migration, reset, undo and unsupported input');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.close());

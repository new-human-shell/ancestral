"""Seek the summoning shots without loading a save, network, image or codec."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

ASSETS = Path(__file__).resolve().parents[1] / 'app/src/main/assets'
TEST = """() => {
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d',{willReadFrequently:true});
  const {draw,duration,cues}=FarmSixInvocations;
  const check=(ok,label)=>{if(!ok)throw Error(label);};
  let labels=[],casts=[];
  const text=c.fillText.bind(c);
  c.fillText=(s,...args)=>{labels.push(s);text(s,...args);};
  function render(key,p,w=282,h=414){
    canvas.width=w;canvas.height=h;labels=[];
    c.save();c.resetTransform();c.lineWidth=7;
    draw(c,w,h,key,p,null,(d,W,H,k,t)=>{
      check(W===w&&H===h&&t===p&&k===key,'caster viewport');
      const tr=d.getTransform();
      check(Math.abs(tr.e)+Math.abs(tr.f)+Math.abs(tr.a-1)<.001,'caster coordinates');
      casts.push(k);
    });
    check(c.lineWidth===7&&c.globalAlpha===1,'drawing state leaked');
    c.restore();
    const pixels=c.getImageData(0,0,w,h).data;
    let sum=0;
    for(let j=0;j<pixels.length;j+=44){
      check(pixels[j+3]>240,key+' transparent seam at '+p);
      sum=(sum*31+pixels[j]+pixels[j+1]*3+pixels[j+2]*7)>>>0;
    }
    return sum;
  }
  check(duration('samson')===32000&&duration('unknown')===0,'timing');
  const cities=['BEIJING','HYDERABAD','SANTA BARBARA','AUSTIN, TX'];
  for(const [j,city] of cities.entries()){
    const p=.12+j*.11,first=render('samson',p);
    check(labels.includes(city)&&labels.some(s=>s.includes('MOSSAD')),'location '+city);
    check(render('samson',p+.012)!==first,'static shot');
    check(render('samson',p)===first,'seek changed image');
    const close=.096+j*.11;
    const print=render('samson',close,352,216);
    render('samson',close+.08);
    check(render('samson',close,352,216)===print,'print changed on rotation '+city);
  }
  for(const p of [.56,.637,.78,.839]){
    render('samson',p,682,216);
    check(cities.every(city=>labels.includes(city)),'missing connection');
  }
  const blast=render('samson',.854),orbit=render('samson',.898);
  check(blast!==render('samson',.795),'stationary fireball');
  render('samson',.842,682,216);
  check(blast===render('samson',.854)&&orbit===render('samson',.898),'rotation changed the finale');
  render('samson',.71);render('samson',.90);
  check(casts.join()==='samson','caster insert');
  // Use the real arena callback as well as the stand-in above. A second
  // suit behind the dissolve or the default caster would both fail here.
  const stage=FarmSixAscension.stage(c,()=>{}),giant=FarmSixInvocations.giant;
  const threat={key:'elsevier',caster:'typesetter',name:'Maxwell · Elsevier'};
  let suits=[],bosses=0;
  window.FarmSixVisitor={early:()=>bosses++};
  FarmSixInvocations.giant=(ctx,id,...args)=>{suits.push(id);giant(ctx,id,...args);};
  for(const p of [.04,.15]){
    suits=[];labels=[];bosses=0;
    stage.arena(c,{time:2,actors:[],stage:'action',flip:1,fall:0,power:1,hp:300,
      total:855,title:'',coins:100,adds:{typesetter:76},shot:{enemy:true,threat,p}});
    check(bosses===(p<.08?1:0),'boss in Elsevier insert');
    check(suits.join()==='typesetter'&&labels.includes(threat.name),'wrong Elsevier caster');
  }
  FarmSixInvocations.giant=giant;stage.stop();delete window.FarmSixVisitor;
  check(duration('chains')===10200,'full pager sequence');
  render('chains',.25);
  check(labels.includes('PAGERS')&&labels.some(s=>s.startsWith('A  ·')),'original shipment');
  render('chains',.47);
  check(labels.some(s=>s.startsWith('B  ·'))&&!labels.some(s=>s.startsWith('A  ·')),'swap');
  render('chains',.555);
  check(labels.includes('15:30')&&!labels.includes('1 NEW PAGE'),'idle LCD');
  const page=render('chains',.64);
  check(labels.includes('1 NEW PAGE'),'missed page');
  check(render('chains',.798)!==page&&page===render('chains',.64),'impact or rewind');
  const metal=FarmSixTableaux.strand;
  let harness=0;
  FarmSixTableaux.strand=(...args)=>{harness++;metal(...args);};
  for(const key of ['bailiff','typesetter'])render(key,.29);
  render('bailiff',.65);
  check(harness===6,'different chains in close-up');
  FarmSixTableaux.strand=metal;
  const heard=[],s={threat:{key:'samson'}},fx=(e,k,v)=>heard.push(v);
  for(const p of [.081,.19,.3,.41,.52,.61,.68,.885]){
    s.p=p;cues(s,fx);cues(s,fx);
  }
  check(heard.join()==='3,3,3,3,4,5,6,7','duplicate sound cues');
  cues({threat:s.threat,p:.61,skip:true},fx);
  check(heard.length===8,'audio after skip');
  for(const key of ['proxy','goyslop','idf','mossad','theft','academic','elsevier','paywall','bailiff','typesetter','chains']){
    check(duration(key)>=6500&&duration(key)<duration('samson'),'duration '+key);
    const caster=render(key,.15);
    check(casts.at(-1)===key,'missing 3D cast '+key);
    check(caster!==render(key,.35),'missing animation '+key);
    render(key,.61,349,212);
    render(key,.78);
  }
}"""


def run(browser):
    p = browser.new_page()
    for name in ('farm-land.js', 'farm-six-tableaux.js', 'farm-six-invocations.js', 'farm-six-ascension.js'):
        p.add_script_tag(content=(ASSETS / name).read_text())
    p.evaluate(TEST)
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS four cities, call, clocks, impact, caster, seek and skip')

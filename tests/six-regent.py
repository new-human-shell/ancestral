"""Run the real 3D renderer and its no-WebGL path against the shipped painting."""
from base64 import b64encode
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ASSETS = Path(__file__).resolve().parents[1] / 'app/src/main/assets'


def run(browser):
    page = browser.new_page()
    page.add_script_tag(content=(ASSETS / 'farm-six-regent.js').read_text())
    src = ['data:image/webp;base64,' + b64encode((ASSETS / 'art' / name).read_bytes()).decode()
           for name in ('side-b-regent.webp', 'regent-face.webp')]
    counts = page.evaluate("""async src=>{
        const [img,face]=await Promise.all(src.map(async uri=>{
          const image=new Image();image.src=uri;
          await image.decode();
          return image;
        }));
        const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
        const w=c.canvas.width=352,h=c.canvas.height=502;
        const check=(ok,label)=>{if(!ok)throw Error(label)};
        const draw=(opts,atlas=face)=>{
          c.clearRect(0,0,w,h);
          const mesh=FarmSixRegent.draw(c,w,h,{t:1,...opts},img,atlas);
          check(mesh&&mesh.joints>=36&&mesh.triangles>10000,'No articulated 3D mesh');
          const rgba=c.getImageData(0,0,w,h).data;
          let covered=0,hash=0;
          for(let i=0;i<rgba.length;i+=4)if(rgba[i+3]){
            covered++;hash=(hash*31+rgba[i]+2*rgba[i+1]+3*rgba[i+2])>>>0;
          }
          check(covered>4200,'Missing silhouette '+JSON.stringify(opts));
          return {...mesh,hash};
        };
        const a=draw({}),profile=draw({orbit:Math.PI/2}),back=draw({orbit:Math.PI});
        check(new Set([a.hash,profile.hash,back.hash]).size===3,'One view repeated');
        const delta=(m,n,key,other,p)=>{
          const displacement=pose=>{
            const x=pose.project(key,p),y=pose.project(other,p);
            return x.map((v,i)=>v-y[i]);
          };
          const u=displacement(m),v=displacement(n);
          return Math.hypot(u[0]-v[0],u[1]-v[1]);
        };
        const b=draw({t:2.1});
        check(delta(a,b,'head','body',[0,70,120])>1,'Head locked to chest');
        check(delta(a,b,'fan1.2','waist',[339,1000,30])>1,'Plumage locked');
        // Sample a complete idle stroke. The face stays in the battle lane
        // and above the party, with space for the target and HP bars.
        const eyes=Array.from({length:11},(_,i)=>draw({t:i*.5}).project('head',[0,80,91]));
        const span=i=>Math.max(...eyes.map(p=>p[i]))-Math.min(...eyes.map(p=>p[i]));
        check(span(1)>32&&span(0)<9,'Idle must rise and fall without swiveling');
        check(eyes.every(([,y])=>y>h*.14&&y<h*.30),'Eyes obscured by HUD');
        check(draw({still:true,t:1}).hash===draw({still:true,t:3.7}).hash,'Reduced motion drift');
        const close=draw({t:7.6,close:1,entranceAge:7.6,cast:1});
        const [x,y,k]=close.project('head',[0,80,91]);
        check(k>4*a.project('head',[0,80,91])[2]&&Math.abs(x-w/2)<w*.1&&
              y>h*.29&&y<h*.61,'Entrance missed its close-up');
        const portrait={close:1.2,focusY:103};
        const neutral=draw(portrait),fallback=draw(portrait,null);
        check(fallback.hash!==neutral.hash&&draw(portrait).hash===neutral.hash,
              'Face atlas failed to replace the fallback painting');
        const looks=['glare','smirk','sideEye','command','sneer','appraise','disdain','bemused','caught'];
        const posed=looks.map(expression=>{
          check(draw({...portrait,expression,expressionAmount:0}).hash===neutral.hash,
                'Expression appeared before cue '+expression);
          return draw({...portrait,expression,expressionAmount:1}).hash;
        });
        check(new Set([...posed,neutral.hash]).size===looks.length+1,'Repeated close-up expressions');
        // The first eye movement precedes the head. Hold lighting and
        // perspective fixed so a new camera angle alone cannot pass.
        const lookAt=(expression,expressionAmount)=>draw({...portrait,expression,expressionAmount});
        const lead=lookAt('sideEye',.16),turn=lookAt('sideEye',.72);
        check(lead.hash!==neutral.hash&&delta(lead,neutral,'head','body',[0,103,91])<.01,
              'Gaze did not move before the head');
        check(delta(lead,turn,'head','body',[0,103,91])>6,'Head failed to follow gaze');
        const start=lookAt("bemused",.72),end=lookAt("bemused",.99);
        check(start.hash!==end.hash&&delta(start,end,"head","body",[0,101,91])<.01,
              "Smile failed to change independently of the skull");
        const caught={...portrait,expression:"caught",expressionAmount:.94};
        check(draw(caught).hash!==draw({...caught,constrict:1}).hash,"Lost the flush");
        const down=draw({...portrait,entranceAge:6.8}),up=draw({...portrait,entranceAge:7.86});
        check(down.project('head',[0,103,91])[1]>up.project('head',[0,103,91])[1]+12,
              'Entrance lost the chin lift');
        check(down.hash===draw({...portrait,entranceAge:6.8}).hash,'Entrance changed on rewind');
        check(draw({...portrait,still:true,entranceAge:7.6,expression:'smirk',expressionAmount:1}).hash===
              draw({...portrait,still:true}).hash,'Reduced motion played a reaction');
        const received=(target,hit=12)=>draw({...portrait,shot:{enemy:false,p:.59,target,hit}});
        check(received('boss').hash!==received('bailiff').hash &&
              received('bailiff').hash===received('boss',0).hash,'Recoil on the wrong target');
        const gap=(m,key,p,other,q)=>{
          const a=m.project(key,p),b=m.project(other,q);
          return Math.hypot(a[0]-b[0],a[1]-b[1]);
        };
        for(const phone of [.05,.45,.8,1]){
          const m=draw({...portrait,phone,expression:'sideEye',expressionAmount:phone});
          check(gap(m,'arm-1',[-355,425,75],'fore-1',[-355,425,75])<.1,'Elbow disconnected');
          check(gap(m,'fore-1',[-461,285,241],'receiver',[-36,122,1])<.1,'Wrist disconnected');
          const ear=gap(m,'head',[-79,110,4],'receiver',[7,0,0]);
          check(phone===1?ear<20:ear>30,'Handset did not rise to the ear');
        }
        check(draw(portrait).hash===neutral.hash,'Phone or expression persisted after the cut');
        const punch=draw({shot:{enemy:true,p:.64,threat:{kind:'physical'}}});
        check(delta(a,punch,'finger-1.3','hand-1',[-484,136,265])>2,'Fist did not close');
        check(delta(a,punch,'finger-1.3.2','finger-1.3',[-484,116,267])>2,'Finger tip locked');
        const move=(kind,key,p=.64)=>draw({shot:{enemy:true,p,threat:{kind,key}}});
        const point=move('magic','fork');
        for(const m of [a,point,punch]){
          check(gap(m,'finger-1.1',[-442,164,273],'finger-1.1.1',[-442,164,273])<.1,
                'Index finger detached at first knuckle');
          check(gap(m,'finger-1.1.1',[-442,141,274],'finger-1.1.2',[-442,141,274])<.1,
                'Index finger detached at last knuckle');
        }
        const wing=move('physical','sweep'),wind=move('physical','sweep',.39);
        check(delta(wind,wing,'flight2','body',[-510,96,-145])>60,'Wing never struck');
        check(delta(punch,wing,'hand-1','body',[-441,167,312])>20,'Identical melee poses');
        check(delta(move('magic','fork'),move('magic','flare'),'hand1','body',[441,167,312])>20,
              'Lightning and flare raised the same hand');
        const spell=draw({cast:.8});
        check(delta(a,spell,'hand1','body',[485,201,250])>5,'Cast did not lift arm');
        const later=draw({late:true,hp:1,total:1012});
        check(later.hash!==a.hash && later.project('hour11',[0,0,0]).every(Number.isFinite),'Missing phase II');
        check(delta(draw({late:true,ascend:0}),later,'hour3','waist',[0,0,0])>50,'Clock failed to unfold');
        check(draw({late:true,still:true,ascend:0}).hash===draw({late:true,still:true}).hash,
              'Clock replayed during reduced motion');
        FarmSixRegent.park();
        check(draw({}).hash===a.hash,'Restoring the renderer changed the pose');
        return [a.joints,a.triangles];
    }""", src)
    page.close()
    page = browser.new_page()
    page.evaluate("""()=>{
        const get=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(kind,...a){
          return kind.includes('webgl') ? null : get.call(this,kind,...a);
        };
    }""")
    page.add_script_tag(content=(ASSETS / 'farm-six-regent.js').read_text())
    assert page.evaluate("FarmSixRegent.draw(null,352,216,{},null)===null")
    page.close()
    print('PASS 3D views, vertical hover, nine portrait cues, eye lead, chin lift, targeted recoil, handset, still, grasp, spell, phase II, resume and no WebGL:', *counts)


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),
            args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader']) as b:
        run(b)

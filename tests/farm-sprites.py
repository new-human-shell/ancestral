"""Regress map directions, personalized layers, gait frames and the feet anchor."""
import os
from playwright.sync_api import sync_playwright
import farm


def run():
    with sync_playwright() as play:
        browser = play.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
        page, _ = farm.connect(browser)
        page.add_init_script("""{
          let api;
          window.mapFrames = [];
          Object.defineProperty(window,'FarmSprites',{configurable:true,get(){return api},set(value){
            api={create(...args){
              const sheet=value.create(...args);
              return {frame(face,pose){window.mapFrames.push([face,pose]);return sheet.frame(face,pose);}};
            }};
          }});
        }""")
        page.clock.install()
        page.goto((farm.ASSETS/'index.html').as_uri())
        page.wait_for_selector('#farm-canvas')
        for key,face in [('ArrowDown','down'),('ArrowLeft','left'),('ArrowUp','up'),('ArrowRight','right')]:
            page.evaluate('window.mapFrames.length=0')
            page.keyboard.down(key)
            page.clock.run_for(480)
            page.keyboard.up(key)
            page.clock.run_for(250)
            frames = page.evaluate('window.mapFrames')
            assert sorted({pose for direction,pose in frames if direction == face}) == [0,1,2,3,4], (face,frames)

        # Test the actual returned art and its cached identity at native map resolution.
        page.evaluate("""() => {
          const check=(ok,message)=>{if(!ok)throw Error(message);};
          const pixels=image=>Array.from(new Uint32Array(image.getContext('2d').getImageData(0,0,24,32).data.buffer));
          const same=(a,b)=>a.every((v,i)=>v===b[i]);
          const adult={...AvatarMaker.preset(0,'Male',3),hat:2,glasses:2,facial:7};
          const samples=[adult,{...AvatarMaker.preset(2,'Female',3),hair:8,pants:3},
                         {...AvatarMaker.preset(4,'Female',4),hair:12,hat:8,glasses:3}];
          for(const [n,appearance] of samples.entries()){
            const sheet=FarmSprites.create(appearance);
            for(const face of ['down','up','right','left']){
              const images=Array.from({length:5},(_,pose)=>sheet.frame(face,pose));
              check(images[2]===sheet.frame(face,2),'frame should be cached');
              check(images.every(im=>im.width===24&&im.height===32),'map pixel grid');
              const frames=images.map(pixels);
              check(new Set(frames.map(f=>String(f.slice(24*26)))).size===5,'distinct feet '+[n,face]);
              check(frames.every(f=>f.slice(31*24).some(Boolean)),'a planted foot '+[n,face]);
              const eyesVisible=face!=='up';
              const other=FarmSprites.create({...appearance,eyes:'#15ff51',glasses:0,hat:0});
              const original=FarmSprites.create({...appearance,glasses:0,hat:0});
              const eyeChange=!same(pixels(other.frame(face,0)),pixels(original.frame(face,0)));
              check(eyeChange===eyesVisible,'eyes on appropriate side '+face);
            }
            for(let pose=0;pose<5;pose++){
              const left=pixels(sheet.frame('left',pose)),right=pixels(sheet.frame('right',pose));
              check(left.every((v,i)=>v===right[i-i%24+23-i%24]),'left/right profiles');
            }
            for (const key of ['skin','hairColor','hatColor','shirtColor','pantsColor','shoeColor']){
              const plain={...appearance,hat:1,hair:8,shoes:0}, before=FarmSprites.create(plain);
              const after=FarmSprites.create({...plain,[key]:'#17f464'});
              check(!same(pixels(before.frame('right',1)),pixels(after.frame('right',1))),'retained '+key);
            }
          }
          const standing=a=>pixels(FarmSprites.create(a).frame('right',0));
          const top=frame=>Math.floor(frame.findIndex(v=>v!==0)/24);
          check(top(standing({...adult,visualAge:3}))>top(standing(adult)),'child height');
          check(top(standing({...adult,visualAge:1}))>top(standing({...adult,visualAge:8})),'toddler height');

          // Locate the irises by changing only the eye color. Sampling a larger
          // portrait used to erase pixels from just one eye at some ages.
          const named=AvatarMaker.namedPresets.map(({id})=>AvatarMaker.namedPreset(id));
          const numbered=Array.from({length:16},(_,i)=>AvatarMaker.preset(i,i%2?'Male':'Female'));
          // Rotate custom combinations too, excluding opaque sunglasses.
          const {eyeShape,glasses,hat,hair}=AvatarMaker.styles;
          const clear=glasses.map((_,i)=>i).filter(i=>i!==6);
          const custom=hair.map((_,i)=>({...adult,hair:i,hat:i%hat.length,
                         eyeShape:i%eyeShape.length,glasses:clear[i%clear.length]}));
          // The bonnet, hood and monocle each used to cover one outer lash.
          const accessories=[{hat:16},{hat:10},{glasses:7}].map(parts=>({...AvatarMaker.namedPreset('ramya'),...parts}));
          const looks=[...named,...numbered,...accessories,...custom];
          for(const [n,look] of looks.entries()){
            for(const visualAge of [1,3,15,32,65]){
              const sheet=FarmSprites.create({...look,visualAge});
              const tint=FarmSprites.create({...look,visualAge,eyes:'#15ff51'});
              for(const face of ['down','right','up']){
                const label=[n,visualAge,face].join('/');
                const frame=pixels(sheet.frame(face,0)), other=pixels(tint.frame(face,0));
                const eyes=frame.flatMap((v,i)=>v===other[i]?[]:[i]);
                if(face==='up'){
                  check(!eyes.length,'eyes on rear '+label);
                  continue;
                }
                const left=eyes.filter(i=>i%24<12), right=eyes.filter(i=>i%24>=12);
                check(right.length>=2&&(face!=='down'||left.length>=2),'missing or collapsed eye '+label);
                if(face==='down'){
                  check(Math.min(...right.map(i=>i%24))-Math.max(...left.map(i=>i%24))>=3,'merged eyes '+label);
                  check(left.length===right.length&&left.every((i,j)=>Math.floor(i/24)===Math.floor(right[j]/24)),
                        'uneven eyes '+label);
                }else check(!left.length,'extra profile eye '+label);

                // The face moves as one unit while the arms and feet swing.
                const y=Math.floor(eyes[0]/24);
                const features=(f,row)=>f.slice((row-4)*24,(row+4)*24);
                const idle=features(frame,y);
                for(let pose=1;pose<=4;pose++){
                  const moved=pixels(sheet.frame(face,pose));
                  const bob=pose===2||pose===4?-1:0;
                  check(same(idle,features(moved,y+bob)),'unstable face '+[label,pose]);
                }
              }
            }
          }
          for(const face of ['down','right']){
            const heads=named.map(a=>pixels(FarmSprites.create({...a,visualAge:32}).frame(face,0)).slice(0,15*24));
            check(new Set(heads.map(String)).size===heads.length,'indistinguishable named heads '+face);
          }
        }""")
        browser.close()
    print('PASS front/profile/back, stable faces at five ages, live footfalls, personalized wardrobe and cached frames')


if __name__ == '__main__':
    run()

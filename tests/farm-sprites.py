"""Regress the farm's 16×32 art, personalized faces, gait frames and foot anchor."""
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
              return {...sheet,frame(face,pose){
                window.mapFrames.push([face,pose]);
                window.lastSprite=sheet.frame(face,pose);
                return window.lastSprite;
              }};
            }};
          }});
        }""")
        # Only the requested steps should advance the player. Otherwise real
        # time between keydown, sampling and keyup changes the route under load.
        page.clock.install(time=1700000000)
        page.clock.pause_at(1700000001)
        page.goto((farm.ASSETS/'index.html').as_uri())
        page.clock.run_for(100)
        page.wait_for_selector('#farm-canvas')
        for key,face in [('ArrowDown','down'),('ArrowLeft','left'),('ArrowUp','up'),('ArrowRight','right')]:
            page.evaluate('window.mapFrames.length=0')
            page.keyboard.down(key)
            page.clock.run_for(480)
            # Outdoors the player is the only human sprite. Its opaque pixels
            # should reach the actual moving scene without any extra resizing.
            assert page.evaluate("""() => {
              const {player,camera}=FarmGame.inspect();
              const x=Math.round(player.x)-camera.x-12, y=Math.round(player.y)-camera.y-31;
              const read=(c,x,y)=>new Uint32Array(c.getContext('2d').getImageData(x,y,24,32).data.buffer);
              const map=read(document.querySelector('#farm-canvas'),x,y), src=read(lastSprite,0,0);
              return player.walking && src.every((p,i)=>(p>>>24)!==255 || p===map[i]);
            }"""), face
            page.keyboard.up(key)
            page.clock.run_for(250)
            frames = page.evaluate('window.mapFrames')
            assert sorted({pose for direction,pose in frames if direction == face}) == [0,1,2,3,4], (face,frames)

        page.clock.resume()
        # Check the on-screen scale on a phone and a wide festival-sized view.
        for width, height, zoom in [(1536,864,3), (390,844,2)]:
            page.set_viewport_size({'width':width,'height':height})
            page.clock.run_for(100)
            page.wait_for_function("""scale=>{
              const c=document.querySelector('#farm-canvas'),rect=c.getBoundingClientRect();
              return rect.width/c.width===scale && rect.height/c.height===scale;
            }""",arg=zoom,timeout=3000)

        # Test the actual returned art and its cached identity at native map resolution.
        page.evaluate("""() => {
          const check=(ok,message)=>{if(!ok)throw Error(message);};
          const pixels=image=>Array.from(new Uint32Array(image.getContext('2d').getImageData(0,0,24,32).data.buffer));
          const same=(a,b)=>a.every((v,i)=>v===b[i]);
          // The 16-pixel figure is centered on a wider canvas. Hair, hat
          // brims and moving limbs can extend by two pixels to either side.
          const centered=(f,extra=2)=>f.every((v,i)=>!v||(i%24>=4-extra&&i%24<20+extra));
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
              check(frames.every(f=>centered(f)&&f.slice(31*24).some(Boolean)),'silhouette and planted foot '+[n,face]);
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
          // Distinct adult silhouettes share a ground line, even on the river walk.
          const [debbie,bagel,breezy,avery]=['debbie','sakura','breezy','avery'].map(k=>FarmRow.person(k,3).appearance);
          const [short,compact,middle,tall]=[debbie,bagel,breezy,avery].map(standing);
          check(top(short)>top(middle)&&top(compact)>top(middle)&&top(middle)>top(tall),'Station Row statures');
          check(!same(short,standing({...debbie,glasses:0})),'Debbie’s glasses');
          const pockets=standing({...bagel,pockets:true});
          check(!same(compact,pockets)&&same(compact.slice(26*24),pockets.slice(26*24)),'pocketed coat keeps gait');
          check([short,compact,middle,tall,pockets].every(f=>f.slice(31*24).some(Boolean)),'Station Row feet');
          // Check proportions on a short haircut, away from hat brims and hair ties.
          const plain={...adult,hair:1,hat:0,glasses:0,facial:0};
          const front=age=>pixels(FarmSprites.create({...plain,visualAge:age}).frame('down',0));
          const ages=[1,3,8,15,32,65], grown=front(32);
          const heights=ages.map(age=>32-top(front(age)));
          check(heights[4]>=28&&heights[4]<=31&&heights[1]>=18&&heights[1]<=21,'adult and child heights '+heights);
          check(heights.slice(1,5).every((height,i)=>height>heights[i]),'growth through adulthood '+heights);
          check(centered(grown,0)&&centered(standing(plain),0),'16-pixel standing figure');
          const widths=Array.from({length:12},(_,j)=>{
            const i=24*(top(grown)+j), row=grown.slice(i,i+24);
            return row.findLastIndex(Boolean)-row.findIndex(Boolean)+1;
          });
          check(Math.max(...widths)>=10&&Math.max(...widths)<=14,'head width '+widths);

          // Compare one feature at a time against Campbell's previous look.
          const campbell=AvatarMaker.namedPreset('campbell');
          const current=FarmSprites.create(campbell);
          const square=FarmSprites.create({...campbell,faceShape:3});
          const rounded=FarmSprites.create({...campbell,noseShape:4});
          const sweater=FarmSprites.create({...campbell,shirt:3});
          const area=frame=>frame.filter(Boolean).length;
          for(const face of ['down','right','left','up']){
            const now=pixels(current.frame(face,0));
            check(area(now)<area(pixels(sweater.frame(face,0))),'fitted sweater '+face);
            if(face!=='up')check(area(now)<area(pixels(square.frame(face,0))),'slender jaw '+face);
            check(same(now,pixels(rounded.frame(face,0)))===(face==='up'),'defined nose '+face);
          }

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
          // Two iris pixels beside two bright eye whites, without locking the palette.
          const bright=p=>(p>>>24)===255&&(p&255)+(p>>8&255)+(p>>16&255)>600;
          const iris=(frame,points,side)=>points.length===2&&points[1]===points[0]+24&&
            points.every(i=>bright(frame[i+side]));
          const features=(f,row)=>f.slice((row-3)*24,(row+4)*24);
          for(const [n,look] of looks.entries()){
            for(const visualAge of ages){
              const sheet=FarmSprites.create({...look,visualAge});
              const tint=FarmSprites.create({...look,visualAge,eyes:'#15ff51'});
              for(const face of ['down','right','up']){
                const label=[n,visualAge,face].join('/');
                const frame=pixels(sheet.frame(face,0)), other=pixels(tint.frame(face,0));
                const extra=face==='down'&&!look.hat&&[0,1,2,3,7,15,16,21,23].includes(look.hair)?0:2;
                check(centered(frame,extra)&&frame.slice(31*24).some(Boolean),'silhouette or foot anchor '+label);
                const eyes=frame.flatMap((v,i)=>v===other[i]?[]:[i]);
                if(face==='up'){
                  check(!eyes.length,'eyes on rear '+label);
                  continue;
                }
                const left=eyes.filter(i=>i%24<12), right=eyes.filter(i=>i%24>=12);
                check(iris(frame,right,face==='down'?1:-1)&&(face!=='down'||iris(frame,left,-1)),
                      'missing or collapsed eye '+label);
                if(face==='down'){
                  check(right[0]%24-left[0]%24>=3,'merged eyes '+label);
                  check(Math.floor(left[0]/24)===Math.floor(right[0]/24),'uneven eyes '+label);
                }else check(!left.length,'extra profile eye '+label);

                // The face moves as one unit while the arms and feet swing.
                const y=Math.floor(eyes[0]/24);
                const idle=features(frame,y);
                for(let pose=1;pose<=4;pose++){
                  const moved=pixels(sheet.frame(face,pose));
                  const bob=pose===2||pose===4?-1:0;
                  check(centered(moved),'walking outside sprite '+[label,pose]);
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
    print('PASS 16×32 farm art, stable faces at six ages, live footfalls, personalized wardrobe and cached frames')


if __name__ == '__main__':
    run()

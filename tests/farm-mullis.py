"""Jason at Tilt, Cape Fear, on the phone and in the guest chapter."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

household = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))['household']


def run(browser):
    page, errors = household(browser, 11, 0)
    page.context.set_offline(True)
    shots = os.getenv('MULLIS_SHOTS')
    if shots:
        page.set_viewport_size({'width': 960, 'height': 530})
    page.evaluate("""async preview=>{
        const check=(ok,message)=>{if(!ok)throw Error(message)};
        const clock=(y,d,m)=>FarmDay.time(new Date(y,9,d,Math.floor(m/60),m%60));
        const campus=clock(2000,4,635);
        const shift=Array.from({length:12},(_,i)=>clock(2003,i+4,1040)).find(t=>FarmTilt.state(t).staff);
        const student=FarmElsewhere.locals('cfcc',campus).find(p=>p.historyId==='mullis');
        const worker=FarmElsewhere.locals('food-games',shift).find(p=>p.shiftRole==='mullis');
        const cast=FarmSixRoomCast.create(),guest=cast.look('mullis');
        const current=FarmSixGuests.look('mullis',true);
        check(student.age===19 && worker.age===22 && guest.visualAge===19,'Ages');
        for(const style of [student.appearance,worker.appearance,guest,current.appearance]){
          const a=AvatarMaker.normalize(style);
          check(a.hair===28 && a.facial===15 && a.hairColor==='#392929','Mismatched face');
        }
        check(AvatarMaker.namedPreset('jason','Male').hair!==28,'Wrong Jason');
        const sheet=FarmSprites.create(student.appearance),manager=FarmSprites.create(worker.appearance);
        const canvas=document.createElement('canvas');
        canvas.width=192;canvas.height=105;
        const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
        g.fillStyle='#9cc0c9';g.fillRect(0,0,192,105);
        const front=AvatarMaker.worldSprite(student.appearance);
        g.drawImage(front,50,0);
        g.drawImage(AvatarMaker.worldSprite(student.appearance,0,null,'up'),94,0);
        cast.portrait(g,'mullis',142,0);
        const holder=document.createElement('div');
        holder.innerHTML=FarmFaces.portraits()('mullis');
        const phone=holder.querySelector('img');
        check(phone.src===AvatarMaker.image(current.appearance,'portrait',0,current.age),'Faces portrait');
        await phone.decode();g.drawImage(phone,4,4);
        const red=(c,x,y)=>c.getContext('2d').getImageData(x,y,1,1).data[0];
        check(red(front,23,12)>180 && red(front,13,16)<130 &&
              red(front,34,16)<130 && red(front,24,33)<130,'Portrait hair or beard');
        for(const [i,face] of ['down','left','right','up'].entries()){
          const src=sheet.frame(face,0);
          const bald=FarmSprites.create({...student.appearance,hair:0}).frame(face,0);
          check(src.toDataURL()!==bald.toDataURL(),'Missing hair '+face);
          check(red(src,12,4)>180,'Covered crown '+face);
          g.drawImage(src,3+24*i,70);
          const x=106+24*i,y=101;
          g.drawImage(manager.frame(face,0),x-10,y-34,21,35);
          FarmTiltStaff.detail(FarmArt.brush(g),{person:worker,face},x,y,0,g);
        }
        FarmTiltStaff.meet(worker,shift,FarmTilt.state(shift));
        const talk=modal.querySelector('.life-portrait');
        check(red(talk,16,4)>180 && red(talk,10,7)<130,'Tilt talk portrait');
        closeModal();
        if(preview){
          canvas.style='z-index:1000000;position:fixed;top:0;left:0;width:960px;height:525px;image-rendering:pixelated';
          document.body.append(canvas);
        }
    }""", bool(shots))
    assert not errors, errors
    if shots:
        page.screenshot(path=str(Path(shots) / 'mullis.png'))
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)

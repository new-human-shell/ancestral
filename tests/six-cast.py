"""Every traveller must have their regular appearance after going through time."""
import runpy
from pathlib import Path

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = day['household'](browser, 14, 15, vacation=True)
    page.context.set_offline(True)
    page.evaluate("""() => {
      FarmLife.set('sixMusic','silent');
      FarmSixQuest.open();
      const cast=FarmSixRoomCast.create();
      const render=(painter,method,id,look,face)=>{
        const c=Object.assign(document.createElement('canvas'),{width:64,height:64});
        const x=method==='draw'?32:8,y=method==='draw'?50:8;
        painter[method](c.getContext('2d'),id,x,y,.3,{look,face});
        return c.toDataURL();
      };
      for(const id of ['jason','jarrod','ramya','mei','luna']){
        for(const method of ['draw','portrait']){
          for(const face of ['down','up','left','right']){
            const reference=render(cast,method,id,'plain',face);
            const actual=render(FarmSixArt,method,id,undefined,face);
            if(actual!==reference)throw Error(id+' changed on entering a battle: '+method+' '+face);
          }
        }
      }
      for(const look of ['teen','high']){
        for(const id of ['jason','jarrod']){
          if(render(cast,'draw',id,look,'down')!==render(FarmSixArt,'draw',id,look,'down'))
            throw Error('School-age appearance changed in the field');
        }
      }
      if(render(cast,'draw','jason','teen','down')===render(cast,'draw','jason','plain','down'))
        throw Error('Adult Jason in place of his younger self');
      // Read the actual farm frame and compare its opaque pixels at the heel
      // anchor. Comparing two quest canvases alone could miss a shared resize.
      const create=FarmSprites.create, pupils={}, group=FarmSixRoomCast.create();
      try{
        for(const id of ['brian','sarah','stokes','molly','dante']){
          FarmSprites.create=(look,avatar,age,...args)=>{
            const body=create(look,avatar,age,...args);
            pupils[id]={body,look,age};
            return body;
          };
          const card=render(group,'portrait',id,'plain','down');
          if(card!==render(FarmSixArt,'portrait',id,'teen','down'))
            throw Error(id+' has different portraits');
          const {body,age}=pupils[id];
          if(age!==13)throw Error(id+' is in the wrong school year');
          for(const face of ['down','up','left','right']){
            const ctx=document.createElement('canvas').getContext('2d');
            FarmSixArt.draw(ctx,id,12,31,0,{look:'teen',face});
            const pixels=c=>new Uint32Array(c.getImageData(0,0,24,32).data.buffer);
            const field=pixels(ctx),native=pixels(body.frame(face).getContext('2d'));
            if(id==='stokes'){
              const span=p=>new Set([...p].slice(15*24,26*24).map((v,i)=>v>>>24?i%24:-1)).size;
              if(span(field)<=span(native)||body.headOffset>=pupils.brian.body.headOffset)
                throw Error('Stokes needs a broader shirt and taller build');
            }else if(!native.every((v,i)=>(v>>>24)!==255||field[i]===v))
              throw Error(id+' changed scale or appearance in the field');
          }
        }
      }finally{FarmSprites.create=create;}
      if(!pupils.stokes.look.pear||pupils.molly.look.detail!==1||
        pupils.molly.body.headOffset>=pupils.brian.body.headOffset)
        throw Error('Lost the classmates’ distinct builds or freckles');
      if(render(group,'portrait','brian','high','down')===render(group,'portrait','brian','teen','down'))
        throw Error('No change in Brian between schools');
      // Sarah faces left on the school grounds. Check her smile on both
      // profiles and every walking frame as well as her dialogue portrait.
      for(const look of ['teen','high']){
        const ctx=document.createElement('canvas').getContext('2d');
        function teeth(x,y,width){
          const row=ctx.getImageData(x,y,width,1).data;
          for(let i=0;i<row.length;i+=4)
            if(row[i]<248||row[i+1]<238||row[i+2]<210||row[i+3]!==255)
              throw Error('Sarah lost her smile at '+look+' '+x+' '+y);
        }
        group.portrait(ctx,'sarah',0,0,0,{look});
        teeth(21,38,7);
        for(const [face,x] of [['down',11],['left',7],['right',15]]){
          for(let step=0;step<4;step++){
            ctx.clearRect(0,0,48,48);
            group.draw(ctx,'sarah',12,31,step/10,{look,face,pose:'walk'});
            teeth(x,12+pupils.sarah.body.headOffset-step%2,2);
          }
        }
      }
      const cards={},portrait=AvatarMaker.worldSprite;
      try{
        for(const id of ['overton','deputy']){
          AvatarMaker.worldSprite=(look,avatar,age)=>{
            cards[id]={look,age};
            return portrait(look,avatar,age);
          };
          render(group,'portrait',id,'plain','down');
          const {look,age}=cards[id];
          if(age<18||AvatarMaker.visualAge(look,age)<18)throw Error('Officer portrait must be adult');
          if(render(group,'draw',id,'plain','down')!==render(FarmSixArt,'draw',id,'teen','down'))
            throw Error(id+' changed appearance on school grounds');
        }
      }finally{AvatarMaker.worldSprite=portrait;}
      if(cards.overton.look.hair!==0||cards.deputy.look.sex!=='Female')
        throw Error('Wrong officers at school');
      const top=id=>{
        const ctx=document.createElement('canvas').getContext('2d');
        group.draw(ctx,id,12,31);
        return Math.floor(new Uint32Array(ctx.getImageData(0,0,24,32).data.buffer).findIndex(Boolean)/24);
      };
      if(top('deputy')!==top('luna')||top('overton')>=top('deputy'))throw Error('Officer height');
      const current=FarmSixPlaces.get(1);
      if(!current.points.length||!current.walk(...current.spawn))throw Error('Invalid entrance');
    }""")
    assert not errors,errors
    page.close()

"""The portrait remains a cloud after the human form has been revealed."""
from pathlib import Path
import runpy

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page,errors=day['household'](browser,14,15,vacation=True)
    page.context.set_offline(True)
    page.evaluate("""()=>{
      const check=(ok,label)=>{if(!ok)throw Error(label);};
      const cast=FarmSixRoomCast.create();
      function render(id,options,portrait=false,painter=FarmSixArt,t=1){
        const c=Object.assign(document.createElement('canvas'),{width:216,height:128});
        const d=c.getContext('2d');
        if(portrait)painter.portrait(d,id,32,28,t,options);
        else painter.draw(d,id,108,102,t,options);
        const px=d.getImageData(0,0,c.width,c.height).data;
        let minX=c.width,minY=c.height,maxX=0,maxY=0,gold=0,teeth=0;
        for(let i=3;i<px.length;i+=4){
          if(!px[i])continue;
          const x=(i>>2)%c.width,y=Math.floor((i>>2)/c.width);
          minX=Math.min(x,minX);minY=Math.min(y,minY);
          maxX=Math.max(x,maxX);maxY=Math.max(y,maxY);
          const col=(px[i-3]<<16)+(px[i-2]<<8)+px[i-1];
          if(col===0xffdb61)gold++;
          if(col===0xffe493)teeth++;
        }
        check(maxX>minX&&maxY>minY&&minX>0&&minY>0&&maxY<127&&maxX<215,id+' clipped '+[minX,minY,maxX,maxY,JSON.stringify(options)]);
        if(portrait)check(minX>=32&&maxX<80&&minY>=28&&maxY<76,'portrait extent');
        return {url:c.toDataURL(),gold,teeth,width:maxX-minX};
      }
      const familiar=render('yhwh',{look:'cloud'}),storm=render('cloud',{reveal:0});
      check(!familiar.gold&&!storm.teeth,'face before reveal');
      check(familiar.width>40&&familiar.width<storm.width,'larger companion, smaller than storm');
      for(const face of ['left','right','down']){
        const back=render('yhwh',{face,look:'plain'}),cloak=render('cloud',{face,reveal:1});
        check(!back.teeth&&!cloak.teeth,'face held while idle');
        check(cloak.url!==render('cloud',{face,reveal:1},false,FarmSixArt,1.7).url,'wind');
        const ally=render('yhwh',{face,look:'plain',glimpse:true});
        const boss=render('cloud',{face,reveal:1,glimpse:true});
        const split=render('cloud',{face,reveal:.5});
        check(ally.gold>=12&&ally.teeth>=6,'small eyes and teeth '+face);
        check(boss.gold>=32&&boss.teeth>=14,'battle eyes and teeth '+face);
        check(split.url!==storm.url&&split.url!==boss.url,'transition '+face);
      }
      for(const pose of ['idle','cast','talk','attack','win'])for(const t of [0,1.1,1.6]){
        const opt={look:'plain',pose};
        const cloud=render('cloud',opt,true,FarmSixArt,t);
        for(const painter of [FarmSixArt,cast]){
          const yhwh=render('yhwh',opt,true,painter,t);
          check(yhwh.url===cloud.url&&!yhwh.teeth,'wrong portrait '+pose);
        }
        check(render('gpt',opt,true,FarmSixArt,t).url!==cloud.url,'GPT changed');
        render('cloud',{face:'left',reveal:1,pose},false,FarmSixArt,t);
      }
    }""")
    assert not errors,errors
    page.close()

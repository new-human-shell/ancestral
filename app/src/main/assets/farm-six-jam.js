/* On the white sofa. Jason plays an E minor pentatonic riff. Jarrod
   answers on tuned toms, keeping the player's timing between notes. */
'use strict';
window.FarmSixJam=(()=>{
  const keys=['E','G','A','B','D'],notes=[52,55,57,59,62];
  const ink='#201b32',gold='#ffcf72',paper='#fff1d0',mint='#75edd8',red='#bd3c42';
  function start({controls,button,score,fx,done,stage=false}){
    score.cue('silence');
    const cast=FarmSixRoomCast.create();
    let riff=null,free=false,closed=false,phrase=[],reply=-1,due=0,now=0,hit=-1,cursor=0;
    const hint=document.createElement('p');
    hint.setAttribute('role','status');controls.append(hint);
    function row(){
      const el=document.createElement('div');el.className='six-row';controls.append(el);return el;
    }
    const pads=row(),buttons=keys.map((key,i)=>{
      const b=button(pads,key,()=>pick(i));b.dataset.jamNote=key;return b;
    });
    const actions=row();
    const toggle=button(actions,'Free play',()=>{
      free=!free;phrase=[];reply=hit=-1;
      FarmSixSynth.stopJam();update();
    });
    toggle.dataset.jamMode='';
    const finish=button(actions,'Finish',()=>{if(!closed){stop();done(riff);}});
    finish.dataset.jamDone='';
    const menu=[...buttons,toggle,finish];
    function update(){
      toggle.textContent=free?'Trade riffs':'Free play';
      hint.textContent=free?'Jason & Jarrod  ·  Free play':reply>=0?'Jarrod  ·  “Like this?”':
        !phrase.length?'Jarrod  ·  “Give me four notes.”':phrase.length===4?'Jarrod  ·  “Do another one.”':'Jason  ·  '+phrase.length+' of 4';
      buttons.forEach((b,i)=>b.classList.toggle('six-primary',i===(hit<0?0:phrase[hit].key)));
    }
    function sound(i,echo){
      hit=i;
      fx(echo?'jam-tom':'jam-guitar',notes[phrase[i].key]);
      fx('jam-kit',i);
      phrase[i].at=now;
      update();
    }
    function pick(i){
      if(closed)return;
      if(phrase.length===4){phrase=[];reply=-1;}
      const gap=phrase.length?Math.max(.16,Math.min(.66,now-phrase.at(-1).at)):0;
      phrase.push({key:i,gap});
      sound(phrase.length-1,false);
      if(phrase.length===4)riff=phrase.map(note=>notes[note.key]);
      if(!free&&phrase.length===4){reply=0;due=now+.45;update();}
    }
    function input(key){
      if(closed)return false;
      if(key==='back')finish.click();
      else if(key==='ok')menu[cursor].click();
      else{
        if(key==='down')cursor=cursor<3?5:6;
        if(key==='up')cursor=cursor===6?4:0;
        if(key==='left'||key==='right')cursor=(cursor+menu.length+(key==='right'?1:-1))%menu.length;
        menu[cursor].focus();
      }
      return true;
    }
    function stop(){
      closed=true;reply=-1;FarmSixSynth.stopJam();
    }
    function draw(d,t,play=true){
      if(closed)return;
      now=t;
      if(play&&!document.hidden&&reply>=0&&t>=due){
        if(reply===4){reply=-1;update();}
        else{
          sound(reply,true);reply++;
          due=t+(phrase[reply]?.gap??.52);
        }
      }
      const beat=hit<0?0:Math.max(0,1-(t-phrase[hit].at)*5);
      const strum=reply>0?0:Math.round(beat*5),tap=Math.round(beat*9);
      const {r,e,box,line,text}=FarmPlacesArt.kit(d.canvas);
      FarmSixPlaces.arena(d,stage?2:5,t);
      if(!stage){
        // The same ivory upholstery and red throw pillow as the reunion map.
        e(176,147,111,10,'#22153170');
        box(75,88,202,56,'#b97362',ink,gold);
        for(const x of [78,144,210]){
          box(x,91,65,31,'#f5ccab','#ad6961',paper);
          box(x,121,65,16,paper,'#b47765','#fffbea');
          r(x+2,134,61,2,'#e5b493');
        }
        for(const x of [66,266]){
          box(x,109,20,34,'#db9e82',ink,paper);box(x+1,110,18,10,paper,'#b47765','#fffbea');
          r(x+5,143,10,4,ink);
        }
        box(88,101,21,21,red,'#793542','#f37d61');r(90,110,17,2,gold);
      }
      // The lead runs back under the guitar to a little practice amp.
      for(const [x,y,u,v] of [[51,126,58,154],[58,154,75,162],[75,162,92,157],[92,157,103,128]])
        line(x,y,u,v,ink,2);
      box(34,116,32,33,ink,'#191028','#ab7661');
      box(43,113,14,4,'#8d574c',ink);
      r(37,120,26,5,'#d79755');
      for(const x of [39,43,47,51])r(x,121,2,2,ink);
      r(59,121,2,2,mint);
      box(37,127,26,19,'#584053',ink);
      for(let y=129;y<145;y+=2)for(let x=39+y%4;x<62;x+=4)r(x,y,2,1,'#a17b74');

      // Same 2× camera and field frames as the rest of the party.
      for(const [id,x,bob] of [['jason',128,strum],['jarrod',212,tap]]){
        d.save();d.translate(x,144+Math.round(bob/4));d.scale(2,2);
        cast.draw(d,id,0,0,t,{face:'down',look:stage?'teen':'plain'});d.restore();
      }
      // A sunburst guitar. The fretting hand slides up the neck.
      for(const [size,color] of [[0,ink],[2,red],[4,'#eb7844']]){
        e(114,127,14-size,12-size,color);e(128,123,10-size,9-size,color);
      }
      e(125,124,6,5,ink);e(125,124,4,3,'#502537');
      line(129,121,174,108,ink,6);line(129,123,174,110,'#77423e',3);
      box(173,106,11,8,'#ae6239',ink,gold);
      for(const x of [139,145,151,156,161,165,169])line(x,125-(x-129)*.29,x-1,122-(x-129)*.29,gold);
      line(114,127,177,110,paper);line(114,129,177,112,gold);
      const fret=hit<0?144:150-phrase[hit].key*3;
      const grip=121-Math.round((fret-129)*.29);
      line(138,122,fret,grip+2,ink,5);line(139,123,fret+1,grip+3,'#edac73',3);
      box(fret,grip,7,7,'#edac73',ink,paper);
      box(114,119+strum,7,7,'#edac73',ink,paper);
      // A tabletop kit with a small hi-hat.
      for(const x of [198,226]){
        e(x,145,13,4,ink);box(x-12,129,25,17,'#28768a',ink,mint);
        for(const j of [-9,-4,7])r(x+j,133,2,11,'#a5ced3');
        e(x,129,13,5,ink);e(x,129,11,3,paper);
        const high=(hit%2===0)===(x===198);
        const tip=x+(x===198?-5:5),y=high?118+tap:108;
        line(x,121,tip,y,ink,3);line(x+1,122,tip+1,y+1,gold);
        box(x-3,118,7,6,'#edac73',ink,paper);
      }
      r(248,113,2,32,ink);line(248,140,242,147,ink,2);line(248,140,254,147,ink,2);
      e(249,114,12,3,ink);e(249,113,11,2,gold);r(248,110,3,3,paper);
      box(28,173,296,36,ink,'#a16a51',gold);
      text(77,186,free?'DUET':reply>0?'JARROD':'JASON',reply>0?mint:gold,2);
      for(let i=0;i<4;i++){
        const x=126+i*47,lit=i===hit,c=reply>0?mint:gold;
        box(x,179,39,24,lit?c:'#30314d',lit?paper:'#626485');
        text(x+19,186,phrase[i]?keys[phrase[i].key]:'-',lit?ink:paper,2);
      }
    }
    update();
    return {draw,input,stop};
  }
  return {start};
})();

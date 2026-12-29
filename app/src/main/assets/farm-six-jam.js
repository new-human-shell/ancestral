/* On the white sofa. Jason plays an E minor pentatonic riff. Jarrod
   answers on tuned toms, keeping the player's timing between notes. */
'use strict';
window.FarmSixJam=(()=>{
  const keys=['E','G','A','B','D'],notes=[52,55,57,59,62];
  const ink='#201b32',gold='#ffcf72',paper='#fff1d0',mint='#75edd8',red='#bd3c42';
  function start({controls,button,score,fx,done}){
    score.cue('silence');
    const cast=FarmSixRoomCast.create();
    let free=false,closed=false,phrase=[],reply=-1,due=0,now=0,hit=-1,cursor=0;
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
    const finish=button(actions,'Finish',()=>{if(!closed){stop();done();}});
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
      const strum=reply>0?0:Math.round(beat*6),tap=Math.round(beat*11);
      const {r,e,box,line,text}=FarmPlacesArt.kit(d.canvas);
      FarmSixPlaces.arena(d,5,t);
      // The same ivory upholstery and red throw pillow as the reunion map.
      e(176,157,145,12,'#22153170');
      box(51,78,250,74,'#b97362',ink,gold);
      for(const x of [55,136,217]){
        box(x,81,80,44,'#f5ccab','#ad6961',paper);
        box(x,123,80,20,paper,'#b47765','#fffbea');
        r(x+2,140,76,2,'#e5b493');
      }
      for(const x of [39,287]){
        box(x,106,26,44,'#db9e82',ink,paper);box(x+1,107,24,12,paper,'#b47765','#fffbea');
        r(x+7,150,13,6,ink);
      }
      box(70,92,30,31,red,'#793542','#f37d61');r(73,105,25,3,gold);
      for(const [id,x,bob] of [['jason',118,strum],['jarrod',223,tap]]){
        d.save();d.translate(x,150+Math.round(bob/3));d.scale(3,3);
        cast.draw(d,id,0,0,t,{face:'down'});d.restore();
        for(const u of [x-16,x+3]){
          box(u,123,14,25,'#334768',ink,'#59758d');box(u-1,145,16,9,ink,ink,'#805042');
          r(u,152,14,2,paper);
        }
      }
      // A sunburst guitar. The fretting hand slides up the neck.
      for(const [size,color] of [[0,ink],[2,red],[5,'#eb7844']]){
        e(101,122,20-size,17-size,color);e(121,116,14-size,13-size,color);
      }
      e(115,118,8,7,ink);e(115,118,6,5,'#502537');
      line(120,113,182,95,ink,8);line(120,115,182,97,'#77423e',4);
      box(182,92,13,10,'#ae6239',ink,gold);
      for(const x of [135,144,152,159,165,170,175])line(x,118-(x-120)*.29,x-1,114-(x-120)*.29,gold);
      line(100,122,187,97,paper);line(100,124,187,99,gold);
      const fret=hit<0?166:176-phrase[hit].key*8;
      box(fret,115-(fret-120)*.29,9,9,'#edac73',ink,paper);
      box(101,111+strum,10,10,'#edac73',ink,paper);
      // A tabletop kit with a small hi-hat.
      for(const x of [203,244]){
        e(x,151,19,5,ink);box(x-18,127,37,23,'#28768a',ink,mint);
        for(const j of [-14,-6,11])r(x+j,133,2,15,'#a5ced3');
        e(x,128,19,6,ink);e(x,128,17,4,paper);
        const high=(hit%2===0)===(x===203);
        line(x,116,x+(high?3:-4),high?115+tap:104,ink,3);
        line(x,116,x+(high?3:-4),high?115+tap:104,gold);
        box(x-4,112,9,8,'#edac73',ink,paper);
      }
      r(273,104,2,48,ink);line(273,145,265,155,ink,2);line(273,145,281,155,ink,2);
      e(274,106,17,4,ink);e(274,105,16,3,gold);r(272,100,4,4,paper);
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

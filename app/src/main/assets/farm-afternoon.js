/* Four afternoons by the kitchen window. Use the same first day as the
   other household projects. No interaction is needed for any afternoon. */
'use strict';
(()=>{
  const {get,set,show,scene,text,say,fine,event,canvas,animate}=FarmPage;
  const colors=['#dc6740','#dfa333','#388f87','#7971b7','#b64f68','#538753'];
  const names=['tangerine','honey','sea glass','violet','raspberry','fern'];
  const minutes=[845,858,910,922];
  const stages=['The sill','One eye shut','The brass pin','A fish','At two, tomorrow'];
  const day=t=>Date.UTC(t.year,t.month,t.day)/86400000;
  function progress(t,first){
    return minutes.filter((time,i)=>(day(t)-first-i)*1440+t.minutes>=time).length;
  }
  function date(first,i){
    const d=new Date((first+i-1)*86400000);
    return d.toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})+' · '+
      (Math.floor(minutes[i-1]/60)-12)+':'+String(minutes[i-1]%60).padStart(2,'0')+' PM';
  }
  // One colored petal catches the sun over a different part of the table
  // with each turn. The one with the fish has a pinhole through its eye.
  function open(){
    if(!FarmLife.household)return scene('The kitchen window','The curtains are drawn.',[['Step away',closeModal]]);
    const now=FarmDay.time(),older=get('age',3)===28;
    const first=Math.floor(get('startTick',day(now)*3)/3);
    const current=older?4:progress(now,first);
    const s=get('afternoon',{}),tint=s.tint??2,tail=s.tail||'forked';
    const card=i=>[
      text('A paper bag of translucent candy wrappers. Two hands on the shopping list. “Keep the blue ones.” “I know.”'),
      text('Mei and Ramya were having tea. Jason was out. The first things they tried were a cereal box and a piece of string.')+
        say('mei','Why do you always close one eye when I tell you something?')+
        say('ramya','Sit in my chair for a second.')+
        say('mei','Oh. The sun. Here, we can move you.')+
        say('ramya','I like being able to look straight at you.'),
      text('Mei cut six petals. Ramya took a brass fastener out of a folder and made the whole flower turn.')+
        say('mei','You kept all the blue ones.')+
        say('ramya','I’ve been saving them for you since before we lived together.')+
        (s.tint!==undefined?text('There’s a piece of '+names[tint]+' in there that you handed them.'):''),
      text('Just after three Lulu stood on a chair between them. They were trying to get the colors to fall on the table.')+
        say('luna','Why doesn’t the fish have a tail?')+
        say('ramya','We didn’t know it was a fish.')+
        say('mei','Scoot over. You can use the little scissors.'),
      text('The cups are exactly where they were three days ago. There’s a little '+names[tint]+' fish swimming around the window now.')+
        say('mei','Same time tomorrow?')+
        say('ramya','You can stop asking me. I’ve left it open every day.')+
        say('mei','I know. I like asking you.')
    ][i];
    const old=()=>text('The wrappers have gone almost clear. I remember having to stand on a chair to turn this. I can still tell which one is mine.')+
      text('I thought they’d made it for me.');
    const leave=[older?'Put it back':'Leave them to it',closeModal,'leave'];
    function album(i=current){
      const memory=i!==current||older;
      const place=older&&i===4;
      const body=canvas(160,94,'A flower of translucent paper and two cups of tea in the kitchen window')+
        (i?fine(date(first,i)+(memory?' · An old afternoon':'')):'')+
        (place?old():card(i));
      const root=show(place?'A window full of sun':stages[i],body,[
        !memory&&i===1&&s.tint===undefined&&['Sort wrappers with them',sort,'sort'],
        !memory&&i===2&&['Hold the flower up',()=>turn(2,s.stop??0),'hold'],
        !memory&&i===3&&!s.tail&&['Help Lulu cut a tail',tails,'tail'],
        i===4&&['Sit in Ramya’s chair',()=>turn(4,s.stop??0),'sit'],
        i>1&&['The afternoon before',()=>album(i-1),'before'],
        i<current&&['The next afternoon',()=>album(i+1),'next'],
        !older&&i<4&&['Look at the clock','clock','clock'],
        leave
      ],'afternoon');
      paint(root,i,s.stop??0,tint,tail);
    }
    function sort(color=2){
      const root=show('The paper bag',canvas(160,94,'One petal, held up to the sun')+
        say('mei','We’ve got room for one more. Look through it before you pick.')+fine(names[color]),[
        ['Try another color',()=>sort((color+1)%colors.length),'color'],
        ['Pass this one to Mei',()=>{s.tint=color;set('afternoon',s);open();},'pass'],leave]);
      paint(root,1,0,color,tail);
    }
    function tails(fork=true){
      const shape=fork?'forked':'round';
      const root=show('The little scissors',canvas(160,94,'Lulu’s fish with a '+shape+' tail')+
        say('luna',fork?'This one can go fast.':'This one can turn around.'),[
        ['Try the other scrap',()=>tails(!fork),'scrap'],
        ['Hold it still for her',()=>{
          s.tail=shape;set('afternoon',s);scene('A fish','The hole for the eye goes through two layers. She pokes her finger through to see where it went.',[['Look again',open,'again'],leave]);
        },'cut'],leave]);
      paint(root,3,s.stop??0,tint,shape);
    }
    function turn(i,stop,from=stop){
      const cups=['the space between the cups','the end of the spoon','Mei’s saucer','the wood grain','Ramya’s handle','the rim of the sugar bowl'];
      const aligned=stop===4;
      const inspect=()=>{
        if(older){
          event('afternoon-seat','I sat in Ramya’s chair. I could see Mei’s face without squinting.');
          scene('The chair opposite','At this angle the fish covers the sun. I can see the other chair perfectly. All the little pieces of tape are on this side. They must have moved the thing a hundred times.'+
            (s.tail?' I remember someone holding that '+tail+' tail still while I cut it.':' The tail has a cut down the middle. I know exactly which pair of scissors did that.'),[
              ['Look for the first piece of tape',()=>album(1),'first'],['Leave a letter','capsule'],leave]);
        }else{
          s.stop=stop;set('afternoon',s);
          scene('The window',i===2?'Ramya marks the spot with a soft pencil. Mei reaches over and draws a tiny cup around the mark.':
            'The bright patch leaves Ramya’s face. She looks up. Mei has one eye closed, just to make her laugh.',[['Back to the table',open,'again'],leave]);
        }
      };
      const step=()=>turn(i,(stop+1)%6,stop);
      const root=show('From this chair',canvas(160,94,'A little spot of colored light falls on '+cups[stop])+
        text('The '+names[tint]+' light falls on '+cups[stop]+'.')+
        (i===2?say('ramya','I’ll put a mark where you’re holding it.'):
          fine(aligned?'The light through the eye is a tiny white speck.':'There’s a pale spot on the handle of the blue cup. Something used to shine there.')),[
          ['Turn it one petal',step,'turn'],
          (aligned||i===2)&&[i===2?'Hold it here':older?'Look across the table':'Leave it like this',inspect,'look'],
          ['Back to the table',open,'again']
        ],'afternoon');
      root.querySelector('canvas').onclick=step;
      paint(root,i,stop,tint,tail,from);
    }
    album();
  }
  function paint(root,stage,stop,tint,tail,from=stop){
    const old=FarmLife.get('age',3)===28;
    animate(root,({rect:r,ellipse:e,poly:f},n)=>{
      const ink='#4e3543',white='#ffe9ae',wood='#b66a47';
      const elapsed=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,n/7);
      const angle=(stop-(from===stop?0:(1-elapsed)**2))*Math.PI/3;
      const spots=[[79,87],[62,78],[44,83],[76,91],[120,76],[92,70]];
      r(0,0,160,94,ink);r(4,2,152,65,'#89b9c0');r(4,22,152,38,'#f2c39a');
      e(97,26,13,13,'#ffdb8b');e(97,26,10,10,'#fff8cf');
      for(let i=0;i<15;i++)e(9+i*10,51+5*Math.sin(i*.67),13,12,i%3?'#76946a':'#9da45e');
      for(const x of [4,47,116,151]){r(x,2,5,63,ink);r(x,2,2,63,wood);}
      r(4,24,152,4,ink);r(4,25,152,1,wood);
      for(const x of [5,142])for(let j=0;j<4;j++)r(x+j*4,0,4,58-(j*5)%8,j%2?'#bb6662':'#db826d');
      r(0,59,160,5,ink);r(0,60,160,2,wood);r(0,64,160,30,'#d6844f');
      for(let y=66;y<94;y+=6)r(0,y,160,1,'#bc684c');
      f([[34,64],[126,64],[147,94],[16,94]],'#ffcf67a6');
      e(71,80,9,2,wood);r(58,77,18,2,'#eee1b3');e(75,78,4,2,white);
      e(91,75,9,4,wood);e(91,72,9,5,'#c49570');e(91,70,8,3,white);e(91,66,2,3,'#e6c677');
      for(const [x,c] of [[45,'#bf5151'],[108,'#43808b']]){
        e(x,84,18,5,'#955045');e(x,82,17,5,white);e(x,82,13,3,'#d69e5b');
        e(x+10,76,5,5,c);e(x+10,76,3,3,white);
        r(x-9,70,18,12,c);r(x-7,73,3,8,'#ffffff60');e(x,70,9,3,white);e(x,70,7,2,'#743c36');
        if(!old)for(let j=0;j<10;j++)r(x+Math.sin(n*.14+j*.5)*2,66-j,2,1,'#fffac895');
      }
      if(stage===0){
        f([[64,60],[96,59],[90,83],[69,84]],'#a86338');
        for(let j=0;j<5;j++)r(64+j*6,54+j%2*3,7,9,colors[j]);
        r(66,62,29,13,'#e0a25e');return;
      }
      const cx=80,cy=31;
      r(cx,0,1,31,ink);r(cx-1,2,3,3,white);
      if(stage>1){
        e(cx,cy,26,26,'#ffebbc8a');
        for(let j=0;j<200;j++){
          const a=j*Math.PI/100;
          r(...pt(a,26),2,2,ink);r(...pt(a,25),1,1,'#f7c965');
        }
      }
      function pt(a,dist,offset=0){
        return [cx+Math.round(dist*Math.cos(a)-offset*Math.sin(a)),cy+Math.round(dist*Math.sin(a)+offset*Math.cos(a))];
      }
      for(let i=stage===1?0:5;i>=0;i--){
        const a=angle-i*Math.PI/3+1.8,shade=i?colors[(i+tint)%6]:colors[tint];
        f([pt(a,1),pt(a,13,-7),pt(a,19,-6),pt(a,25),pt(a,18,6),pt(a,13,7)],ink);
        f([pt(a,2),pt(a,13,-6),pt(a,19,-5),pt(a,24),pt(a,18,5),pt(a,13,6)],shade+(old?'90':'dc'));
        f([pt(a,3),pt(a,14,-5),pt(a,19,-4),pt(a,22)],'#fff4cb70');
        if(!i&&stage>=3){
          if(tail==='forked')f([pt(a,9),pt(a,4,-5),pt(a,5),pt(a,4,5)],'#854b44');
          else e(...pt(a,6),3,4,'#d98b57');
          e(...pt(a,18),2,2,ink);r(...pt(a,18),1,1,white);
        }
      }
      e(cx,cy,4,4,ink);e(cx,cy,3,3,'#e2a53d');e(cx-1,cy-1,1,1,'#fffac7');
      if(stage>=2){
        const [x,y]=spots[stop].map((v,j)=>v+(spots[from][j]-v)*(1-elapsed)**2);
        e(x,y,10,4,colors[tint]+'96');
        if(stage>=3)e(x,y,1,1,'#fffbed');
      }
    },85);
  }
  FarmLife.register({afternoon:open});
})();

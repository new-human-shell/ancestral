/* Passing weather runs on the play clock. The world chooses a safe place
   for each seed packet and owns collection. The sky never edits a save. */
'use strict';
window.FarmWeather=(()=>{
  const routes=new Set((
    'outside crossroads town-walk neighborhood neighbor-street neighbor-yard '+
    'food-row food-mall food-downtown food-riverwalk grandma briar-pasture briarwood oakhurst '+
    'carlsbad-street carlsbad-trails carlsbad-patio la-jolla-nobel la-jolla-bluff '+
    'iv-street cep-court santabarbara campus-courtyard cherokee-lane san-diego-city san-diego-zoo san-diego-friends safari-park boone edmonton exchange-street ualberta ualberta-legislature ualberta-churchill family-nc '+
    'newyork-street losangeles-street losangeles-monterey losangeles-elac seattle-street waterloo-street waterloo-campus '+
    'london-street london-river london-city paris-street paris-river beijing-square beijing-palace beijing-park '+
    'seoul-river hyderabad-street hyderabad-fish shanghai-bund shanghai-garden fujian-coast fujian-village '+
    'changchun-city changchun-park yunnan-city yunnan-hills yunnan-stone'
  ).split(' '));
  const onRoute=id=>routes.has(id)||FarmPassingData.outdoor(id);
  // The visiting cloud has its own route. Local weather can also reach
  // newer streets, but should stay outside the house and the UCSB office.
  const streets=new Set((
    'pyongyang-square pyongyang-mansu pyongyang-palace pyongyang-river pyongyang-yalu pyongyang-dmz '+
    'neighbor-jarrod-yard wrightsville cfcc briar-fields exchange-ferry '+
    'escondido cherokee-plaza iv-plaza iv-abrego iv-houses iv-beehive iv-coast iv-labyrinth garden campus-tide '+
    'saltlake-street pasadena-street rockyriver-street woodstock-street chapel-street chapel-campus greenville-street greenville-campus'
  ).split(' '));
  const outdoor=id=>id!=='grandma'&&id!=='santabarbara'&&(streets.has(id)||onRoute(id));
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  let activeArea='';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // A silver edge, violet half-tones and a core of blue-black smoke.
  // Work in a tiny local grid. Each roll swells out of the leading edge
  // and frays into thin streamers astern. One small loop shared by all skies.
  const tones=['#151525','#201e32','#302c44','#413b57','#57516e','#736e88','#9895a9','#bbb6be'];
  const rolls=[
    [10,25,10,1,3],[21,23,9,3,4],[28,28,14,3,1],[32,18,9,2,3],[40,24,13,7,3],
    [44,15,7,4,4],[51,18,11,8,4],[57,24,17,11,2],[64,13,13,11,5],[77,15,12,8,4],
    [88,20,10,7,4],[97,23,7,4,3],[85,25,14,7,2],[72,24,16,10,2],[65,31,13,5,1],
    [51,31,11,3,1],[39,32,7,1,2],[54,36,6,1,1],[78,34,7,1,2],[103,27,6,1,2]
  ];
  const frames=[];
  function smoke(index){
    if(frames[index])return frames[index];
    const c=document.createElement('canvas');c.width=112;c.height=40;
    const d=c.getContext('2d'),t=index*Math.PI/24;
    const depth=new Float32Array(c.width*c.height);
    for(const [i,[x,y,rx,ry,lit]] of rolls.entries()){
      const phase=t+i*2.4;
      const cx=x+Math.cos(phase)*(x<44?5:1.8),cy=y+Math.sin(phase)*1.3;
      const w=rx+Math.sin(phase)*1.8,h=ry*(1+.12*Math.cos(phase));
      for(let v=Math.max(0,Math.floor(cy-h));v<=cy+h;v++){
        const dy=(v-cy)/h;
        for(let u=Math.max(0,Math.floor(cx-w));u<=cx+w;u++){
          const dx=(u-cx)/w,round=1-dx*dx-dy*dy;
          if(round<0)continue;
          const k=v*c.width+u,z=Math.sqrt(round)*ry;
          if(depth[k]>z)continue;
          depth[k]=z;
          const rim=Math.max(0,-dy-.35*dx);
          const grain=(FarmArt.noise(u>>1,v,5)%5-2)*.14;
          const tone=clamp(Math.floor(lit+rim*rim*2.6-dy*1.55-dx*.68-z*.21+grain),0,7);
          d.fillStyle=tones[tone];d.fillRect(u,v,1,1);
        }
      }
    }
    // Wisps climb and break from the tail at different speeds.
    for(let i=0;i<13;i++){
      const f=(index*(i%2+1)/48+i*.3819)%1;
      d.fillStyle=tones[2+i%4];
      d.fillRect(Math.round(54-49*f),Math.round((i%2?21:31)-f*7+Math.sin(t+i)*2),1+Math.floor(6*(1-f)),1);
    }
    return frames[index]=c;
  }
  // Everywhere Yahweh appears as a cloud, use the very same smoke as
  // the seed-dropping weather. Portraits are a still of the loop, never a bolt.
  function drawCloud(d,x,y,width,t=0,still=false){
    const h=Math.max(1,Math.round(width*40/112));
    d.save();d.imageSmoothingEnabled=false;
    const frame=still||reduced.matches?4:((Math.floor(t*7)%48)+48)%48;
    d.drawImage(smoke(frame),Math.round(x-width/2),Math.round(y-h/2),width,h);
    d.restore();
  }
  function icon(canvas){
    const d=canvas.getContext('2d');
    d.clearRect(0,0,canvas.width,canvas.height);
    drawCloud(d,canvas.width/2,canvas.height/2,canvas.width,0,true);
  }
  // Short calls use the original pixel lettering.
  const letters={
    A:[14,17,17,31,17,17,17],b:[8,8,14,9,9,9,14],e:[0,0,6,9,15,8,7],r:[0,0,11,12,8,8,8],
    a:[0,0,14,1,15,9,15],h:[8,8,14,9,9,9,9],m:[0,0,26,21,21,21,21],
    B:[30,17,17,30,17,17,30],R:[30,17,17,30,20,18,17],
    H:[17,17,17,31,17,17,17],M:[17,27,21,21,17,17,17],'.':[0,0,0,0,0,1,1]
  };
  function words(r,x,y,line){
    let left=x;
    for(const ch of line){
      const w=ch==='.'?1:ch==='m'||ch<'a'?5:4;
      letters[ch].forEach((bits,j)=>{
        for(let i=0;i<w;i++)if(bits&(1<<(w-1-i)))r(left+i,y+j,1,1,'#fff3d1');
      });
      left+=w+1;
    }
  }
  function bubble(r,x,y,half){
    const edge='#c9bed1',fill='#211d34';
    r(x-half+2,y,half*2-3,15,edge);r(x-half,y+2,half*2+1,11,edge);
    r(x-half+2,y+1,half*2-3,13,fill);r(x-half+1,y+2,half*2-1,11,fill);
    for(let i=0;i<4;i++){
      r(x-2+i,y-i,6-i,1,edge);r(x-1+i,y-i,4-i,1,fill);
    }
  }
  const promises=[
    'Abe, count the stars. That’s how your seed is going to be.',
    'You’re going to need more dirt.',
    'I kept my end of the covenant.',
    'That one was going to be a forest.',
    'Abe, I lost count again.',
    'You do the planting. I’ll hover.',
    'Go on. Bury the evidence.',
    'Abraham. Leave room for a nation.'
  ];
  const garden=['Abe, plant these seeds.','Count the stars, Abe.','You do the planting. I’ll hover.','I put a whole garden in there.'];
  const together=[
    'Get cracking, you two. We’ve got a team to build.',
    'Abe. I brought the seed. You two take it from here.'
  ];
  const introductions={
    Male:['Hey Abe, tell that girl God sent you. Works every time.',together[0],
      'Abe. She asked for a sign. I’m right here.',together[1]],
    Female:['Abe, babe. Good men everywhere. See? There’s one.',together[0],
      'Abe, tell him God sent you. I’ll back you up.',together[1]]
  };
  // Use the people actually on this map, including live visitors and
  // younger versions of the cast. A shared name is not an age or a role.
  const relatives=new Set(['luna','hayes','mark','susie','scott','sheila','gage','campbell',
    'nash','taylor','grams','grandma','father','mother','satish','roopa']);
  function adult(person,role){
    if(!person||person.pet||person.placeDog||relatives.has(role)||relatives.has(person.historyId)||
       relatives.has(person.neighborKey)||/parent|mother|father|mom|dad|sibling|sister|brother|child|daughter|son|cousin|aunt|uncle|nephew|niece|grand|in.law/i.test(person.relation||''))return false;
    const years=currentAge(person),look=person.appearance||{};
    if(years!==null&&years<18||AvatarMaker.visualAge(look,years)<18)return false;
    return years!==null||look.visualAge>=18||look.ageLook>=4||['jason','mei','ramya'].includes(role);
  }
  function company(profile,role,player,actors,map){
    const sex=profile?.sex,other=sex==='Male'?'Female':sex==='Female'?'Male':'';
    if(!other||!adult(profile,role))return;
    const room=map?.roomAt?.(player.x,player.y);
    for(const a of actors){
      if(a.asleep||a.carried||a.child||a.species||a.person?.sex!==other||
         Math.hypot(a.x-player.x,a.y-player.y)>42||map?.roomAt?.(a.x,a.y)!==room)continue;
      if(adult(a.person,a.role))return introductions[sex];
    }
  }
  function promise(d,p,x,y,left,right,line){
    d.save();
    d.font='14px "Ancestral Pixel", monospace';
    d.textAlign='center';d.textBaseline='middle';
    const width=Math.max(24,Math.min(147,right-left-18)),lines=[];
    for(const phrase of line.split('\n')){
      lines.push('');
      for(const word of phrase.split(' ')){
        const tail=lines.at(-1);
        if(tail&&d.measureText(tail+' '+word).width>width)lines.push(word);
        else lines[lines.length-1]=tail?tail+' '+word:word;
      }
    }
    const half=Math.ceil(Math.max(...lines.map(s=>d.measureText(s).width))/2)+6,h=lines.length*13+6;
    const cx=clamp(x,left+half+1,right-half-1);
    p.rect(cx-half,y,2*half,h,'#c9bed1');
    p.rect(cx-half+1,y+1,2*half-2,h-2,'#211d34');
    const tip=clamp(x,cx-half+4,cx+half-4);
    for(let i=0;i<4;i++)p.rect(tip-3+i,y-i,7-i*2,1,'#211d34');
    d.fillStyle='#fff3d1';
    lines.forEach((s,i)=>d.fillText(s,cx,y+10+i*13));
    d.restore();
  }
  function create(random=Math.random){
    let previous=0,delay=.19+random()*.17,pass=null,riverDay=null;
    let quiet=Math.floor(random()*3),requested=false,verse=0;
    // A quick trip indoors is still the same encounter. Use play seconds,
    // not map changes, calendar jumps or the time spent in a paused menu.
    let lastSeen=-Infinity,greeting=true,talkAfter=0;
    const nextLine=new Map();
    const speed=12.5; // Map pixels per second. Walking speed is 65.
    function summon(){requested=true;}
    function line(profile,role){
      const pool=adult(profile,role)?promises:garden;
      return pool[verse++%pool.length];
    }
    // Compute the listener before drawing the cast, then paint the sky above roofs and rain.
    function prepare({d,p,area,map,camera,width,height,clock,time,day,role,player,profile,actors,dropSeeds}){
      activeArea='';
      const dt=clamp(clock-previous,0,.5);previous=clock;
      if(pass&&(pass.day!==day||pass.area!==area))pass=null;
      if(!requested&&!pass?.called&&(!onRoute(area)||time.recording||
        (day===20170821&&['cep-court','santabarbara'].includes(area)))){
        pass=null;return;
      }
      const left=map?Math.max(camera.x,0):camera.x,right=map?Math.min(camera.x+width,map.w):camera.x+width;
      const top=map||area==='inside'?Math.max(camera.y,0):camera.y,span=right-left;
      const city=FarmClimate.cityRain(area,player);
      if(pass&&!pass.called&&pass.city!==city)pass=null;
      let ramya=role==='ramya'?player:null,jason=role==='jason'?player:null;
      for(const a of actors){
        if(a.asleep||a.carried||a.species||a.x<left+4||a.x>right-4||a.y<top+32||a.y>camera.y+height-2)continue;
        const who=a.role||a.person?.historyId;
        if(who==='ramya'&&!ramya)ramya=a;
        if(who==='jason'&&!jason)jason=a;
      }
      // Count time spent seeing a person, never a visit to a different
      // part of their city. A circuit of short streets counts as one walk.
      const river=area==='food-riverwalk'&&ramya&&time.minutes>=960&&time.minutes<965&&riverDay!==day;
      if(requested){
        requested=false;
        // Begin in earshot. Choose a direction with room for a reply,
        // even when the player is standing next to a wall.
        const middle=(left+right)/2,margin=Math.min(span/2,40);
        const x=clamp(player.x,left+margin,right-margin);
        const leftward=x>middle+1||x>=middle-1&&player.face==='left';
        pass={area,day,called:true,who:role||'player',speak:true,age:0,phase:0,
          x,y:top+22,leftward,callAt:2.5,end:((leftward?x-left:right-x)+66)/speed};
        pass.verse=true;
        delay=.75+random()*.5;
        if(river)riverDay=day;
      }else if(river&&!pass?.called){
        riverDay=day;
        pass=null;delay=0;
      }
      if(!pass){
        // Triple the arrival rate, including the time the last crossing
        // occupied the sky. Leave a small gap even in a very wide view.
        const oldWait=ramya?37:jason?106:245,crossing=(Math.min(span,360)+132)/speed;
        // In the local explorer, shorten the whole interval between visits.
        // Pick a closer track once at arrival, never chase a moving camera.
        const visitor=!!window.FarmNameless?.active;
        const period=(oldWait+crossing)/3/(visitor?1.3:1);
        // In the City, YHWH condenses out of the rain for a short pass.
        // Five visits fit into one ordinary cycle, without speeding him up.
        const end=city?Math.min(4.9,period/5-.65):river?crossing:Math.min(crossing,period-2);
        delay-=dt/Math.max(.65,(city?period/5:period)-end);
        if(delay>0)return;
        const who=ramya&&(river||!jason||random()<.82)?'ramya':jason?'jason':'';
        const speak=who&&(river||quiet--<=0);
        if(speak)quiet=2+Math.floor(random()*2);
        const leftward=random()<.5,center=visitor||city||span>360?clamp(player.x,left+32,right-32):(left+right)/2;
        const closer=visitor?Math.round(clamp((player.y-top-80)*.25,0,32)):0;
        pass={area,day,city,river,who,age:0,leftward,phase:random()*6.28,speak,twice:!!river,
          x:center+(leftward?1:-1)*end*speed/2,y:top+22+closer,fade:end<crossing||span>360,
          callAt:city?Math.min(2.5,end-1.95):Math.min(crossing/2,end-4.7),end};
        pass.verse=!speak&&random()<.66;
        delay=.75+random()*.5;
      }
      const q=pass,person=q.called?player:q.who==='ramya'?ramya:q.who==='jason'?jason:null;
      q.age+=dt;
      const t=q.age,still=reduced.matches;
      if(t>=q.end){pass=null;return;}
      // Start and velocity are fixed in the map. The camera can overtake
      // the cloud, or turn around and find it again on the same course.
      const travel=still?(q.called?0:q.callAt):t;
      const x=Math.round(q.x+(q.leftward?-1:1)*speed*travel);
      const y=q.y+(still?0:Math.round(2*Math.sin(t*.62+q.phase)));
      const visible=x>left-40&&x<right+42&&y>top-20&&y<camera.y+height+20;
      if(visible){
        activeArea=area;
        if(clock-lastSeen>=150)greeting=true;
        lastSeen=clock;
      }
      // The world can decline a drop. Wait for the first accepted one,
      // then choose the words once, even if the listener walks away.
      if(!q.dropped&&visible&&(q.called||q.city?t>=.85:Math.abs(x-player.x)<38||t>=q.callAt)){
        q.dropped=!dropSeeds||dropSeeds(x,y+7,city?12:3);
        if(q.dropped){
          q.at=t;
          q.welcome=greeting;
          greeting=false;
          if(q.welcome||q.called||q.river||clock>=talkAfter){
            const roll=q.welcome?random():1;
            const lines=company(profile,role,player,actors,map);
            if(q.welcome){
              if(roll<.8)q.name=roll<.4?'Abe.':'Abraham.';
              else q.verse=true;
            }else if(q.speak&&person)q.name='Abraham.';
            // A normal pass gets just one line. A deliberate summons or
            // the Riverwalk scene leaves time for a reply after the call.
            const follow=q.called||q.river;
            if(lines&&(!q.welcome||follow)){
              const next=nextLine.get(lines)||0;
              q.promise=lines[next];
              nextLine.set(lines,(next+1)%lines.length);
              if(!follow){q.speak=false;q.name=null;}
            }else if(q.verse&&(!q.name||follow))q.promise=line(profile,role);
            if(q.name||q.promise)talkAfter=clock+16;
            if(q.speak&&person)q.listener=person===player?player:(person.id||person);
          }
        }
      }
      const beat=q.dropped?t-q.at:-1;
      const textRight=Math.min(right,camera.x+width-23);
      const caption=FarmPassing.caption(area,clock);
      const canTalk=visible&&(!caption||q.called||q.welcome);
      const verseTime=beat-(q.name?(q.twice?6.95:5):0);
      const verse=q.promise&&canTalk&&verseTime>=0&&verseTime<3.6;
      const sky={draw};
      const again=q.twice&&beat>2.92&&beat<4.75;
      if(q.name&&canTalk&&(beat<2.25||again))sky.call=q.who||'player';
      function draw(drawSeeds){
        d.save();
        if(map){d.beginPath();d.rect(0,0,map.w,map.h);d.clip();}
        d.globalAlpha=(time.night?.86:.95)*(q.fade?Math.min(1,t/.6,(q.end-t)/.6):still?Math.min(1,q.called?1:t/3,(q.end-t)/3):1);
        d.translate(x,y);if(q.leftward)d.scale(-1,1);
        d.drawImage(smoke(still?0:Math.floor(t*7)%48),-64,-20);
        d.restore();
        drawSeeds?.();
        if(verse)promise(d,p,x,y+18,left,textRight,q.promise);
        if(!sky.call)return;
        const short=q.name==='Abe.'&&!again,half=short?14:again?26:23;
        const bx=clamp(x,left+half+1,textRight-half-1),by=y-11;
        bubble(p.rect,bx,by,half);
        words(p.rect,bx-(short?8:again?21:19),by+4,again?'ABRAHAM.':q.name);
      }
      if(!q.listener||!person||q.listener!==(person===player?player:(person.id||person)))return sky;
      const elapsed=beat-(q.twice?5:q.name?2.56:3.6);
      if(elapsed<0||elapsed>1.86||person.y<top+57)return sky;
      q.facing??=x<person.x?'left':'right';
      sky.prayer={target:person,face:q.facing,phase:still?.38:elapsed/1.86,until:clock+1.86-elapsed};
      return sky;
    }
    function paint(options){
      const sky=prepare(options);
      sky?.draw();
      return sky;
    }
    return {paint,prepare,summon};
  }
  return {create,outdoor,icon,drawCloud,cloud:()=>activeArea};
})();


/* A city keeping perfect time. The last fight runs on the cartridge's
   clock, in the same 352 x 216 safe area as the school encounters. */
'use strict';
window.FarmSixFinal=(()=>{
  const {sin,cos,round,floor,min,max,PI}=Math;
  const clamp=x=>max(0,min(1,x));
  const ink='#110f29',deep='#1f1d42',night='#2d305e',purple='#514273',violet='#a890e9',
    sky='#86dbe2',foam='#cef8ff',mint='#83fbc6',gold='#ffc469',paper='#fff1b2',copper='#b86a48',
    red='#f76965',wine='#83365a',white='#fffbea';
  const names={...FarmSixGuests.names,mullis:'Jason · Tilt',
    jason:'Jason',jarrod:'Jarrod',mei:'Mei',ramya:'Ramya',luna:'Luna',gpt:'GPT',yhwh:'Yahweh',
    judy:'Judy',mandi:'Mandi',brian:'Bryan',susie:'Susie',mark:'Mark',jing:'Jing',kite:'Yucheng',
    stokes:'Stokes',molly:'Molly',sarah:'Sarah',dante:'Dante',cindy:'Cindy',overton:'Overton',deputy:'Deputy'
  };
  const healers=['mei','luna','mark','susie','judy','cindy'];
  const guards=['jason','brian','dante','stokes','overton','deputy','yhwh'];
  // Each question asks for something that couldn't have been recorded
  // yesterday. The player can try either answer without losing a friend.
  const copies=[
    {id:'jarrod',friend:'jason',loop:'It starts on E.',
      hint:'If I come in on the wrong note, he’ll tell me.',
      options:['Play the first E','Start on F instead'],answer:1,
      reply:'That’s an F, dude.',after:'I know. There you are.'},
    {id:'mei',friend:'luna',loop:'Bunny, her hand.',
      hint:'Mommy? I’m right here. Can you feel this?',
      options:['Squeeze her hand twice','Play her voice again'],answer:0,
      reply:'Two squeezes. Here’s one back.',after:'That’s her.'},
    {id:'jason',friend:'jarrod',loop:'I said I’d call.',
      hint:'His phone’s still ringing. I can hear it through the wall.',
      options:['Wait for his call','Knock on the wall'],answer:1,
      reply:'Dude, the door’s two feet to your left.',after:'Well, open it.'}
  ];
  const incoming=[
    ['Second Hand',18],['Pendulum',24],['Midnight',66],['Reply All',26],
    ['Busy Signal',18],['Fast Forward',56],['Overtime',24]
  ];
  const hpFor=phase=>phase===1?855:1012;
  function star({r},x,y,n,c){
    r(x-n,y,2*n+1,1,c);r(x,y-n,1,n*2+1,c);r(x,y,1,1,white);
  }
  function text({d},x,y,copy,color,width=340,size=17){
    d.save();d.textAlign='center';d.textBaseline='middle';d.font=size+'px "Ancestral Pixel",monospace';
    d.fillStyle=ink;d.fillText(copy,x,y+1,width);d.fillStyle=color;d.fillText(copy,x,y,width);d.restore();
  }
  // Bake the stationary glass, rooftops and viaduct once per viewport.
  function city(w,h,left,pad,late){
    const tile=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const a=FarmPlacesArt.kit(tile),{d,r,e,line,f,box}=a;
    d.translate(left,pad);
    const colors=late?['#241742','#462e75','#644498','#845db4','#a07bc6','#d6a9dd','#fbdac9']:
      ['#0a1028','#11183b','#222451','#423865','#774a7a','#ba647d','#f99773'];
    const horizon=129;
    r(-left,-pad,w,h,ink);
    for(const [i,c] of colors.entries()){
      const y=round(-pad+i*(horizon+pad)/colors.length);
      r(-left,y,w,horizon-y,c);
    }
    for(let i=0;i<220;i++){
      const x=(i*173)%w-left,y=(i*41)%(horizon+pad)-pad;
      if(i%23)r(x,y,1,1,i%7?violet:paper);
      else star(a,x,y,2,sky);
    }
    const moon=62-round(pad*.46);
    for(const [size,c] of [[33,'#f895541c'],[28,'#ffb35d35'],[21,gold],[20,paper]])
      e(54,moon,size,size,c);
    e(47,moon-4,18,18,colors[2]);
    for(let j=0;j<2;j++)for(let i=-12;i<=34;i++){
      const x=17*i+j*7,y=78+j*11+(i*i*11+43+j*7)%37;
      const trim=j?night:purple;
      r(x,y,17,133-y,j?deep:night);r(x,y,17,2,trim);r(x,y+1,2,133-y,trim);
      if(i%3===0){
        f([[x,y],[x+8,y-17],[x+17,y]],deep);
        line(x+8,y-26,x+8,y-8,ink);r(x+8,y-26,1,2,red);
      }
      for(let u=4;u<17;u+=5)for(let v=y+5;v<128;v+=7)
        if((u*v+i*j)%4)r(x+u,v,2,3,(i+u+v)%5?trim:gold);
    }
    r(-left,128,w,pad+88,deep);
    for(let i=0;i<19;i++){
      const v=130+i*i*1.17;
      if(v>=216+pad)break;
      r(-left,v,w,1,i%3?night:purple);
    }
    for(let i=-14;i<15;i++)line(241+11*i,128,241+78*i,216+pad,ink,2);
    // Receding platform edge and the ends of two brass rails.
    for(const [x,u] of [[213,410],[258,505]]){
      line(x,128,u,216+pad,ink,5);line(x,128,u,216+pad,copper,3);line(x,128,u,216+pad,gold);
    }
    for(let x=-left;x<w-left;x+=33){
      box(x,125,34,8,night,ink,purple);r(x+4,126,9,1,copper);
      r(x+1,123,2,2,gold);
    }
    return tile;
  }
  function wheel(a,x,y,radius,angle,color,late=false){
    const {r,e,line}=a;
    e(x,y,radius+2,radius+2,ink);e(x,y,radius,radius,color);e(x,y,radius-2,radius-2,deep);
    if(radius<=14){
      for(let i=0;i<8;i++){
        const k=angle+i*PI/4;
        line(x+(radius-2)*sin(k),y+(radius-2)*cos(k),x+(radius+2)*sin(k),y+(radius+2)*cos(k),color,2);
      }
      e(x,y,radius-2,radius-2,night);
      line(x+sin(angle)*(radius-3),y+cos(angle)*(radius-3),x-sin(angle)*(radius-3),y-cos(angle)*(radius-3),copper);
      star(a,x,y,1,paper);return;
    }
    for(let i=0;i<24;i++){
      const k=angle+i*PI/12,v=radius+(i%2?0:4);
      line(x+(radius-4)*sin(k),y+(radius-4)*cos(k),x+v*sin(k),y+v*cos(k),i%2?copper:color,i%2?1:3);
      if(i%4===0)line(x,y,x+(radius-4)*sin(k),y+(radius-4)*cos(k),late?wine:purple,2);
    }
    e(x,y,4,4,color);r(x-1,y-1,3,3,ink);
  }
  let icon;
  function mechanism(a,t,late,impact,attack,fall,reach){
    const {d,r,e,line,f}=a;
    const x=257,y=88-reach+round(3*sin(1.7*t));
    const light=sky,shadow=purple;
    d.save();d.translate(x,y);
    d.globalAlpha*=1-fall;
    if(late){
      // On a short display, give the crown room below the boss meter.
      // Rasterize once at native resolution before the nearest-neighbor fit.
      const scale=min(1,(d.canvas.height/2-41-reach)/80);
      if(scale<1){
        icon??=FarmPlacesArt.kit(Object.assign(document.createElement('canvas'),{width:308,height:174}));
        icon.d.setTransform(1,0,0,1,241,87);
        icon.d.clearRect(-241,-87,308,174);
        FarmSixVisitor.ascend(icon,t,impact,attack,fall);
        d.drawImage(icon.d.canvas,-round(241*scale),-round(87*scale)+6,round(308*scale),round(174*scale));
      }else FarmSixVisitor.ascend(a,t,impact,attack,fall);
      d.restore();return {x,y};
    }
    // A single hinged wing, made of the hands from discarded clocks.
    // Brass pins travel with the hinge. Each feather lags behind it.
    for(let i=10;i>=0;i--){
      const u=-17-i*5,v=-10-round(i*2.8);
      const wave=sin(t*1.48-i*.21);
      const tipX=u-26-i*9+floor(9*wave)-fall*70,
        tipY=v+46-i*5+wave*(7+i*.6)-attack*32-fall*(i%2?95:-80);
      const midX=(u+tipX)/2-6,midY=(v+tipY)/2-5;
      f([[u+2,v+9],[u+4,v-7],[midX,midY-6],[tipX-2,tipY],[midX+3,midY+6]],ink);
      f([[u+1,v+5],[u+2,v-4],[midX,midY-4],[tipX,tipY],[midX+4,midY+4]],i%2?shadow:night);
      f([[u,v],[midX,midY-4],[tipX,tipY],[midX+5,midY]],i%3?light:violet);
      line(midX,midY-4,tipX,tipY,paper);
      const gleam=(t*.7-i*.062+1)%1;
      r(midX+round((tipX-midX)*gleam),midY-2+round((tipY-midY)*gleam),2,2,white);
      line(u,v,midX,midY,i%2?gold:copper,2);
      if(i%2===0)star(a,tipX,tipY,2,light);
    }
    line(-78,-42,-14,-7,ink,9);line(-78,-42,-14,-7,copper,5);line(-76,-43,-12,-8,gold,2);
    for(let j=0;j<4;j++)wheel(a,-75+j*17,-40+j*9,6,(j%2?-t:t)*.7,gold);
    // A closed escapement in the first half. A tape recorder at its heart.
    wheel(a,0,0,51,t*.14,light);
    wheel(a,0,0,41,t*.15,gold);
    for(let i=0;i<12;i++){
      const k=PI*i/6;
      const u=round(34*cos(k)),v=round(34*sin(k));
      if(i%3)r(u-1,v-1,3,3,paper);
      else star(a,u,v,3,paper);
    }
    for(const [length,speed,color] of [[31,.26,white],[23,.06,gold]]){
      const k=t*speed-.43;
      line(0,0,length*sin(k),-length*cos(k),ink,5);
      line(0,0,length*sin(k),-length*cos(k),color,2);
    }
    e(0,0,7,7,ink);e(0,0,5,5,light);star(a,0,0,3,white);
    if(impact>0)for(let i=0;i<16;i++){
      const k=i*PI/8,w=impact*62;
      star(a,round(sin(k)*w),round(cos(k)*w),2,white);
    }
    d.restore();
    return {x,y};
  }
  function start({d,controls,button,heading,fx,portrait,drawHero,party,win,lose}){
    const team=[...new Set(party)].filter(id=>Object.hasOwn(names,id));
    const calls=copies.filter(c=>team.includes(c.id)&&team.includes(c.friend));
    const a=FarmPlacesArt.kit(d.canvas),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const panel=document.createElement('section'),full=342;
    panel.className='sb-panel';controls.replaceChildren(panel);
    const served=new Set();
    let phase=1,hp=full,bond=2,enemy=hpFor(phase),turn=0,rounds=0,saved=0,cursor=0;
    let time=0,last,previous,closed=false,stage='choice',cast,shot,tiles,view='',buttons=[];
    const lead=n=>team[(turn+n)%team.length];
    function forecast(){
      const [name,base]=incoming[rounds%incoming.length];
      const heavy=base>50,damage=base+(phase===2?5:0);
      const repeat=phase===2&&previous&&previous!=='brace'&&!heavy;
      const tax=name==='Busy Signal';
      return {name,damage,heavy,tax,repeat};
    }
    function moves(){
      const who=lead(0),guard=guards.includes(who),heal=healers.includes(who),threat=forecast();
      const gain=guard||heal?1:2,mend=heal?122:96,counter=guard?62:42;
      return [
        ['strike','Strike','32 damage · +'+gain+' Bond',{damage:32,gain}],
        ['brace','Brace',threat.heavy?'Counter for '+counter+' · +2':'Block · +2 Bond',{damage:threat.heavy?counter:0,gain:2}],
        ['double','Double','108 damage · 3 Bond',{damage:108,gain:-3}],
        ['mend','Mend','+'+mend+' HP · 2 Bond',{heal:mend,gain:-2}]
      ];
    }
    function focus(){
      buttons.forEach((b,i)=>b.classList.toggle('sb-focus',i===cursor));
    }
    function add(host,key,label,tip,locked=false){
      const b=button(host,label,()=>execute(key));
      b.dataset.final=key;b.disabled=locked;
      if(tip){
        const detail=document.createElement('span');detail.className='sb-tip';detail.textContent=tip;b.append(detail);
      }
      buttons.push(b);
    }
    function menu(){
      if(closed)return;
      buttons=[];cursor=0;panel.replaceChildren();
      panel.dataset.finalStage=stage;panel.dataset.phase=phase;
      if(stage==='choice'||stage==='action'){
        const threat=forecast();
        const status=document.createElement('div');status.className='sb-team';
        for(const [label,n,total] of [['Party',hp,full],['Bond',bond,6],['Boss',enemy,hpFor(phase)]]){
          const cell=document.createElement('div');
          cell.className=label==='Party'&&hp<111?'sb-low':'';
          cell.innerHTML='<span>'+label+'</span><b>'+n+'</b><i><em></em></i>';
          cell.querySelector('em').style.width=100*n/total+'%';
          status.append(cell);
        }
        const info=document.createElement('div');info.className='sb-threat';info.setAttribute('role','status');
        const warning=threat.heavy?'Brace to counter':[
          threat.repeat&&'Repeat '+previous+' and take 24 more',threat.tax&&'Brace or lose 1 Bond'
        ].filter(Boolean).join(' · ');
        info.textContent=stage==='action'?shot.note:
          threat.name+' · −'+threat.damage+' HP'+(warning?' · '+warning:'');
        const row=document.createElement('div');row.className='sb-actions sb-arts';
        panel.append(status,info,row);
        for(const [key,label,tip,m] of moves())
          add(row,key,label,tip,stage!=='choice'||bond+m.gain<0||key==='mend'&&hp===full);
      }else{
        const box=document.createElement('div');box.className='sb-testimony';
        const passage=document.createElement('div');passage.className='sb-passage';passage.setAttribute('role','status');
        box.append(passage);panel.append(box);
        const single=(line,key,title)=>{
          passage.textContent=line;add(box,key,title);buttons[0].style.gridColumn='1 / -1';
        };
        if(stage==='offer')single('Modernity · “I kept every call. I can make Jarrod pick up every time.”','listen','Let me hear him.');
        else if(stage==='copy'){
          passage.textContent=names[cast.id]+' · “'+cast.loop+'”';
          passage.append(document.createElement('br'),names[cast.friend]+' · “'+cast.hint+'”');
          cast.options.forEach((label,i)=>add(box,'answer-'+i,label));
        }else if(stage==='loop')single(names[cast.id]+' · “'+cast.loop+'”   The tape clicks. Same words. Same breath.','retry','Try something new');
        else if(stage==='reply'){
          single(names[cast.id]+' · “'+cast.reply+'”','back',names[cast.friend]+' · “'+cast.after+'”');
        }else if(stage==='won')single('The tape runs out. You can still hear them.','finish','Pick up');
        else if(stage==='lost')single('The only voices left are on the tape.','regroup','Regroup');
      }
      focus();
    }
    function show(next){stage=next;menu();}
    function interrupt(){
      cast=calls[saved];
      fx('rattle');show('copy');
    }
    function combat(){
      if(phase===2&&saved<calls.length&&enemy<=hpFor(phase)*(1-saved/calls.length)){
        interrupt();return;
      }
      show('choice');
    }
    function execute(key){
      if(closed||!buttons.some(b=>b.dataset.final===key&&!b.disabled))return;
      if(stage==='won'||stage==='lost'){
        stop();if(stage==='won')win();else lose();return;
      }
      if(stage==='offer'||stage==='loop')return combat();
      if(stage==='copy'){
        const right=key==='answer-'+cast.answer;
        if(cast.id==='jarrod')fx('note',right?53:52);
        else fx(right?'heal':'click');
        show(right?'reply':'loop');return;
      }
      if(stage==='reply'){
        saved++;bond=min(6,bond+1);cast=null;fx('heal');combat();return;
      }
      if(stage!=='choice')return;
      const [,label,,m]=moves().find(item=>item[0]===key);
      const threat=forecast(),mirror=threat.repeat&&previous===key;
      const who=lead(0),guard=key==='brace',partner=key==='double';
      const lost=guard?5:threat.damage+(mirror?24:0);
      const heal=min(full-hp,m.heal||0);
      const note=names[who]+(partner?' + '+names[lead(1)]:'')+' · '+label+
        (heal?' · +'+heal+' HP':guard?'': ' · −'+m.damage+' HP');
      shot={key,hit:m.damage||0,heal,guard,partner,lost,threat,mirror,note,at:time,enemy:false};
      previous=key;served.add(who);
      bond=min(6,bond+m.gain);
      fx(guard?'guard':heal?'heal':partner?'cast':'hit');show('action');
    }
    function step(){
      if(stage!=='action')return;
      const s=shot,span=reduced ? .55:s.enemy?(s.threat.heavy?1.94:1.33):s.partner?1.56:1.19;
      s.p=clamp((time-s.at)/span);
      if(s.p>=.54&&!s.resolved){
        s.resolved=true;
        if(!s.enemy){
          hp+=s.heal;
          if(!s.guard)enemy=max(0,enemy-s.hit);
        }else{
          hp=max(0,hp-s.lost);
          if(s.guard)enemy=max(0,enemy-s.hit);
          else if(s.threat.tax)bond=max(0,bond-1);
        }
        menu();
      }
      if(s.p<1)return;
      if(!s.enemy&&enemy){
        s.p=0;s.at=time;s.resolved=false;s.enemy=true;
        s.note=(s.guard&&s.hit?'Counter · −'+s.hit+' HP':s.threat.name)+(s.mirror&&!s.guard?' · Repeated':'')+
          ' · Party −'+s.lost+' HP';
        fx(s.guard?'guard':s.threat.heavy?'project':'hurt');menu();return;
      }
      turn++;rounds++;shot=null;
      if(!hp){fx('lose');show('lost');return;}
      if(!enemy){
        if(phase===1){
          phase=2;rounds=0;previous=null;enemy=hpFor(phase);hp=min(full,hp+65);
          heading('Modernity','II  ·  Playback');fx('warp');show('offer');
        }else{
          shot={at:time};stage='fade';panel.replaceChildren();panel.dataset.finalStage=stage;buttons=[];
          fx('warp');
        }
      }else combat();
    }
    function input(key){
      if(closed||key==='back')return false;
      if(!buttons.length||stage==='action')return true;
      if(key==='ok')buttons[cursor].click();
      else if(['left','right','up','down'].includes(key)){
        const columns=buttons.length===4?2:1;
        let delta=key==='left'?-1:key==='right'?1:key==='up'?-columns:columns;
        do{
          cursor=(cursor+delta+buttons.length)%buttons.length;
          delta=Math.sign(delta);
        }while(buttons[cursor].disabled);
        fx('click');focus();
      }
      return true;
    }
    function render(){
      const {r,box,e,line,f}=a,{width:w,height:h,sixLeft:left=0}=d.canvas,pad=(h-216)/2;
      const late=phase===2,key=[w,h,left,phase].join('.');
      if(key!==view){tiles=city(w,h,left,pad,late);view=key;}
      d.drawImage(tiles,-left,-pad);
      const t=reduced?0:time;
      const reach=min(62,round(pad*.48)),depth=min(pad>=126?16:44,round(pad*.46));
      const s=stage==='action'?shot:null,p=s?.p||0;
      const fall=stage==='fade'?clamp((time-shot.at)/2.3):stage==='won'?1:0;
      const power=s?.enemy?sin(PI*p):0;
      const hit=!!s?.hit&&s.guard===s.enemy;
      const impact=hit&&p>.51?sin(PI*(p-.51)/.49):0;
      for(let i=0;i<16;i++){
        const x=(i*79+round(9*sin(t+i)))%352;
        const y=(i*53+round(t*(3+i%5)))%(115+pad)-pad;
        if(sin(t*2+i)>.32)star(a,x,y,1,i%2?gold:foam);
      }
      if(pad>48){
        // Cables and counterweights reach into the extra sky on phones.
        for(const [i,x] of [40,118,188,298,326].entries()){
          const y=round(-pad*.42+i*7+8*cos(t+i));
          line(x,-pad,x,y,copper,2);line(x+1,-pad,x+1,y,paper);
          wheel(a,x,y,i%2?13:8,t*.7,gold,late);
        }
      }
      // The passing train, with one light still burning in each carriage.
      for(let j=0;j<10;j++){
        const x=round((j*47+t*(late?-49:33)+47000)%470)-66;
        box(x,111,45,14,night,ink,late?red:sky);
        for(let u=0;u<5;u++)r(x+4+u*8,115,5,5,u===j%5?gold:purple);
        r(x+2,122,42,1,late?copper:violet);
      }
      if(fall<1){
        e(257,159,47,7,'#0a0923b3');
        for(let i=0;i<24;i++){
          const k=(i*.147+t*.34)%1;
          r(212+(i*31)%88,151-k*53,1,3,late?red:sky);
        }
      }
      const core=mechanism(a,t,late,impact,power,fall,reach);
      if(fall>0&&fall<1){
        for(let i=0;i<42;i++){
          const x=core.x+round(sin(i*2.41)*fall*(92+i*2));
          const y=core.y+round(fall*(cos(i*.74)*163+fall*171));
          star(a,x,y,i%4===0?3:1,i%2?gold:white);
        }
      }
      const players=cast?[cast.friend,cast.id,...team.filter(id=>id!==cast.friend&&id!==cast.id).slice(0,2)]:
        [lead(0),lead(1),lead(2),lead(3)];
      const places=[[150,180+depth],[94,159+depth],[31,148+depth],[54,182+depth]];
      // With enough vertical space, the rest of the cast watches from
      // the platform. Keep everyone at the same scale as the front row.
      if(pad>=126){
        const back=team.filter(id=>!players.includes(id)),rows=Math.ceil(back.length/12);
        const columns=Math.ceil(back.length/rows),gap=min(53,Math.floor((pad-56)/max(1,rows-1)));
        for(const [i,id] of back.entries()){
          const row=floor(i/columns),count=min(columns,back.length-row*columns);
          const x=round(176+min(42,342/columns)*(i%columns-(count-1)/2)+(row%2?3:-3));
          const y=174+pad-(rows-1-row)*gap;
          d.save();d.translate(x,y);d.scale(1.5,1.5);
          drawHero(d,id,0,0,t,{pose:fall?'win':s?.guard?'guard':'idle',face:'up',look:id==='yhwh'?'cloud':id==='brian'?'high':'plain'});
          d.restore();
        }
      }
      for(const i of [2,1,3,0]){
        const [x,y]=places[i],id=players[i],masked=cast&&i===1&&stage!=='reply';
        const action=s&&(i===0||i===1&&s.partner)&&!s.enemy;
        const pose=stage==='lost'?'down':fall?'win':s?.guard?'guard':
          s?.enemy&&p>.48&&p<.87?'hit':action?s.key==='strike'?'attack':'cast':'idle';
        d.save();d.translate(x+(action?round(11*sin(p*PI)):0),y);
        if(masked)d.globalAlpha=.52;
        d.scale(1.5,1.5);
        drawHero(d,id,0,0,t,{pose,face:'right',look:id==='brian'?'high':'plain'});
        d.restore();
        if(masked){
          for(let j=0;j<10;j++)r(x-16,y-6-4*j,33,1,j%3?'#e094ab77':red);
          box(x-22,y-61,44,14,ink,red);text(a,x,y-54,'TAPE',paper,40,14);
        }
        if(i===0&&!fall&&stage!=='lost'){
          const top=y-(id==='yhwh'?75:60)+round(2*sin(4*t));
          f([[x-6,top],[x+6,top],[x,top+8]],gold);
        }
        if((s?.enemy&&s.guard)||(s?.heal&&!s.enemy)){
          const color=s.guard?sky:mint;
          for(let j=0;j<14;j++){
            const z=p*4+j*PI/7;
            r(x+20*sin(z),y-26+29*cos(z),3,3,color);
          }
        }
      }
      if(stage==='choice'&&forecast().heavy){
        // The long hand points directly to the party before the big hit.
        const x=core.x-36,y=core.y-7;
        for(let i=0;i<6;i++){
          const p=(t*.6+i/6)%1,u=x+(158-x)*p,v=y+(163+depth-y)*p;
          line(u+2,v-6,u,v,red,2);line(u,v,u+6,v-1,red,2);
        }
      }
      if(cast&&stage==='reply')for(let i=0;i<13;i++)
        star(a,126+round(23*cos(i*.63+t)),132+depth+round(12*sin(i*.86+t)),1,mint);
      if(s){
        const castByBoss=s.enemy&&!s.guard;
        if(castByBoss||hit)for(let j=0;j<(castByBoss?4:s.partner?2:1);j++){
          const [x,y]=places[j],v=clamp(p*1.93);
          const u=castByBoss?1-v:v;
          const tint=castByBoss?red:j?gold:sky;
          if(v<1){
            const u0=clamp(u+(castByBoss ? .17:-.17));
            const point=k=>[x+(core.x-x)*k,y-22+(core.y-y+22)*k-34*sin(k*PI)];
            line(...point(u0),...point(u),tint,4);line(...point(u0),...point(u),white);
            star(a,...point(u),4,paper);
          }else if(castByBoss){
            for(let k=0;k<8;k++){
              const z=k*PI/4;
              line(x+10*sin(z),y-22+10*cos(z),x+27*sin(z),y-22+27*cos(z),tint,2);
            }
          }
        }
        if(s.resolved){
          const damage=hit?s.hit:s.enemy?s.lost:s.heal;
          const x=hit?core.x:119,y=(hit?core.y:127+depth)-round((p-.54)*27);
          if(damage){
            box(x-23,y-13,46,24,ink,hit?gold:s.heal&&!s.enemy?mint:red);
            text(a,x,y,(s.heal&&!s.enemy?'+':'−')+damage,white,42,20);
          }
        }
      }
      // During the calls the distant party can still see the speaker. Use
      // the real party portrait so changes of clothes survive the cut.
      if(cast){
        const who=stage==='reply'?cast.id:cast.friend;
        const x=12,y=34-pad;
        box(x,y,52,52,ink,stage==='reply'?mint:gold);
        portrait(d,who,x+2,y+2,t,{look:'plain'});
        for(let i=0;i<22;i++){
          const h=round(4+9*Math.abs(sin(i*1.4+(stage==='reply'?t:0))));
          r(x+55+i*4,y+24-h,2,2*h,stage==='reply'?mint:red);
        }
      }
      box(5,-pad+4,342,23,ink,late?red:sky);
      text(a,62,16-pad,'Modernity',paper,110,18);
      r(122,11-pad,150,10,night);r(122,11-pad,round(150*enemy/hpFor(phase)),10,late?red:gold);
      text(a,309,16-pad,enemy+' HP',white,67,17);
      const y=188+pad;
      box(5,y,342,23,ink,late?copper:sky);
      const title=cast?stage==='reply'?names[cast.id]+'  ·  Live':names[cast.id]+'  ·  Recording':
        stage==='offer'?'A second voice':stage==='lost'?'No answer':fall?'Still here':
        names[lead(0)]+'    +    '+names[lead(1)]+'    ·    '+team.length+' together';
      text(a,176,y+12,title,stage==='reply'?mint:paper,328,18);
    }
    function draw(ctx,now,play=true){
      if(closed)return;
      const dt=last==null?0:min(.25,max(0,now-last));last=now;
      if(play&&!document.hidden){
        time+=dt;step();
        if(stage==='fade'&&time-shot.at>=(reduced ? .7:2.3)){fx('win');show('won');}
      }
      render();
    }
    function stop(){closed=true;panel.remove();}
    heading('Modernity','I  ·  The clock');menu();
    return {draw,input,stop,inspect:()=>({phase,stage,hp,enemy,bond,turn,served:[...served],
      saved,missing:cast?.id,threat:forecast(),last:previous,lead:lead(0)})};
  }
  return {start};
})();

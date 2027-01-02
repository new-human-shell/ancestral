/* Seoul stadium. The front rail, food concourse and exit gallery share
   one walkable map. The seating bowl is scenery, never 70,000 pathfinders. */
'use strict';
window.FarmSeoulStadium=(()=>{
  const w=1120,h=422,mid=w/2,ink='#140e2e',grape='#382259',milk='#fff5df',
    violet='#c49bff',gold='#ffd170',pink='#ff83bd',mint='#77f7e1',sky='#83d7ff';
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const canvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
  const kit=c=>FarmPlacesArt.kit(c);
  const tint=[violet,pink,sky,milk,gold,mint,'#efadff'];
  function bag(p,x,y,c){
    const r=p.rect;
    for(let i=0;i<8;i++)r(x+6-i,y-16+i,2,1,'#aed5ff');
    r(x-4,y-9,10,8,'#9cdeff66');r(x-3,y-8,4,5,c);r(x-2,y-7,2,2,ink);
    r(x+2,y-6,2,4,'#f69fbb');r(x-5,y-10,12,1,milk);r(x-5,y-2,12,1,sky);
    r(x-5,y-9,1,7,sky);r(x+6,y-9,1,7,milk);r(x+4,y-8,1,4,milk);
  }
  function stick(p,x,y,swing,c){
    const r=p.rect,e=p.ellipse;
    for(let j=0;j<10;j++)r(x+swing*j/9-1,y-j,3,2,'#100f24');
    x+=swing;y-=12;
    e(x,y,7,7,c+'32');e(x,y,5,5,ink);e(x,y,4,4,milk);e(x,y,3,3,c);
    r(x-2,y-2,2,1,'#ffffff');r(x-1,y-1,1,3,'#fff8ff');r(x+1,y-1,1,3,'#fff8ff');
    r(x-1,y-6,3,2,ink);r(x,y-6,2,1,'#ff4a69');
  }
  // Draw the nearby crowd on a small sprite sheet. Each bag holds a
  // photocard. Stagger shoulders, hair, headbands, sleeve and light motion.
  function fans(){
    const sheet=canvas(40*8,42*18),d=sheet.getContext('2d'),p=FarmArt.brush(d);
    const {rect:r,ellipse:e}=p;
    for(let i=0;i<18;i++)for(let f=0;f<8;f++){
      const skin=['#efaf80','#f8cfab','#b87151','#f6bb8b','#8d5545'][i%5],
        hair=['#211631','#462636','#141427','#975579','#c6814d','#402047','#20132b'][i%7],
        top=['#974edb','#2e214a','#fff3ee','#c485fd','#483a74','#d74a82','#376e90','#f38ab2'][i%8],
        c=tint[i%7],wave=Math.round(Math.sin(Math.PI*f/4)*4);
      d.save();d.translate(17+f*40,40+i*42);
      e(0,-1,9,2,'#150a305e');
      for(const leg of [-5,1]){
        r(leg,-8,4,7,ink);r(leg,-2,5,2,milk);
      }
      d.translate(0,-(f===1||f===2?2:0));
      r(-7,-22,14,13,hair);r(-7,-17,14,12,ink);r(-6,-16,12,10,top);
      r(-7,-15,2,5,skin);r(5,-15,6,3,top);r(9,-18,3,5,skin);
      e(0,-23,8,7,ink);e(0,-23,7,7,hair);
      r(-6,-24,12,7,skin);r(-5,-17,10,2,skin);
      for(const eye of [-4,2])r(eye,-22,2,2,ink);
      r(-1,-18,3,1,'#ac4960');r(-6,-24,2,2,hair);r(-5+i%5,-25,4,3,hair);
      if(i%3===0){e(-6,-28,3,3,hair);e(6,-28,3,3,hair);}
      if(i%3===1)r(-8,-27,16,2,c);
      if(i%3===2){r(-8,-23,2,8,hair);r(6,-23,2,8,hair);r(-7,-27,4,2,c);}
      bag(p,-5,0,c);
      stick(p,10,-16,wave,c);r(9,-17,3,3,skin);
      d.restore();
    }
    return sheet;
  }

  function tiers(a){
    const {r,line,box,text,e}=a,N=FarmArt.noise;
    const lights=canvas(420*2,260),d=lights.getContext('2d');
    // 20 sections per wing, 50 rows of 35. Bake at double resolution.
    for(let section=0;section<20;section++)for(let row=0;row<50;row++){
      const y=3+row*4+Math.floor(row/17)*13+Math.round(15*Math.sin(section*.15));
      for(let seat=0;seat<35;seat++){
        const n=N(section*35+seat,row);
        d.fillStyle=['#4c3294','#9462e3','#b775ff','#fff2ff','#8344ed','#29205b','#5536ba'][n%7];
        d.fillRect(section*42+seat+(row%2),y+n%3,n%8?1:2,2);
      }
    }
    a.fade(0,183,['#0e0c28','#231646','#422768','#492458']);
    for(let x=0;x<w;x+=32){
      line(x,0,x+16,21,'#634880',2);line(x+16,21,x+32,0,'#634880',2);
      r(x+12,18,10,4,milk);e(x+17,20,11,7,'#c889ff45');
    }
    r(0,23,w,1,violet);
    for(let side=0;side<2;side++){
      const x=side?w-420:0;
      a.d.save();a.d.translate(side?w:0,26);a.d.scale(side?-1:1,1);
      a.d.drawImage(lights,0,0,420,130);a.d.restore();
      for(let j=0;j<5;j++){
        const u=x+j*84+42;
        for(let layer=0;layer<3;layer++){
          const v=layer*40+31;
          r(u-41,v,81,3,'#100e28');
          r(u-41,v+1,81,1,layer===1?pink:violet);
          box(u-8,v+2,16,9,ink,grape);text(u,v+4,''+(100*(3-layer)+side*5+j+1),milk);
          for(let z=0;z<10;z++)r(u-41,v+4+z*3,3,2,z%3?grape:violet);
        }
        box(u-35,145,70,15,grape,ink,violet);
        text(u,151,(side?'EAST ':'WEST ')+(side?11+j:5-j),milk);
      }
    }
    r(0,160,w,40,ink);r(0,161,w,2,pink);
    for(let x=0;x<w;x+=8)r(x,197,4,1,violet);
  }

  const labels={dog:'HOT DOGS',beer:'BEER',wc:'RESTROOMS',booth:'BTS APPS',stage:'ENCORE',pair:'ARMY BOMB'};
  const paint={dog:['#b52f4e',gold],beer:['#995224','#ffe398'],wc:['#12536e',mint],
    booth:['#7d3cd0',pink],stage:['#40318c',sky],pair:['#842961',violet]};
  function shop(a,x,y,type){
    const {r,box,text,e,line}=a,[base,trim]=paint[type];
    box(x-35,y-49,70,49,base,ink,trim);box(x-31,y-32,62,28,ink,base);
    if(type==='wc'){
      for(const dx of [-16,16]){
        box(x+dx-12,y-32,24,31,'#233357',ink,sky);
        e(x+dx,y-24,3,3,milk);r(x+dx-3,y-20,7,7,milk);
        if(dx<0)r(x+dx-5,y-16,11,4,milk);
        for(const u of [-3,1])r(x+dx+u,y-13,3,6,milk);
      }
    }else{
      // Attendant behind the striped counter.
      e(x,y-22,7,7,'#401d39');r(x-5,y-23,11,9,'#f9bd95');
      r(x-7,y-28,14,5,base);r(x-9,y-25,17,2,trim);
      for(const u of [-3,2])r(x+u,y-21,2,2,ink);
      r(x-7,y-14,15,6,milk);r(x-4,y-14,9,6,base);
      for(const u of [x-20,x+20]){
        if(type==='dog'){
          for(const dy of [0,8]){
            e(u,y-20+dy,8,4,'#ffba4a');r(u-8,y-21+dy,17,3,'#d83330');
            for(let k=-6;k<7;k+=3)r(u+k,y-21+dy+(k%2),3,1,milk);
          }
        }else if(type==='beer'){
          box(u-4,y-21,12,10,milk,trim);r(u-4,y-19,10,6,ink);
          r(u-6,y-22,11,14,'#ffa72e');r(u-4,y-19,2,9,trim);
          for(let k=-5;k<=4;k+=3)e(u+k,y-22,3,3,milk);
        }else if(type==='pair')stick(FarmArt.brush(a.d),u,y-8,0,violet);
        else if(type==='stage'){
          for(let j=-1;j<=1;j++){r(u+5*j-1,y-16,3,6,base);e(u+5*j,y-17-j*3,3,3,tint[j+1]);}
        }else{
          // A pair of phones with download arrows on the screens.
          const shell=u<x?mint:pink;
          box(u-6,y-29,13,20,grape,shell,milk);
          r(u-3,y-27,7,1,shell);r(u-2,y-12,5,1,shell);
          r(u-1,y-24,3,7,milk);
          for(let i=0;i<4;i++)r(u-3+i,y-20+i,7-2*i,1,milk);
          r(u-4,y-15,9,1,shell);
        }
      }
      r(x-36,y-9,72,3,trim);
      for(let j=-32;j<32;j+=8)r(x+j,y-6,4,5,trim);
    }
    box(x-38,y-55,76,18,base,ink,trim);
    text(x,y-51,labels[type],milk,['wc','pair'].includes(type)?1:2);
    if(type==='wc'||type==='pair')
      text(x,y-44,type==='wc'?'WC':'PAIR HERE',trim);
    for(let dx=-34;dx<36;dx+=8)r(x+dx,y-38,4,2,trim);
    r(x-35,y,70,2,'#241335');
  }

  function make(){
    const base=canvas(w,h),a=kit(base),{r,box,line,text}=a,screen=canvas(480,300),crowd=fans();
    const targets=[],blocks=[],N=FarmArt.noise;
    function look(id,action,label,x,y,width,height,angle,center=x){
      targets.push({kind:'look',id,seoul:true,action,label,verb:label,x,y,angle,
        hitbox:{x:center-width/2,y:y-height,w:width,h:height}});
    }
    function stand(id,type,x,y){
      shop(a,x,y,type);
      const name={booth:'BTS gift booth',stage:'Play the encore',wc:'Restrooms',dog:'Hot dogs',beer:'Beer stand',pair:'Pair an ARMY Bomb'};
      look(id,type,name[type],x,Math.max(202,y+5),76,y===190?68:61);
      blocks.push({key:id,x:x-35,y:y-54,w:70,h:55});
    }
    tiers(a);
    r(0,198,w,h-198,'#503366');
    for(let y=198;y<h;y+=13){
      r(0,y,w,1,'#362348');
      for(let x=(y%2)*16;x<w;x+=32){
        r(x,y,1,13,'#39254d');
        if(N(x,y)%3===0)r(x+1,y+1,31,1,'#74548a');
      }
    }
    for(let x=0;x<w;x+=28){
      r(x,248,16,2,'#ad7bca');r(x,352,16,2,'#ad7bca');
    }
    for(const side of [-1,1]){
      const x=mid+side*82;
      box(x-51,227,102,16,grape,ink,violet);
      text(x,233,side<0?'WEST   FOOD   WC':'WC   FOOD   EAST',milk);
      for(let i=0;i<2;i++){
        const u=x+side*(43-i*5);
        line(u,231,u+3*side,234,pink);line(u+3*side,234,u,237,pink);
      }
    }
    // A live relay above the main rail. At either end of the concourse,
    // the lit stairs go straight to that view without a ticket queue.
    box(mid-109,2,218,138,grape,ink,violet);
    box(mid-99,14,198,124,ink,pink,milk);
    text(mid,6,'SEOUL     ARIRANG     70 000 SEATS',milk);
    // All three entrances land within arm's reach of the center counter.
    // Screen taps walk to the sign on the right, clear of the booth.
    box(mid+42,143,96,47,'#742bbb',ink,milk);
    text(mid+90,152,'WATCH SHOW',milk,2);text(mid+90,170,'FLOOR - UPPER DECK',gold);
    look('watch','watch','Watch the concert',mid+66,201,248,201,0,mid+14);
    stand('stage','stage',mid-90,190);
    stand('booth','booth',mid,205);
    for(const dir of [-1,1]){
      const east=dir>0,side=east?'east':'west',x=mid+dir*339;
      for(let i=0;i<9;i++)r(x-39-i,149+i*5,78+i*2,4,i%2?grape:'#714898');
      box(x-45,143,90,21,ink,violet,milk);text(x,149,east?'UPPER DECK':'FLOOR',gold,2);
      box(x-29,168,58,14,ink,violet);text(x,173,'WATCH SHOW',milk);
      look('view-'+side,'watch',east?'Watch from the upper deck':'Watch from the floor',x,201,92,62,east?2:1);
      stand('pair-'+side,'pair',mid+dir*501,190);
    }
    const stalls=[
      ['wc-west','wc',62],['beer-west','beer',166],['dog-west','dog',270],
      ['dog','dog',455],['wc','wc',560],['beer','beer',665],
      ['wc-east','wc',850],['dog-east','dog',954],['beer-east','beer',1058]
    ];
    for(const [key,type,x] of stalls)stand(key,type,x,310);
    for(const [x,label,to,caption] of [[458,'HAN RIVER','seoul-river','Han River'],
      [560,'TOWN','crossroads','Seoul · town square'],[662,'AIRPORT','airport','Shuttle to ICN']]){
      box(x-42,366,84,23,ink,violet,milk);
      text(x,372,label,milk,2);
      for(const dx of [-1,1])line(x,398,x+dx*5,393,mint,2);
      targets.push({kind:'portal',id:to==='crossroads'?'exit':to,to,label:caption,dir:'down',x,y:388,
        arrival:{x:mid,y:228,face:'up'},hitbox:{x:x-44,y:361,w:88,h:42}});
    }
    for(const x of [223,897]){
      box(x-109,371,218,19,ink,grape,pink);
      text(x,375,'EXIT   VIA   CENTER',violet,2);
    }
    r(0,h-14,w,14,ink);r(0,h-14,w,2,violet);
    // Leave the central aisle clear. Other fans are passable, including
    // those walking between stands. They never delay entry or occupy a tap.
    const people=[];
    for(let row=0;row<3;row++)for(let x=13;x<w-10;x+=21){
      if(Math.abs(x-mid)<166||[59,221,899,1061].some(u=>Math.abs(u-x)<51))continue;
      people.push([x+row*3,167+row*19]);
    }
    for(let x=15;x<w-10;x+=24){
      if(Math.abs(x-mid)>160){
        people.push([x,226+N(x,7)%17,9],[x,336+N(x,11)%14,11]);
        if(Math.abs(x-223)>122&&Math.abs(x-897)>122)people.push([x,403+N(x,23)%8]);
      }
      if(Math.abs(x-mid)>55&&Math.abs(x-mid)<145)people.push([x,218+N(x,31)%5,3],[x,344+N(x,2)%8,3]);
    }
    for(const x of [374,746])for(let i=0;i<3;i++)for(let j=0;j<3;j++)
      people.push([x-23+i*22,275+j*20]);
    function gear(ctx,actor,seconds){
      const brush=FarmArt.brush(ctx),x=Math.round(actor.x),y=Math.round(actor.y);
      bag(brush,x-6,y-2,pink);
      stick(brush,x+10,y-15,still.matches?0:Math.round(4*Math.sin(seconds*4)),tint[FarmLife.get('seoulLight',0)]||violet);
    }
    let last=-1;
    return {w,h,viewWidth:300,name:'Seoul · BTS stadium',targets,blocks,spots:{},seats:[],accessories:gear,
      bounds:{x:6,y:198,w:w-12,h:209},spawn:{x:mid,y:228,face:'up'},
      paint(d,p,clock,time,sprites,player){
        const t=still.matches?0:clock;
        d.drawImage(base,0,0);
        const stamp=Math.floor(t*8);
        if(last!==stamp){
          FarmSeoulShow.frame(screen,t,0,still.matches);
          last=stamp;
        }
        d.drawImage(screen,mid-96,16,192,120);
        for(let i=0;i<2;i++){
          const edge=i?w-420:0;
          for(let j=0;j<20;j++){
            const u=edge+j*21;
            const phase=(j+Math.floor(t*6)+10*i)%20;
            if(phase<4)p.rect(u,25,20,112,phase===1?'#eeadff50':'#cd85ff25');
            if(phase===1)for(let k=0;k<13;k++)p.rect(u+N(k,j)%19,33+N(j,k)%91,2,2,milk);
          }
        }
        people.forEach(([x,y,step],i)=>{
          const f=(Math.floor(t*5)+i)%8,left=x+(step?Math.round(step*Math.sin(t*.8+i)):0);
          if(Math.abs(left-player.x)<18&&Math.abs(y-player.y)<24&&d.canvas.id==='farm-canvas')return;
          sprites.push({y,draw:()=>d.drawImage(crowd,f*40,(N(i,73)%18)*42,40,42,left-17,y-40,40,42)});
        });
        // The room-plan canvas omits the player, including carried items.
        if(d.canvas.id==='farm-canvas')sprites.push({y:player.y+.1,draw:()=>gear(d,player,t)});
      }};
  }

  function visit(o){
    const {show,text,fine,canvas:picture}=FarmPage;
    const section=o.x<400?'West':o.x>720?'East':'Center';
    const back=['Back to the stadium',closeModal,'leave'];
    function take(item){
      FarmLife.event('seoul-'+o.action,'At the concert in Seoul I picked up '+item+'.');
      closeModal();toast('You got '+item+'.');
    }
    if(o.action==='pair'){
      const root=show('Pair an ARMY Bomb',picture(222,64,'Your light stick and clear bag')+
        text('Choose your light for the concourse. Inside, the whole section lights up together.'),[
        ...['Purple','Pink','Blue'].map((c,i)=>[c,()=>{FarmLife.set('seoulLight',i);closeModal();},'pair-'+i]),back]);
      const d=root.querySelector('canvas').getContext('2d'),p=FarmArt.brush(d);
      d.scale(2,2);
      for(let i=0;i<3;i++)stick(p,20+26*i,25,1,tint[i]);
      bag(p,94,23,pink);return;
    }
    if(o.action==='wc'){
      const root=show(section+' · Restrooms',picture(240,66,'Restroom stalls, mirrors and sinks')+
        text('The last stall is open. You can still hear the crowd through the walls.'),[
        ['Wash hands',()=>{root.querySelector('p').textContent='Hands washed. The crowd starts a wave as you head back out.';},'wash'],back]);
      const {box,r,e}=kit(root.querySelector('canvas'));
      r(0,0,240,66,'#84b8d7');r(0,52,240,14,'#41547a');
      for(let x=4;x<118;x+=30){
        box(x,4,28,49,'#23516a',ink,sky);r(x+21,29,4,3,milk);r(x+10,8,8,3,x===94?mint:pink);
      }
      for(let x=145;x<235;x+=34){
        box(x-14,4,28,29,sky,ink,milk);r(x-10,8,3,16,milk);r(x-12,39,24,19,'#476282');
        e(x,40,14,5,milk);e(x,40,9,3,sky);r(x-1,33,3,7,ink);
      }
      return;
    }
    const beer=o.action==='beer',age=FarmLife.profile?.age;
    const adult=FarmLife.role!=='luna'&&(age==null?['jason','mei','ramya','mark','susie'].includes(FarmLife.role):age>=19);
    const root=show(section+(beer?' · Beer stand':' · Hot dogs'),picture(216,70,beer?'Beer vendor':'Hot dog vendor')+
      fine(beer?'Draft beer for adults · Cold water for everyone':'Hot off the grill · Pick your topping'),
      beer?[adult&&['Draft beer',()=>take('a draft beer'),'draft'],['Cold water',()=>take('a cold water'),'water'],back]:
        [['Mustard',()=>take('a hot dog with mustard'),'mustard'],['Ketchup',()=>take('a hot dog with ketchup'),'ketchup'],back]);
    const a=kit(root.querySelector('canvas'));
    a.d.scale(1.15,1.15);shop(a,94,57,o.action);
  }
  return {make,visit};
})();

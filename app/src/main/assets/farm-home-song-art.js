/* After the Oh. Cutaway rooms at five different ages. The illustrated
   keyboard, two strips of tape and bass notes echo the touch controls. */
'use strict';
window.FarmHomeSongArt=(()=>{
  const width=184,height=96,noise=FarmArt.noise,cache=new Map();
  const ink='#231c30',plum='#422638',bark='#78373c',brick='#a74d3c',rust='#cd7045',oak='#e99956',tan='#f3bf71',
    paper='#ffedb9',milk='#fffbe3',ruby='#bc3355',rose='#fa6c63',gold='#ffce55',green='#336862',jade='#3fa283',
    mint='#9ae4ac',sky='#90ccdd',blue='#427798',night='#344268',iris='#5d4a7f',mauve='#9f6286',gray='#9391a0';
  const people={mei:['Female',FarmAge.mei],ramya:['Female',33],mark:['Male',67],luna:['Female',5],jason:['Male',40],ari:['Female',8]};
  const stops=[green,ruby,iris,blue,bark,jade,brick,night];
  const keyX=i=>20+i*20,keyY=i=>72-i*9;
  function keys(x,y){
    const i=Math.round((x-20)/20),k=Math.round((72-y)/9);
    return i<0||i>7||k<0||k>7?null:[i,k];
  }
  function draw(a,state,frame,position=-1){
    const {r,e,f,d,box,line,text,fade}=a;
    const n=Math.floor(position),beat=n<0?-1:n%8,sway=Math.round(Math.sin(frame/5)*1.8),active=n>=0;
    const bounce=active?Math.max(0,2-Math.floor((position%1)*6)):0;
    const m=FarmHomeMusic;
    function human(k,x,y,dir='right',age=people[k][1],scale=2){
      const id=k+age;
      if(!cache.has(id)){
        const base=k==='ari'?AvatarMaker.preset(8,'Female',3):AvatarMaker.namedPreset(k,people[k][0]);
        const look={...base,visualAge:age};
        if(k==='luna'){
          if(age>=15)Object.assign(look,{hair:age===15?20:9,shirtColor:age===15?'#605d94':'#306b69',detail:2});
          else if(age>=8)Object.assign(look,{hair:10,shirtColor:'#bd5869'});
          else if(age===5)look.shirtColor='#eda05c';
        }
        cache.set(id,FarmSprites.create(look));
      }
      const image=cache.get(id).frame(dir,0);
      d.drawImage(image,x-12*scale,y-31*scale,24*scale,32*scale);
    }
    function star(x,y,c=paper){r(x-2,y,5,1,c);r(x,y-2,1,5,c);r(x,y,1,1,milk);}
    function panel(x,y,w,h,c){box(x,y,w,h,c,ink,oak);}
    function round(x,y,w,h,c){e(x,y,w,h,ink);e(x,y,w-1,h-1,c);}
    function hot(x,y){
      for(let i=0;i<3;i++)for(let j=0;j<10;j++)r(x+4*i-4+2*Math.sin(.5*j+.2*frame+i),y-j-1-i%2*4,1,2,milk+'6a');
    }
    function cup(x,y,col=jade){
      e(x,y,10,2,plum);round(x+6,y-6,4,4,col);e(x+6,y-6,2,2,oak);
      box(x-6,y-10,13,10,col,ink,paper);e(x,y-9,5,1,bark);r(x-4,y-7,2,5,'#ffefa677');hot(x,y-10);
    }
    function kettle(x,y){
      round(x,y-15,10,14,ink);e(x,y-16,7,10,oak);
      f([[x-9,y-8],[x-20,y-20],[x-13,y-19],[x,y-6]],ink);
      f([[x-9,y-11],[x-17,y-19],[x-14,y-18],[x,y-8]],sky);
      round(x,y-8,14,11,blue);e(x-3,y-11,8,6,sky);
      r(x-8,y-15,2,5,milk);panel(x-9,y-21,19,4,jade);
      r(x-2,y-24,5,4,ink);panel(x-12,y,25,4,plum);hot(x-17,y-21);
    }
    function note(x,y,c=paper){
      e(x,y,3,2,ink);e(x,y,2,1,c);r(x+2,y-9,1,9,c);r(x+3,y-9,3,2,c);
    }
    function windowView(late=false,day=false){
      fade(0,65,late?[ink,night,iris,mauve,rust,tan]:
        day?['#719eb8',sky,'#a4d6dd','#c5e2c9',paper,tan]:[iris,mauve,'#cf7581','#ec8e79','#f1bc76',paper]);
      for(let j=0;j<26;j++){
        const x=noise(13,j)%184,y=noise(24,j)%44;
        if(late){r(x,y,1,1,milk);if((j+frame)%33===0)star(x,y);}
        else if(j%3===0){r(x+sway,y,15,1,milk+'77');r(x+4+sway,y-2,7,2,milk+'99');}
      }
      e(131,27,15,15,paper+'44');e(131,27,11,11,paper);if(late)e(126,24,9,9,night);
      for(let i=0;i<23;i++){
        const x=i*9,y=38+noise(i,5)%13;
        r(x,y,10,60-y,day?blue:late?iris:plum);
        r(x+6,y+4,2,2,jade);
        for(let k=0;k<4;k++)e(x+noise(i,k)%12,y+noise(26,i)%6,3,5,day?green:late?plum:night);
        if(i%4===0)r(x+1,y+8,3,2,gold);
      }
      for(let x of [0,43,88,145,180]){r(x,0,4,61,plum);r(x+1,0,1,61,bark);}
      r(0,15,184,3,bark);r(0,56,184,40,bark);r(0,57,184,4,oak);r(0,62,184,3,ink);
    }
    function curtain(){
      for(let k=0;k<2;k++)for(let y=0;y<63;y++){
        const x=10+Math.round(Math.abs(y-40)*.35);
        r(k?184-x:0,y,x,1,ruby);
        r(k?185-x:x-2,y,2,1,rose);
        r(k?189-x:x-6,y,1,1,bark);
      }
      for(let x of [0,172])r(x,40,12,3,gold);
      box(0,-2,184,10,brick,bark,tan);
    }
    function desk(y=67){
      panel(-1,y,186,97-y,rust);
      for(let j=y+3;j<96;j+=7){
        r(0,j,184,5,oak);r(0,j+5,184,1,brick);
        for(let k=0;k<7;k++)r(noise(j,k)%184,j+noise(k,j)%4,7,1,tan);
      }
    }
    function strip(x,y,steps,wide=10){
      box(x-3,y-1,wide*8+6,19,paper,plum);
      for(let j=0;j<8;j++)r(x+j*wide,y+2,1,13,'#d69a54');
      for(const [j,v] of steps.entries()){
        if(j===beat)r(x+j*wide,y,wide,16,tan);
        if(v!=null)e(x+Math.floor(wide*.5)+j*wide,y+12-Math.round(v*.6),2,2,j===beat?ruby:ink);
      }
    }
    function motor(x,y){
      const spin=active?Math.min(position,6.12):0;
      const u=x+(active&&position<6.42?Math.round(.8*Math.sin(position*7)):0);
      box(u-29,y-65,58,65,sky,ink,milk);
      r(u-27,y-62,49,60,milk);box(u-26,y-62,49,11,green);r(u-23,y-59,13,5,mint);
      for(let j=0;j<4;j++)r(u-6+j*4,y-59,2,4,active&&j<=beat?gold:ink);
      round(u+16,y-57,4,4,paper);r(u+16,y-60,1,4,bark);
      round(u-1,y-26,23,23,gray);round(u-1,y-26,20,20,night);
      e(u-1,y-26,17,17,blue);
      for(let j=0;j<6;j++){
        const turn=j*1.048+spin*(6.4-.48*spin),dx=u-1+11*Math.sin(turn),dy=y-26+11*Math.cos(turn);
        e(dx,dy,j%2?6:7,j%2?7:5,[rose,sky,paper,plum,iris,mint][j]);
      }
      e(u-1,y-25,15,15,'#31396058');r(u-13,y-36,7,2,milk);r(u-13,y-34,2,6,milk);
      r(u+17,y-31,5,11,ink);r(u+18,y-30,3,9,gray);r(u-19,y-5,31,2,gray);
      for(let j=0;j<2;j++){const a=u-18+32*j;r(a,y,7,3,ink);}
    }
    function room(group=0){
      windowView(group===4,group===2||group===1);
      curtain();
      if(group===0){
        human('ramya',62,75);human('mei',117,74,'left');
      }else if(group===1){
        human('jason',49,74);human('luna',92,72-bounce,'right',5);human('mei',135,73,'left');
      }else if(group===2){
        human('mark',58,73);human('luna',115,74-bounce,'left',8);
      }else if(group===3){
        human('luna',89,76,'down',15);
        for(let k=0;k<2;k++)human(k===0?'ramya':'jason',30+121*k,74,k===0?'right':'left');
      }else {
        const who=['luna','mei','ramya','mark','ari'][state.who||0];
        human('luna',59,76,'right',28);
        if(!state.empty)human(who,126,74-bounce,'left',who==='luna'?(state.who===4?8:5):people[who][1]);
        else{panel(112,48,32,24,bark);for(let j=0;j<3;j++)r(118+j*8,52,3,18,rust);}
      }
      desk(67);kettle(25,84);cup(156,80);
      strip(50,71,state.steps||m.home);
      for(let j=0;j<4;j++)if(j<state.done)star(66+j*15,62,gold);
      if(active)note(83+2*beat,29-bounce,paper);
    }
    function laundry(){
      windowView();desk(76);
      for(let k=0;k<5;k++)r(7+k*25,63,23,11,k%2?green:blue);
      motor(40,86);
      for(let k=0;k<3;k++)box(15+k*5,16-5*k,40,6,[rose,paper,green][k],ink,milk);
      human('ramya',108,79,'left',33);
      desk(79);cup(95,91);kettle(153,86);
      if(beat===6||beat===7){
        e(142,20,15,10,plum);e(142,20,14,9,milk);
        f([[131,23],[126,31],[146,23]],milk);
        text(142,18,'OH',ink);
      }
      for(let k=0;k<8;k++){
        const on=state.cells?.[k]||state.cells==null&&m.home[k]!=null;
        r(7+k*9,89,8,5,k===beat?paper:on?gold:bark);
      }
    }
    function keysPage(){
      const row=state.steps;
      fade(0,96,[night,plum,ink]);
      panel(7,3,168,77,night);
      for(let k=0;k<8;k++){
        const y=keyY(k);
        r(8,y,166,1,'#ffffff43');text(3,y-2,m.letters[k][0],paper);
        text(180,y-2,m.letters[k][0],paper);
      }
      for(let i=0;i<8;i++){
        const x=keyX(i),k=m.scale.indexOf(row[i]);
        const sel=i===state.sel,playing=beat===i;
        const touch=state.lock&&i===7;
        const col=touch?gray:sel?tan:playing?gold:paper;
        r(x-9,4,19,75,touch?'#21183588':playing?'#fff69f49':sel?'#efa5713e':'#f5ae5620');
        if(sel||playing){r(x-9,4,19,1,col);r(x-9,78,19,1,col);}
        if(k>=0){
          const y=keyY(k);
          if(i&&row[i-1]!=null)line(x-19,keyY(m.scale.indexOf(row[i-1])),x,y,mauve);
          e(x,y,5,4,ink);e(x,y,4,3,col);r(x-2,y-2,3,1,milk);
        }else if(touch){star(x,44,paper);}
        else r(x-3,44,6,1,gray);
        text(x,85,String(i+1),col);
      }
    }
    function toy(){
      windowView(false,true);human('luna',85,48,'down',5);desk(46);
      panel(14,51,155,40,ruby);
      for(let i=0;i<8;i++){
        const x=23+i*18,y=56+(state.tip===i||beat>=0&&state.phrase?.[beat]===m.scale[i]?3:0);
        box(x,y,15,27-i,[rose,rust,gold,mint,sky,blue,iris,mauve][i],ink,milk);
        e(x+7,y+5,2,2,ink);r(x+7,y+4,1,1,paper);
        text(x+7,y+13,m.letters[i][0],i<5?ink:paper);
        if(i===2||i===6){
          const c=i===2?ink:paper;
          r(x+10,y+10,1,6,c);r(x+12,y+9,1,6,c);
          r(x+9,y+11,5,1,c);r(x+9,y+13,5,1,c);
        }
      }
      r(14,88,155,2,plum);
      if(active&&state.phrase?.[beat]!=null)note(113,37-bounce,gold);
    }
    function reel(x,y,rot){
      round(x,y,18,18,ink);e(x,y,16,16,gray);e(x,y,14,14,sky);round(x,y,4,4,ruby);
      for(let i=0;i<3;i++){
        const a=rot+i*2*Math.PI/3;
        e(x+10*Math.sin(a),y+10*Math.cos(a),4,4,night);
      }
    }
    function spools(){
      const v=state.current,goal=state.goal,notes=state.notes;
      panel(-1,-1,186,98,bark);box(5,4,174,88,tan,plum,paper);
      const spin=(v.flip?-1:1)*v.speed*Math.max(0,position)*.84;
      reel(36,27,spin);reel(147,27,spin);
      line(36,45,148,45,plum,2);box(65,9,53,25,plum);box(68,12,47,18,paper);
      text(91,16,v.flip?'BACK':'FORWARD',bark);
      text(91,23,v.speed===.5?'HALF':v.speed===1?'ONE':'TWO',ink);
      for(let u=0;u<6;u++)r(70+u*8,37,6,4,beat>=u?green:rust);
      for(const [j,t] of [goal,v].entries()){
        const top=51+20*j;
        for(let i=0;i<16;i++){
          const x=12+i*10;
          const moment=(i-t.start)*t.speed/2;
          const hit=Number.isInteger(moment)&&moment>=0&&moment<4;
          const base=j?green:night;
          box(x,top,10,17,hit?base:i===n?paper:oak,plum);
          if(j&&i===n)r(x,top,10,2,gold);
          if(hit){
            const v=notes[t.flip?3-moment:moment];
            text(x+5,top+4,m.label(v)[0],paper);
            r(x+2,top+12,5,2,t.flip?rose:mint);
          }
        }
      }
    }
    function radio(){
      windowView(true);desk(61);human('luna',131,78,'left',15);
      box(9,11,93,63,rust,ink,paper);box(13,15,85,21,plum);
      box(15,17,81,17,green,ink,gold);
      for(let k=0;k<26;k++)r(18+3*k,22,1,k%3?4:8,tan);
      const cursor=state.sel??0;
      r(21+cursor*21,18,2,15,paper);box(13,39,57,32,bark);
      for(let j=0;j<7;j++)r(16,42+j*4,50,2,tan);
      for(let y of [46,63]){round(84,y,8,8,plum);r(83,y-4,2,5,paper);}
      for(let k=0;k<4;k++){
        const x=16+40*k,v=state.row[k],key=state.keys[k];
        box(x,74,37,17,m.fits(key,v)?green:ink,cursor===k?gold:bark);
        text(x+18,80,m.chords[key][0].toUpperCase(),paper);
        if((beat>=0?Math.floor(beat/2):cursor)===k)star(x+19,70-bounce,gold);
      }
    }
    function sleeve(){
      windowView(true);desk(61);
      box(9,6,85,85,stops[(state.who||0)%8],ink,paper);
      for(let k=0;k<8;k++){
        const x=18+9*k,top=54-(state.steps[k]??0)*2;
        r(x,top,4,61-top,tan);if(state.steps[k]!=null)note(x,top,k===beat?gold:paper);
      }
      text(50,13,'AFTER THE OH');text(50,68,'HOME',paper,2);
      round(126,49,39,39,ink);
      for(let k=0;k<5;k++){e(126,49,36-k*4,36-k*4,plum);e(126,49,35-k*4,35-k*4,ink);}
      round(126,49,15,15,rose);e(126,49,3,3,plum);
      const angle=Math.max(0,position)*.55;
      for(let k=0;k<2;k++){
        const a=angle+k*Math.PI;line(126+Math.cos(a)*18,49+Math.sin(a)*18,
          126+Math.cos(a)*33,49+Math.sin(a)*33,paper+'80',2);
      }
      line(172,19,158,59,ink,5);line(173,19,159,59,gray,3);panel(155,55,8,11,gold);
    }
    function biscuit(){
      windowView(false,true);human('mei',62,72);human('jason',117,75,'left');desk(68);
      cup(23,87);cup(158,88,rose);
      panel(46,61,94,29,ruby);panel(43,59,100,9,rose);r(47,69,91,3,bark);
      for(let i=0;i<8;i++){
        const x=57+10*i;
        if(state.steps[i]!=null)note(x,83+(i===beat?-bounce:0),i===beat?milk:tan);
      }
    }
    switch(state.view){
      case 'wash':return laundry();
      case 'keys':return keysPage();
      case 'toy':return toy();
      case 'tape':return spools();
      case 'radio':return radio();
      case 'sleeve':return sleeve();
      case 'biscuit':return biscuit();
      case 'stage':{
        const part=Math.max(0,Math.floor((n+(state.offset||0))/8));
        if(!active)return room(4);
        if(part===0)return laundry();
        if(part===3&&state.reel){
          const last=state.current;
          state.current=state.reel;state.goal=state.reel;state.notes=state.source;spools();
          state.current=last;return;
        }
        return room([0,0,1,2,3,4,4,4][part]);
      }
      default:return room(state.chapter||0);
    }
  }
  return {draw,keys,width,height};
})();

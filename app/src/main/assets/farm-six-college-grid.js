/* Eight recordings. The empty reel in the middle isn't a destination until
   the eighth musician has actually finished their part. */
'use strict';
window.FarmSixCollegeGrid=(()=>{
  const slots=['ramya','jason','mei','yhwh',null,'luna','gpt','guest','jarrod'];
  const core=slots.filter(id=>id&&id!=='guest');
  const guests=['kite','jing','judy','susie','mark','brian',...FarmSixGuests.ids];
  const coreRecorded=state=>Array.isArray(state?.tracks)&&core.every(id=>state.tracks.includes(id));
  const recordedAll=state=>coreRecorded(state)&&guests.includes(state.guest)&&state.tracks.includes(state.guest);
  const ink='#10182d',brass='#f5bf69',paper='#fff2ca',ice='#b2d5e0',mint='#96e2c6';
  function hood(d,cx,cy,size){
    const {r,e,f,line}=FarmPlacesArt.kit(d.canvas);
            d.save();d.translate(cx,cy);d.scale(size/44,size/44);
            f([[-16,19],[-13,4],[-18,3],[-8,-18],[0,-21],[11,-16],[18,4],[13,5],[17,19]],'#9891cb');
            f([[-14,18],[-8,-11],[0,-17],[13,-6],[13,18]],'#4d4c84');
            e(0,-2,10,11,ink);r(-6,-3,3,3,brass);r(3,-3,3,3,brass);
            line(-13,8,12,11,brass,2);d.restore();
  }
  function picture(id,t,portrait,drawHero){
            const face=Object.assign(document.createElement('canvas'),{width:48,height:48});
            const ctx=face.getContext('2d');
            if(id==='luna'&&drawHero){
              ctx.imageSmoothingEnabled=false;ctx.scale(2,2);drawHero(ctx,id,12,25,t,{face:'down',look:'plain'});
            }else (portrait||FarmSixArt.portrait)(ctx,id,0,0,t,{look:id==='brian'||id==='judy'?'high':'plain'});
    return face;
  }
  function create({state:s,routes,controls,heading,portrait,drawHero,button,select,leave,canYahweh,fx,outside}){
    const unlocked=()=>coreRecorded(s);
    const held=canYahweh&&!canYahweh();
    const finished=id=>s.tracks.includes(id);
    const sleeve=id=>!!outside?.note?.(id);
    const faces=new Map();
    let lineup,choosing=false,at,boxes=[];
    function page(guest=false,focus=null){
      choosing=guest;
      const eighth=unlocked()&&guests.includes(s.guest)?s.guest:'guest';
      lineup=choosing?guests:slots.map(id=>id==='guest'?eighth:id===null&&recordedAll(s)?'nameless':id);
      at=lineup.indexOf(focus||'nameless');
      if(at<0)at=lineup.findIndex(id=>id&&!finished(id)&&(id!=='yhwh'||!held)&&(id!=='guest'||unlocked()));
      if(at<0)at=lineup.indexOf('yhwh');
      boxes=[];panel();
    }
    function title(id){
      if(id==='guest')return 'Eighth part';
      if(id==='nameless')return 'The Nameless';
      return routes[id].short||routes[id].name;
    }
    function panel(){
      const id=lineup[at],r=routes[id],term=s.books[id]?.term||0;
      const locked=id==='yhwh'&&!finished(id)&&held,unknown=id==='guest'&&!unlocked();
      const hint=locked?'Find the ten books in the churches. Start in Austin. Your recordings will wait here.':
        unknown?'Finish all seven parts, then choose who plays the eighth.':
        id==='nameless'?'There’s another voice on the tape. Nobody was singing.':
        id==='guest'?'There’s room for one more. Whose part do you want to hear?':
        (r.full||r.name)+'   ·   '+r.major;
      heading(choosing?'The eighth':'The band',choosing?(at+1)+' / '+guests.length+' · Choose one':s.tracks.length+' / 8 recordings');
      controls.replaceChildren();controls.scrollTop=0;
      controls.dataset.college=choosing?'guests':'choose';
      controls.dataset.selected=id;
      const add=(tag,label)=>{const e=document.createElement(tag);e.textContent=label;controls.append(e);return e;};
      if(r&&!locked){
        const year=r.start?r.start+(finished(id)?r.terms?.length||4:term):null;
        add('h3',(id==='mei'&&term>1?'UC Santa Barbara':r.school)+(year?'   ·   '+year:''));
      }else add('h3',title(id));
      add('p',hint);
      const nav=add('div','');nav.className='six-row';
      nav.style.display='grid';nav.style.gridTemplateColumns='44px minmax(0,1fr) 44px';
      function arrow(label,dir){
        const b=button(nav,label,()=>move(dir));
        b.setAttribute('aria-label',dir<0?'Previous musician':'Next musician');
      }
      arrow('‹',-1);
      const label=locked?'Save & leave':unknown?'Locked':finished(id)?sleeve(id)?'Read sleeve':r.track+' recorded':
        id==='nameless'?'Listen':id==='guest'?'Choose the eighth':
        (choosing?'Choose ':s.books[id]?'Resume ':'Play as ')+title(id);
      const main=button(nav,label,accept,'six-primary');
      main.dataset.route=id;main.disabled=unknown||finished(id)&&!sleeve(id);
      main.style.padding='5px';
      arrow('›',1);
      const back=button(controls,choosing?'Back to the band':'Save & leave',choosing?()=>page(false,'guest'):leave);
      if(locked)back.hidden=true;
      if(choosing){
        const pages=add('div','');pages.className='six-row';
        for(let i=0;i<guests.length;i+=6){
          const tab=button(pages,(i+1)+'–'+Math.min(i+6,guests.length),()=>point(i));
          tab.dataset.guestPage=i/6;tab.setAttribute('aria-pressed',String(at>=i&&at<i+6));
          tab.style.cssText='min-width:0;flex:1;padding:5px 1px';
        }
      }
    }
    function accept(){
      const id=lineup[at];
      if(!id||finished(id)&&!sleeve(id))return;
      if(id==='yhwh'&&held&&!finished(id))return leave();
      if(id==='guest'){if(unlocked())page(true);return;}
      select(id);
    }
    function point(i){
      if(i===at||!lineup[i])return;
      at=i;fx('click');panel();
    }
    function move(dir){
      let i=at;
      do{i=(i+dir+lineup.length)%lineup.length;}while(!lineup[i]);
      point(i);
    }
    function input(key){
      if(key==='back'){
        if(choosing)page(false,'guest');else leave();
      }else if(key==='ok')accept();
      else move(({up:-3,left:-1,down:3,right:1})[key]||1);
      return true;
    }
    function tap(x,y){
      const i=boxes.findIndex(b=>b&&x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
      // Inspecting a guest portrait must not lock the last place or
      // accidentally leave the cartridge when the church door is locked.
      if(i!==at){if(i>=0)point(i);return;}
      if(!choosing&&!(lineup[i]==='yhwh'&&held&&!finished('yhwh')))accept();
    }
    function draw(d,t){
      const {width:W,height:H,sixLeft=0}=d.canvas;
      const {r,e,box,line,f}=FarmPlacesArt.kit(d.canvas);
      const first=choosing?6*Math.floor(at/6):0;
      boxes=[];
      const top=(216-H)/2,rows=choosing?2:3,w=Math.min(110,Math.floor((W-20)/3)),
        h=Math.min(124,Math.floor((H-10)/rows)),px=Math.floor(176-1.5*w),py=Math.floor(108-rows*h/2);
      d.save();d.imageSmoothingEnabled=false;
      r(-sixLeft,top,W,H,ink);
      for(let n=0;n<65;n++){
        const a=n*8+Math.floor(t/1.8);
        r(-sixLeft+(n*137)%W,top+(n*93)%H,1,1,a%11?'#3e5567':paper);
      }
      for(let j=0;j<3;j++){
        const x=px+(j+.5)*w,y=py+(j+.5)*h;
        line(x,py+8,x,py+rows*h-8,'#566073',4);
        if(j<rows)line(px+5,y,px+3*w-5,y,'#566073',4);
      }
      const label=(str,x,y,c,size,width)=>{
        d.textAlign='center';d.font=size+'px "Ancestral Pixel",monospace';d.fillStyle=c;d.fillText(str,x,y,width);
      };
      // The compact viewport fits just the sleeve. Use the extra height
      // on phones to show the selected track and its recording dates.
      if(py-top>=48){
        const id=lineup[at],song=routes[id],begin=song?.start;
        const title=song?song.track:id==='guest'?'Side B':'The last track';
        const end=begin?begin+(song.terms?.length||4):null;
        const detail=begin?begin+'   –   '+end:song?.void?'The End of Education':song?'Undated tape':
          id==='guest'?'Choose one of '+guests.length:'No date on the label';
        const baseline=Math.floor((py+top)/2);
        for(let i=0;i<19;i++){
          const y=2*Math.round(3+2*Math.sin(i*3+t*2.1)+2*Math.sin(i+t*3));
          for(const x of [38+i*4,312-i*4])r(x,baseline-y,2,2*y+1,i%3?'#406583':mint);
        }
        label(title,176,baseline+6,brass,24,115);
        const foot=216-baseline;
        for(const x of [39,240]){
          line(x,foot,x+73,foot,'#466985',1);
          e(x+36,foot,3,3,mint);
        }
        label(detail,176,foot+5,ice,18,122);
      }
      for(let i=first;i<Math.min(lineup.length,first+rows*3);i++){
        const id=lineup[i],x=px+i%3*w,y=py+Math.floor((i-first)/3)*h,cx=Math.round(x+w/2),cy=Math.round(y+h/2);
        if(!id){
          boxes[i]=null;
          e(cx,cy,22,22,'#384254');e(cx,cy,20,20,ink);
          for(let j=0;j<8;j++){
            const a=j*Math.PI/4+t/6;
            e(cx+14*Math.cos(a),cy+14*Math.sin(a),3,3,j<s.tracks.length?mint:'#424c5c');
          }
          e(cx,cy,5,5,'#415265');e(cx,cy,2,2,ink);
          continue;
        }
        boxes[i]={x,y,w,h};
        const lit=at===i,done=finished(id);
        const c=lit?brass:done?mint:'#7091aa';
        box(x+2,y+2,w-4,h-4,lit?'#785240':'#20314c',ink,c);
        box(x+5,y+5,w-10,h-10,lit?'#433451':done?'#183c45':'#1a273e',c,lit?paper:'#3b5166');
        const size=Math.min(70,h-22),fy=y+Math.floor((h-15-size)/2);
        if(id==='guest'||id==='nameless'){
          if(id==='guest')label('?',cx,fy+size*.77,c,Math.round(size*.86),w-28);
          else{
            hood(d,cx,fy+size*.52,size);
          }
        }else{
          let face=faces.get(id);
          if(!face){
            face=picture(id,t,portrait,drawHero);
            faces.set(id,face);
          }
          d.drawImage(face,cx-Math.floor(size/2),fy,size,size);
        }
        r(x+6,y+h-21,w-12,15,lit?brass:'#101b30');
        label(title(id),cx,y+h-9,lit?ink:done?mint:paper,16,w-16);
        if(done){
          e(x+w-13,y+14,8,8,ink);line(x+w-18,y+14,x+w-14,y+18,mint,2);line(x+w-14,y+18,x+w-8,y+10,mint,2);
        }else if((id==='guest'&&!unlocked())||(id==='yhwh'&&held)){
          e(x+w-14,y+13,5,6,ice);e(x+w-14,y+13,3,4,ink);
          box(x+w-20,y+12,12,10,brass,ink,paper);r(x+w-15,y+15,2,4,ink);
        }
      }
      d.restore();
    }
    return {page,draw,input,tap};
  }
  return {create,core,guests,recordedAll,picture,hood};
})();

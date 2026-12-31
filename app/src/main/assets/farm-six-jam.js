/* The school demonstration and the game on the sofa use the same controls.
   Keep the five old numeric pad codes so a saved pattern still works backstage. */
'use strict';
window.FarmSixJam=(()=>{
  const moves=['Step','Duck','Jump','Back','Wait'],codes=[52,55,57,59,62];
  const ink='#18162b',mint='#61eacc',paper='#fff3cf',gold='#ffcc6b',red='#f26b5a';
  function start({controls,button,fx,done,stage=false}){
    const hint=document.createElement('p');hint.setAttribute('role','status');controls.append(hint);
    const row=type=>{const r=document.createElement('div');r.className='six-door-'+type;controls.append(r);return r;};
    const pad=row('moves'),tools=row('tools'),keys=moves.map((name,i)=>{
      const b=button(pad,name,()=>move(i));b.dataset.doorMove=i;return b;
    });
    let pos=0,shown=0,cursor=0,last=null,timer=0,action=4,closed=false,history=[],best=null;
    const reset=button(tools,'Start over',()=>{pos=shown=timer=0;action=4;history=[];best=null;refresh();});
    const end=button(tools,stage?'Rest my case':'Pass the controller',()=>{
      if(closed)return;
      stop();done(best);
    });
    end.dataset.doorDone='';end.className='six-primary';
    const menu=[...keys,reset,end];
    function refresh(){
      hint.textContent=pos===4?'Jarrod   ·   See? Zero rings. I called you.':
        pos===3?'Jason   ·   All seven digits. Now pick up.':
        action===1?'Jarrod   ·   The defense is crouching.':
        action===2?'Jason   ·   Objection. You can’t jump in a cutscene.':
        pos===2?'Jason   ·   Dude. That’s six digits already.':
        action===3?'Jarrod   ·   The witness is getting farther away.':
        'Jarrod   ·   Step over to the kitchen phone. Tell me if you hear it ring.';
    }
    function move(i){
      if(closed)return;
      if(i===0)pos=Math.min(4,pos+1);
      if(i===3)pos=Math.max(0,pos-1);
      timer=.46;action=cursor=i;
      history.push(codes[i]);if(history.length>4)history.shift();
      if(history.length===4)best=[...history];
      fx(i===0&&pos===4?'receiver':i===0||i===3?'step':'click');refresh();
    }
    function input(key){
      if(closed)return false;
      if(key==='back')end.click();
      else if(key==='ok')menu[cursor].click();
      else{
        if(key==='down'&&cursor<5)cursor=cursor<2?5:6;
        if(key==='up'&&cursor>=5)cursor=cursor===6?3:0;
        if(key==='left'||key==='right'){
          const start=cursor<5?0:5,n=cursor<5?5:2;
          cursor=start+(cursor-start+n+(key==='right'?1:-1))%n;
        }
        menu[cursor].focus();
      }
      return true;
    }
    function stop(){closed=true;}
    function draw(d,t,playing=true){
      if(closed)return;
      const dt=playing&&last!=null?Math.min(.1,Math.max(0,t-last)):0;last=t;
      timer=Math.max(0,timer-dt);
      const approach=(a,b,speed)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),speed*dt);
      shown=approach(shown,pos,5);
      const art=FarmPlacesArt.kit(d.canvas),{r,e,box,line,text}=art;
      FarmSixPlaces.arena(d,stage?2:5,t);
      r(0,0,352,216,'#100d21b8');
      box(7,5,338,206,'#3e3457',ink,'#b98873');
      box(12,10,328,196,'#292344',ink,'#bd8f87');
      for(let i=0;i<9;i++)r(13,14+i*14,326,1,'#352c52');
      for(let i=0;i<7;i++)r(14,133+6*i,324,5,i%2?'#8f604e':'#805349');
      box(65,16,222,24,ink,'#bb7758',gold);
      text(176,23,stage?'EXHIBIT A    ZERO RINGS':'ZERO RINGS    PLAYER TWO',gold,2);
      const connected=shown===4;
      // There was no caller ID. Both players see their own end of the line.
      r(114,47,3,125,ink);r(115,47,1,125,'#b98873');
      text(65,52,'JASON',gold,2);text(226,52,'JARROD',mint,2);
      for(const x of [40,302]){
        for(const u of [x-24,x+18])box(u,127,7,30,'#b98665',ink);
        box(x-30,123,60,10,'#905353',ink,gold);
        FarmSixPlaces.kitchenPhone(art,x,123,x===40||connected);
      }
      const dialed=Math.min(7,2+Math.floor(shown*2));
      for(let i=0;i<7;i++)r(32+i*10,71,7,4,i<dialed?gold:ink);
      for(let i=0;i<4;i++)r(179+i*25,71,21,4,i<Math.floor(shown)?mint:ink);
      const jump=action===2?Math.round(25*Math.sin(timer*Math.PI/.46)):0;
      const jarX=Math.round(145+shown*27);
      for(const [id,x,y,face,pose] of [['jason',86,157,'left','idle'],
        ['jarrod',jarX,157-jump,action===3?'left':'right',action===1&&timer?'guard':pos!==shown?'walk':'idle']]){
        e(x,158,18,4,'#15112499');
        d.save();d.translate(x,y);d.scale(2,2);
        FarmSixArt.draw(d,id,0,0,t,{face,pose,look:stage?'teen':'plain'});
        d.restore();
      }
      function handset(x,y,dir){
        const edge=dir>0?282:60;
        line(x,y+9,x,y+21,ink,2);
        line(x,y+21,edge,118,ink,2);
        box(x-3,y-11,7,22,red,ink,'#ff9987');
        for(const v of [y-13,y+5])box(x-4-dir*2,v,9,9,red,ink,paper);
      }
      handset(69,111,-1);
      if(connected)handset(jarX+17,111-jump,1);
      box(19,178,314,22,ink,ink,mint);
      text(176,185,connected?'CONNECTED   0 RINGS':dialed===7?'PICK UP BEFORE IT RINGS':'DIALING',connected?mint:paper,2);
    }
    refresh();return {draw,input,stop};
  }
  return {start};
})();

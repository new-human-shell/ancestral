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
    let pos=0,shown=0,cursor=0,last=null,timer=0,open=0,action=4,closed=false,history=[],best=null;
    const reset=button(tools,'Start over',()=>{pos=shown=open=timer=0;action=4;history=[];best=null;refresh();});
    const end=button(tools,stage?'Rest my case':'Pass the controller',()=>{
      if(closed)return;
      stop();done(best);
    });
    end.dataset.doorDone='';end.className='six-primary';
    const menu=[...keys,reset,end];
    function refresh(){
      hint.textContent=pos===4?'Jason   ·   For the record, it closed on his ass by itself.':
        pos===3?'Jarrod   ·   That’s one door I’ve opened.':
        action===1?'Jarrod   ·   The defense is crouching.':
        action===2?'Jason   ·   Objection. You can’t jump in a cutscene.':
        pos===2?'Jason   ·   You’re standing in front of it. That’s all you did.':
        action===3?'Jarrod   ·   The witness is getting farther away.':
        'Jarrod   ·   Watch. I can do it with both hands in my pockets.';
    }
    function move(i){
      if(closed)return;
      if(i===0)pos=Math.min(4,pos+1);
      if(i===3)pos=Math.max(0,pos-1);
      timer=.46;action=cursor=i;
      history.push(codes[i]);if(history.length>4)history.shift();
      if(history.length===4)best=[...history];
      fx(i===0||i===3?'step':'click');refresh();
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
      open=approach(open,shown>1.45&&shown<3.6?1:0,3.4);
      const {r,e,box,line,text,f}=FarmPlacesArt.kit(d.canvas);
      FarmSixPlaces.arena(d,stage?2:5,t);
      r(0,0,352,216,'#100d21b8');
      box(7,5,338,206,'#3e3457',ink,'#b98873');
      box(12,10,328,196,'#292344',ink,'#bd8f87');
      for(let i=0;i<9;i++)r(13,14+i*14,326,1,'#352c52');
      for(let i=0;i<7;i++)r(14,133+6*i,324,5,i%2?'#8f604e':'#805349');
      box(65,16,222,24,ink,'#bb7758',gold);
      text(176,23,stage?'EXHIBIT A    THE DOOR':'THE DOOR    PLAYER TWO',gold,2);
      box(184,47,106,102,'#734b56',ink,gold);
      box(191,56,92,90,ink,'#b0e5ee');
      // Supermarket shelves behind the two moving panes of glass.
      for(const y of [77,94,111,128]){
        for(let x=195;x<279;x+=8){
          const h=5+(x*y)%8;
          r(x,y-h,6,h,[red,'#619ac4',gold,mint][(x/8+y|0)%4]);r(x+1,y-h+1,3,2,paper);
        }
        r(193,y,88,2,'#a4b9d7');
      }
      d.save();d.beginPath();d.rect(192,57,90,88);d.clip();
      for(const side of [-1,1]){
        const x=237+(side<0?-45:0)+side*Math.round(open*44);
        box(x,57,45,88,'#3f789fea',ink,'#b1dcd9');
        r(x+3,99,39,5,'#253952');r(x+3,99,39,1,paper);
        for(const offset of [14,23])line(x+offset,65,x+offset-10,91,'#82b0ce',3);
        r(x+22,102,side*8,1,gold);f([[x+22+side*10,102],[x+22+side*5,99],[x+22+side*5,105]],gold);
      }
      d.restore();box(225,48,24,7,ink,ink);
      r(234,50,6,3,open?mint:red);
      box(163,149,113,10,'#3f3849',ink,open?mint:'#ba9058');
      for(let x=170;x<271;x+=8)r(x,151,2,5,'#747782');
      const jump=action===2?Math.round(25*Math.sin(timer*Math.PI/.46)):0;
      const jarX=Math.round(96+shown*52);
      for(const [id,x,y,face,pose] of [['jason',43,157,'right','idle'],
        ['jarrod',jarX,157-jump,action===3?'left':'right',action===1&&timer?'guard':pos!==shown?'walk':'idle']]){
        e(x,158,18,4,'#15112499');
        d.save();d.translate(x,y);d.scale(2,2);
        FarmSixArt.draw(d,id,0,0,t,{face,pose,look:stage?'teen':'plain'});
        d.restore();
      }
      box(19,178,314,22,ink,ink,mint);
      text(176,185,pos===4?'CASE DISMISSED':open?'DOOR OPEN':'DOOR CLOSED',open?mint:paper,2);
    }
    refresh();return {draw,input,stop};
  }
  return {start};
})();

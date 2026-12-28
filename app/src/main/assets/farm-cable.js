/* A ridiculous little plant nursery inside the laptop. All it ever installs
   is a shortcut in this player's game. It never talks to a USB device. */
'use strict';
window.FarmCable=(()=>{
  const {get,set,event,show,scene,text,canvas}=FarmPage;
  const leave=['Unplug',()=>closeModal(),'leave'];
  const plugged=()=>FarmVoid.plugged()&&!FarmLife.visiting;
  function start(){
    if(!plugged())return;
    if(get('phoneRooted')===true)return scene('Found one mobile phone','A tiny leaf sticks out of the charging port.',[
      ['Open Terminal',()=>FarmTTY.open(start,true),'phone-terminal'],leave]);
    scene('Found one mobile phone','The laptop asks what you’d like to do with it.',[
      ['Charge it',()=>scene('100%','It was at 100% when you plugged it in.',[['Try something else',start],leave]),'charge'],
      ['Give it root',()=>puzzle([0,3,2]),'root'],leave]);
  }
  // The sockets form a staircase. The signal stops at the first open end.
  // Ends are N E S W. Every tap rotates one piece by one quarter turn.
  function puzzle(turns){
    if(!plugged())return;
    const route=[2,0,1],xy=[[35,28],[35,62],[69,62]];
    const root=show('Root nursery',canvas(126,94,'A cable winds down from a laptop and across to a phone.')+
      text('“Of course it needs a root. How else would the family tree grow?”'),[
        ...turns.map((_,i)=>['Turn '+['the top bend','the lower bend','the last piece'][i],()=>turn(i),'turn'+i])
      ],'nursery');
    const panel=root.querySelector('canvas'),d=panel.getContext('2d'),p=FarmArt.brush(d);
    panel.classList.add('root-wire');
    function render(){
      p.rect(0,0,126,94,'#293838');
      for(let i=4;i<126;i+=6)for(let j=4;j<94;j+=6)p.rect(i,j,1,1,'#435956');
      function wire(x,y,x2,y2,on){
        const a=Math.min(x,x2),b=Math.min(y,y2),w=Math.abs(x2-x),h=Math.abs(y2-y);
        p.rect(a-3,b-3,w+7,h+7,'#1f2526');
        p.rect(a-2,b-2,w+5,h+5,on?'#aaca5b':'#c27c47');
        p.rect(a-1,b-1,w+2,h+2,on?'#fff092':'#ffbd76');
      }
      wire(15,28,35,28,true);wire(35,28,35,62,false);wire(35,62,69,62,false);wire(69,62,97,62,false);
      p.rect(3,18,17,15,'#ad946d');p.rect(5,20,13,10,'#172b37');p.rect(9,23,3,3,'#80c882');p.rect(2,33,19,3,'#ffdd8f');
      const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
      let on=true;
      for(let i=0;i<3;i++){
        const [x,y]=xy[i];
        p.rect(x-11,y-11,23,23,'#1d272b');p.rect(x-10,y-10,21,21,'#52686a');p.rect(x-9,y-9,19,19,'#334950');
        for(let j=0;j<2;j++){
          const [dx,dy]=dirs[(turns[i]+j*(i===2?2:1))%4];
          wire(x,y,x+dx*10,y+dy*10,on&&turns[i]===route[i]);
        }
        on=on&&turns[i]===route[i];
        if(on)wire(x,y,xy[i+1]?.[0]??97,xy[i+1]?.[1]??62,true);
        p.rect(x-2,y-2,5,5,on?'#ffffbd':'#c78253');
        p.rect(x-1,y-1,3,3,'#473b31');
      }
      p.rect(95,45,22,35,'#161f28');p.rect(97,47,18,31,'#baa27f');p.rect(98,50,16,23,on?'#496c3e':'#203545');
      p.rect(104,75,4,2,'#604830');
      if(on){p.rect(105,56,2,12,'#ffda79');p.rect(100,55,5,4,'#beec6b');p.rect(107,53,5,5,'#88ce65');}
      else {p.rect(105,55,2,7,'#777f72');p.rect(105,64,2,2,'#777f72');}
      return on;
    }
    function turn(i){
      if(!plugged()||!root.isConnected||!modal.open||root.dataset.complete)return;
      turns[i]=(turns[i]+1)%(i===2?2:4);
      if(!render())return;
      root.dataset.complete='yes';
      root.querySelectorAll('button').forEach(b=>b.disabled=true);
      set('phoneRooted',true);event('rooted','Grew a root in the charging port.');
      setTimeout(()=>{
        if(!root.isConnected||!modal.open)return;
        scene('Rooted','A leaf unfolds in the charging port. There’s a new square on your phone.',[
          ['Open Terminal',()=>FarmTTY.open(start,true),'phone-terminal'],leave]);
      },420);
    }
    panel.onclick=e=>{
      const b=panel.getBoundingClientRect(),x=126*(e.clientX-b.left)/b.width,y=94*(e.clientY-b.top)/b.height;
      const slot=xy.findIndex(([a,b])=>Math.max(Math.abs(x-a),Math.abs(y-b))<16);
      if(slot>=0)turn(slot);
    };
    render();
  }
  return {start};
})();

/* The riverfront and college towns share this encounter. Changes to a
   character's clothes live in the active game, never in a contact card. */
'use strict';
window.FarmSixChange=(()=>{
  const {round,sin}=Math,ink='#201c35',cream='#fff1c1',sea='#4791a2',steel='#8cb7c2';
  const sheets=[];
  const voices=['Brother, can you spare a nickel?', 'Comrade, can you spare a dime?'];
  function draw(d,x,y,t,cart=false,face='left'){
    const index=cart?1:0;
    const body=sheets[index]??=FarmSprites.create({...AvatarMaker.preset(0,'Male'),skin:cart?'#de996b':'#b17048',
      hair:cart?3:6,hairColor:cart?'#76717b':'#4b3134',hat:cart?0:1,glasses:0,facial:cart?4:2,
      shirt:cart?7:5,shirtColor:cart?'#517b7b':'#ba6c40',pantsColor:'#484461',shoeColor:'#4b3130'},0,cart?55:42);
    const {r,e,line,box}=FarmPlacesArt.kit(d.canvas);
    d.save();d.translate(round(x),round(y));if(face==='right')d.scale(-1,1);
    e(0,0,9,2,'#1a163444');
    d.drawImage(body.frame('left',[0,1,0,2][Math.floor(t*3.3)%4]),-12,-31);
    if(cart){
      const u=round(sin(t*4));
      for(const a of [-23,-11]){e(a,0,2,2,ink);r(a,0,1,1,cream);}
      line(-26,-2,-9,-2,ink,2);line(-9,-2,-7,-13,steel,2);
      line(-8,-13,-4,-13,ink,2);r(-7,-14,4,1,'#e66850');
      e(-17,-10,7,6,'#925139');box(-23,-16,7,7,'#d2b576',ink,cream);
      r(-16,-16+u,4,8,sea);
      line(-26,-13,-24,-5,ink,2);line(-24,-5,-10,-5,ink,2);
      for(let a=-24;a<=-12;a+=3)r(a,-12,1,7,steel);
      r(-27,-13,19,2,ink);r(-26,-13,17,1,cream);r(-25,-9,16,1,steel);
    }else{
      r(-10,-14,6,2,'#995a3a');box(-13,-16,5,6,sea,ink,cream);
    }
    d.restore();
  }
  function editor(host,look,done,fight,index=0){
    const copy={...look},draft={},line=document.createElement('div');
    line.className='street-look';
    const words=document.createElement('p');words.textContent=voices[index%2];
    const preview=Object.assign(document.createElement('canvas'),{width:32,height:36});
    preview.setAttribute('aria-label','Outfit preview');
    const panel=document.createElement('div');
    const actions=document.createElement('div');
    const btn=(parent,text,action,id)=>{
      const el=document.createElement('button');el.type='button';el.dataset.change=id;
      el.textContent=text;el.onclick=action;parent.append(el);return el;
    };
    const tones=['#496dac','#29776b','#ab4a44','#d89a3d','#6d427e','#33394b','#d5d2ac'];
    function render(){
      const ctx=preview.getContext('2d');
      ctx.clearRect(0,0,32,36);ctx.drawImage(FarmSprites.create(copy,0,copy.visualAge||22).frame('down',0),4,3);
    }
    for(const [key,label] of [['shirtColor','Shirt'],['pantsColor','Pants']]){
      const b=btn(panel,label,()=>{
        copy[key]=tones[(tones.indexOf(copy[key])+1)%tones.length];
        if(copy[key]===look[key])delete draft[key];else draft[key]=copy[key];
        b.style.setProperty('--cloth',copy[key]);render();
      },key);
      b.style.setProperty('--cloth',look[key]||tones[0]);
    }
    btn(actions,'Wear',()=>done(Object.keys(draft).length?draft:null),'wear');
    btn(actions,'Walk away',()=>done(null),'leave');
    if(fight)btn(actions,'Fight',fight,'fight');
    line.append(preview,panel);host.append(words,line,actions);actions.className='street-buttons';
    render();
  }
  const spot=new WeakMap();
  function step({area,map,player,clock,distance,groundClear,profile}){
    if(!map||!['crossroads','food-downtown','food-riverwalk','cfcc'].includes(area))return;
    let folk=spot.get(map);
    if(!folk){
      const city=area==='crossroads'?FarmTowns.here().id:area;
      const anchor=area==='cfcc'?{x:194,y:270}:area==='food-downtown'||area==='food-riverwalk'?{x:348,y:227}:map.spawn;
      const away=FarmLife.get('streetGone',{});
      folk=[];
      for(const side of [-1,1]){
        const key=city+(side<0?'.west':'.east');
        if(away[key])continue;
        for(const dy of [9,0,20,-17,34,-32]){
          const y=anchor.y+dy,x=round(anchor.x+side*93);
          if(!groundClear(x,y,39,6)||map.targets.some(u=>Math.abs(x-u.x)<46&&Math.abs(y-u.y)<20))continue;
          folk.push({key,base:x,x,y,cart:side===1});break;
        }
      }
      spot.set(map,folk);
    }
    for(const f of folk){
      const phase=clock*.27+(f.cart?1.3:0);
      f.x=round(f.base+19*sin(phase));f.face=Math.cos(phase)>0?'right':'left';
      const gap=Math.hypot(player.x-f.x,player.y-f.y);
      if(gap>32)f.busy=false;
      if(!distance||gap>13||f.busy||modal.open)continue;
      f.busy=true;FarmGame.releaseControls();
      showModal('Appearance','life','<div class="street-editor"></div>',()=>{});
      const host=modal.querySelector('.street-editor');
      editor(host,{...appearanceFor(profile),...FarmLife.get('streetLook',{})},draft=>{
        if(draft){
          FarmLife.set('streetLook',{...FarmLife.get('streetLook',{}),...draft});
          FarmLife.set('streetGone',{...FarmLife.get('streetGone',{}),[f.key]:true});
          folk.splice(folk.indexOf(f),1);
        }
        closeModal();
      },()=>{closeModal();FarmSixQuest.open('street');},Number(f.cart));
      return;
    }
  }
  function paint(d,map,t,sprites){
    for(const q of spot.get(map)||[])sprites.push({y:q.y,draw:()=>draw(d,q.x,q.y,t,q.cart,q.face)});
  }
  function dress(profile){
    const outfit=FarmLife.get('streetLook',null);
    return outfit?{...profile,streetTint:outfit.shirtColor+'-'+outfit.pantsColor,
      appearance:{...profile.appearance,...outfit}}:profile;
  }
  return {draw,editor,step,paint,dress};
})();

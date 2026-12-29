/* Two employees in the Neon Gallery. The old store key stays on map pins. */
'use strict';
window.FarmBoutique=(()=>{
  const ink='#271b30',brass='#ffc985',white='#fff1d9',teal='#356260',blush='#e998ae';
  const portrait=new Image();
  const ready=()=>portrait.naturalWidth>0;
  function staff(local){
    if(!portrait.getAttribute('src'))portrait.src='art/sweeper.png';
    return [
      {...local('food-pink-shop','Leslie',48,'Male',6,{hair:3,hairColor:'#402647',hat:0,
        glasses:2,facial:0,shirtColor:teal,pantsColor:ink}),boutique:'manager'},
      {...local('gallery-sweeper','JE',42,'Male',2,{hair:3,hairColor:'#9c4c32',hat:0,
        glasses:0,facial:2,shirtColor:'#465165',pantsColor:ink}),boutique:'sweeper'}
    ].map(p=>({...p,mall:true,store:'pink'}));
  }
  // The cut runs directly through the lips. Keep the chin and collar still,
  // and rotate the entire upper piece around the left corner of the mouth.
  function head(d,cx,y,size,open){
    const x=cx-size/2,s=portrait.naturalWidth,cut=Math.round(.735*s),lip=y+size*cut/s;
    d.save();
    d.imageSmoothingEnabled=true;
    if(!open)d.drawImage(portrait,x,y,size,size);
    else{
      d.fillStyle='#421d2e';
      d.beginPath();d.ellipse(cx,lip-size*.025*open,size*.18,size*.055*open,0,0,Math.PI*2);d.fill();
      d.drawImage(portrait,0,cut,s,s-cut,x,lip,size,y+size-lip);
      d.translate(x+size*.20,lip);
      d.rotate(-.20*open);
      d.drawImage(portrait,0,0,s,cut,-.20*size,y-lip,size,lip-y);
    }
    d.restore();
  }
  function sprite(d,p,actor,src,x,y,clock){
    const {person}=actor,dir=actor.face==='left'?-1:1;
    if(ready()){
      d.drawImage(src,0,15,24,17,x-12,y-16,24,17);
      head(d,x,y-35,21,person.flap||0);
    }else d.drawImage(src,x-12,y-31,24,32);
    p.rect(x+1,y-14,5,3,white);p.rect(x+2,y-13,3,1,ink);
    const stroke=actor.fleeing?0:Math.sin(clock*5)*4;
    const tip=x+dir*(11+stroke);
    for(let j=0;j<21;j++)p.rect(x+dir*(4+j*(7+stroke)/20),y-20+j,2,2,'#75412f');
    p.rect(x+dir*7,y-12,3,3,'#f8c3a4');
    p.rect(tip-4,y-2,11,4,ink);p.rect(tip-3,y-1,9,3,'#d7a758');
    for(let i=-3;i<=5;i+=2)p.rect(tip+i,y,1,2,brass);
    if(actor.fleeing){
      p.rect(x+9,y-27,1,2,white);p.rect(x+9,y-25,2,2,'#8ed8ec');
    }
  }
  const points=[{x:88,y:154},{x:194,y:157},{x:192,y:189},{x:83,y:186}];
  function step(a,{player,clock,dt,dist,pathTo,travel,animate}){
    if(a.person.boutique!=='sweeper')return false;
    if(a.person.retreat){
      a.person.retreat=false;a.fleeing=true;a.pause=0;a.path=null;
      // Pick a far end of the aisle, even when the visitor intercepts him
      // midway through his normal round.
      a.stop=points.reduce((best,p,i)=>dist(p,player)>dist(points[best],player)?i:best,0);
    }
    if(a.person.talking||clock<a.pause){animate(a,0);return true;}
    const goal=points[a.stop||0],next=a.path?.[0]||goal;
    const moved=travel(a,next.x,next.y,dt*(a.fleeing?8:13));
    animate(a,moved);
    if(a.path?.length&&dist(a,next)<1)a.path.shift();
    if(dist(a,goal)<1){
      a.pause=clock+(a.fleeing?6:3);a.fleeing=false;a.face='down';
      a.path=null;a.stop=((a.stop||0)+1)%points.length;
    }else if(!moved&&clock>=(a.retry||0)){
      a.path=pathTo(goal,null,a);a.retry=clock+1;
      if(!a.path?.length)a.stop=((a.stop||0)+1)%points.length;
    }
    return true;
  }
  function badge(d){
    d.save();d.translate(122,90);d.rotate(-.10);
    d.fillStyle=ink;d.fillRect(-1,-1,34,20);d.fillStyle=white;d.fillRect(0,0,32,18);
    d.lineWidth=1.35;d.lineCap='round';d.strokeStyle='#55213f';d.beginPath();
    d.moveTo(4,7);d.bezierCurveTo(2,4,16,1,15,4);
    d.bezierCurveTo(14,12,5,20,4,14);d.bezierCurveTo(4,11,16,11,19,8);
    d.bezierCurveTo(28,6,28,1,22,3);d.bezierCurveTo(17,4,15,10,22,8);
    d.bezierCurveTo(10,11,16,19,28,11);d.stroke();d.restore();
  }
  function closeUp(a,n,flap){
    const {d,r,f,box,e,line}=a;
    r(0,0,200,116,blush);
    for(let i=0;i<200;i+=20)r(i,0,9,116,'#f6c2c1');
    for(const x of [-5,155]){
      box(x,11,50,94,ink,'#502544',brass);
      for(let j=0;j<3;j++){
        const y=36+29*j;
        box(x+7,y-13,35,13,j===1?teal:blush,ink,brass);
        r(x+3,y,45,3,brass);r(x+22,y-15,5,15,white);
        e(x+20,y-15,5,3,white);e(x+28,y-15,5,3,white);e(x+24,y-14,2,2,brass);
      }
    }
    r(0,106,200,10,ink);
    f([[37,116],[46,95],[82,79],[118,79],[155,94],[165,116]],ink);
    f([[40,116],[48,96],[84,80],[116,80],[153,96],[162,116]],'#45556b');
    f([[72,86],[100,105],[128,86],[111,79],[87,79]],white);
    f([[82,82],[100,96],[118,82]],'#d58d6d');
    line(100,104,100,115,ink,2);
    line(52,37,66,117,ink,6);line(53,37,67,117,'#b77947',4);line(53,37,67,117,brass);
    badge(d);
    if(ready())head(d,100+(n<0||n>=32?0:Math.sin(n*.43)*1.4),6,84,flap);
    else {e(100,48,28,37,'#f1be90');for(const x of [90,110])e(x,45,3,4,ink);e(100,65,20,4,ink);}
    if(n>=0&&n<32){
      const y=37+n%17;
      f([[138,y],[141,y+7],[136,y+7]],'#a3eafa');e(138,y+7,2,2,'#78cee4');r(138,y+4,1,3,white);
    }
  }
  const done=['Step away',()=>closeModal(),'done'];
  function meet(person,shop){
    if(person.boutique==='manager')return FarmPage.scene('Leslie',
      'I had to order a second sign just to finish the first one.',[['Browse',shop,'browse'],done]);
    const {show,text,canvas,animate}=FarmPage;
    function talk(reply){
      const root=show('JE',canvas(200,116,'A nervous man with a stick-on moustache and a handwritten JE badge')+
        text(reply?'“It’s the French word for ‘moi’.”':'One end of his moustache is coming unstuck. His name tag says JE in cursive.'),
        reply?[done]:[['What does JE stand for?',()=>talk(true),'ask-je'],done]);
      const a=FarmPlacesArt.kit(root.querySelector('canvas'));
      if(!reply){closeUp(a,-1,0);if(!ready())portrait.addEventListener('load',()=>closeUp(a,-1,0),{once:true});return;}
      const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
      const beats=[0,0,.5,1,.3,0,0,.6,1,.6,.1,0,.6,.9,.2,0,0,.4,.8,.1,0,0,0,.4,.9,1,.7,.25,0];
      person.talking=true;
      function finish(){
        person.talking=false;person.flap=0;person.retreat=true;
        modal.removeEventListener('close',finish);
      }
      modal.addEventListener('close',finish);
      animate(root,(_,n)=>{
        person.flap=motion?(beats[n]||0):0;
        closeUp(a,motion?n:-1,person.flap);
        if(n===48){finish();closeModal();}
      },80);
    }
    talk(false);
  }
  return {staff,step,sprite,meet};
})();

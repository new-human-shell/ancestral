/* Family Fling uses the concert game's twelve layouts, par values and solver.
   Only the cast, illustrations and the names on the stage buttons change. */
'use strict';
window.FamilyFling=(()=>{
  const ids=['jason','mei','ramya','luna','susie','mark','moon','sun'];
  const names=['Daddy','Mommy','Ramya','Luna','Grandma','Grandpa','Moon','Sun'];
  const colors=['#7fe4c2','#ffaf61','#cc9aff','#ff86bc','#ff776d','#7cbaff','#c8deff','#ffe35a'];
  const pig='Piggy',dog='Blue dog',pepper='Pepper shaker';
  const props=[pig,dog,pepper,pig,pepper,dog,dog,pig];
  const stages=['Piggyback','Double trouble','Fetch!','Pass the pepper','Sunny side up',
    'Top shelf','Puppy pile','Moon bridge','Hide and seek','High noon','Family picnic','Block party'];
  const brickStages=[0,3,5,7,9,11];
  // One-to-one within a stage, so matching, chain reactions and par still agree.
  // The Moon trades places with Luna on the bridge and with Mommy at the picnic.
  const roster=level=>[0,level===10?6:1,2,7,4,5,level===7?6:3];

  // Cut the actual two yard pictures at the chin. Inline SVG can reference
  // local images. Canvas needs the source directly, with the same cut line.
  const faces={
    [pig]:['abc-pig',1428,1536,321,133,743,
      'M760 271C750 120 962 115 840 309L881 335C954 146 1106 280 953 399Q1109 619 947 797C827 899 640 855 545 781Q434 688 525 525C225 376 355 197 503 213Q650 226 760 271Z'],
    [dog]:['abc-wave',1088,1536,266,75,720,
      'M348 374Q353 343 532 118Q559 91 555 138L561 292L600 304Q744 96 773 102Q787 100 789 315L786 357L800 474C930 459 892 504 869 586Q857 699 811 724Q676 803 424 744Q352 728 351 644L339 432Q334 403 348 374Z']
  };
  const shaker=`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 64 64" width="192" height="192">
    <g stroke="#2d2340" stroke-width="3" stroke-linejoin="round">
      <path fill="#d9f6ff" d="M17 19H47L54 53Q55 61 47 61H17Q9 61 10 53Z"/>
      <path fill="#563931" d="M17 31Q23 35 32 32L47 29L51 54Q51 57 47 57H17Q13 57 13 54Z"/>
      <path fill="#adbace" d="M14 22V16Q15 3 32 3T50 16V22Z"/>
      <path fill="#f7fbff" d="M14 15Q32 18 50 15V22H14Z"/>
    </g>
    <path fill="#2c2333" d="M21 10h5v3h-5zm9-3h5v3h-5zm9 3h5v3h-5z"/>
    <path stroke="#fff" opacity=".7" stroke-width="3" stroke-linecap="round" d="M21 27L17 48"/>
    <path stroke="#ffc384" stroke-width="3" stroke-linecap="round" d="M22 40h.1M43 35h.1M23 51h.1M45 48h.1M38 53h.1"/>
    <path d="M29 51V37H34C41 37 41 45 34 45H30" fill="none" stroke="#fff8d7" stroke-width="4" stroke-linejoin="round"/>
  </svg>`;
  let serial=0;
  function targetArt(i){
    if(props[i]===pepper)return shaker;
    const [file,w,h,x,y,size,path]=faces[props[i]],clip='fling-face-'+(++serial);
    return `<svg aria-hidden="true" viewBox="${x} ${y} ${size} ${size}">
      <defs><clipPath id="${clip}"><path d="${path}"/></clipPath></defs>
      <image href="art/${file}.webp" width="${w}" height="${h}" clip-path="url(#${clip})"/></svg>`;
  }
  function square(){
    const card=document.createElement('canvas');
    card.width=card.height=256;card.setAttribute('aria-hidden','true');
    return card;
  }
  function texture(i,ready){
    if(props[i]===pepper)return null; // The shaker is self-contained SVG.
    const [file,w,h,x,y,size,path]=faces[props[i]];
    const card=square(),c=card.getContext('2d'),img=new Image();
    img.onload=()=>{
      c.scale(256/size,256/size);c.translate(-x,-y);
      c.clip(new Path2D(path));c.imageSmoothingQuality='high';
      c.drawImage(img,0,0,w,h);ready();
    };
    img.src='art/'+file+'.webp';
    return card;
  }

  const worlds=new Map();
  // Bake a lit disk once. Broad lunar maria and rayed impact craters are
  // large enough to survive reduction to the launcher's 54-pixel diameter.
  function world(sun){
    if(worlds.has(sun))return worlds.get(sun);
    const card=square(),c=card.getContext('2d'),r=107,tau=2*Math.PI;
    let seed=321;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function oval(x,y,a,b,color,angle=0){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);c.fill();
    }
    function glow(radius,...colors){
      const g=c.createRadialGradient(0,0,0,0,0,radius);
      colors.forEach((col,j)=>g.addColorStop(j/(colors.length-1),col));
      oval(0,0,radius,radius,g);
    }
    c.translate(128,128);
    glow(128,'#fff','#fff','#fff',sun?'#ffb516':'#b8dbff','#ffffff00');
    if(sun)for(let j=0;j<340;j++){
      c.rotate(tau/340);
      oval(0,-105,1+rand()*3,4+rand()**3*17,'#ff9c2850',rand()*.7);
    }
    c.beginPath();c.arc(0,0,r,0,tau);c.clip();
    if(sun){
      glow(r,'#fff7a8','#ffdc50','#ffa320','#ed500b');
      for(let j=0;j<14000;j++){
        const x=rand()*216-108,y=rand()*216-108;
        oval(x,y,.5+rand()*2,.4+rand()*2,rand()>.5?'#fffec146':'#db300e35',Math.atan2(x,-y));
      }
      for(const [x,y] of [[-58,25],[-50,20],[36,-42],[39,-36],[63,41]]){
        oval(x,y,5,3,'#d756155e',-.45);oval(x,y,2.6,1.8,'#83270caa',-.45);
      }
    }else{
      glow(r,'#f8f6e7','#dbdbd5','#cccdd1','#a3a8b2','#737a8d');
      for(const [x,y,w,h,a] of [[-62,-8,32,46,-.4],[-29,-44,34,29,0],[-46,26,20,13,.7],
        [-17,8,20,15,.3],[27,-38,21,21,0],[48,-7,24,18,.4],[79,4,13,19,-.6],[84,-34,9,15,.5]]){
        oval(x,y,w,h,'#45495b75',a);
        for(let j=0;j<170;j++){
          const t=rand()*tau,d=Math.sqrt(rand())*1.1;
          oval(x+Math.cos(t)*w*d,y+Math.sin(t)*h*d,2+rand()*5,2+rand()*4,'#44475a24');
        }
      }
      for(let j=0;j<4800;j++){
        const x=rand()*216-108,y=rand()*216-108,z=.3+rand()**5*4;
        oval(x,y,z,z,rand()>.55?'#30394a24':'#fffdeb41');
      }
      for(const [x,y,z] of [[-13,64,7],[-37,-12,6],[19,21,4],[56,51,3]]){
        c.save();c.translate(x,y);
        for(let j=0;j<17;j++){
          c.rotate(rand()*tau);
          oval(0,z*3,.3+rand(),z*(2+rand()*4),'#fffcea67');
        }
        oval(0,0,z,z,'#fffdef');oval(.5,.3,z*.65,z*.66,'#696b7c');c.restore();
      }
    }
    worlds.set(sun,card);
    return card;
  }

  function portrait(i,src,ready){
    const key=ids[i],card=square();
    if(key==='moon'||key==='sun'){
      card.getContext('2d').drawImage(world(key==='sun'),0,0);
      card.dataset.head=key;
      return card;
    }
    // The same expression change plays back in a paused winning shot.
    function draw(pose,slot){
      const art=key==='luna'?ABCDressing.lunaHead(pose):ABCFamilyArt.portrait(key,pose,true);
      const img=new Image();
      img.onload=()=>{
        const frame=slot?square():card;
        frame.getContext('2d').drawImage(img,0,0,256,256);
        if(slot)card[slot]=frame;
        else card.dataset.head=key;
        ready?.();
      };
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art);
    }
    draw('wave');
    if(ready){
      if(key!=='luna')draw('hint','aim');
      draw('cheer','flight');
    }
    return card;
  }
  function tile(button){
    button.setAttribute('aria-label','Family Fling');
    button.innerHTML='<span>'+targetArt(0)+'</span><b>Family Fling</b>';
    button.firstChild.prepend(portrait(0));
  }
  return {key:'fling',photoKey:'family-fling',house:'ABC House',scene:'Family',
    title:'Family <em>Fling</em>',names,ids,props,colors,stages,brickStages,
    roster,portrait,targetArt,texture,tile};
})();

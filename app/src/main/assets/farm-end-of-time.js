/* An open book between stars. A lost destination needs no ticket back. */
'use strict';
window.FarmEndOfTime=(()=>{
  const key='end-of-time',spawn={x:140,y:161},returnLabel='Return to the present';
  const ink='#101433',gold='#ffc971',paper='#fff5cf',mint='#95f3e9',brass='#b47045';
  function enter(){
    FarmFollow.end();
    if(FarmTowns.guiding)FarmTowns.guide('');
    FarmGame.visitPlace(key);
  }
  function home(){
    FarmFollow.end();
    if(modal.open)closeModal();
    if(FarmTowns.guiding)FarmTowns.guide('');
    FarmDay.restoreClock({preview:null,previewDate:null});
    if(FarmYears.age()!==3)FarmLife.set('age',3);
    FarmGame.returnHomeNow();
  }
  function locals(id,t,local){
    return [
      {...local('time-author','Author',54,'Male',3,{hair:16,hairColor:'#766070',glasses:1,facial:1,
        shirtColor:'#ad4241',hat:0,pantsColor:'#434063'}),endOfTime:'author'},
      {...local('time-reader','Reader',32,'Female',9,{hair:8,hairColor:'#382843',glasses:0,
        shirtColor:'#258789',hat:0,pantsColor:'#544877'}),endOfTime:'reader'}
    ];
  }
  const lines={
    author:['“The update removed the place you were visiting. I sketched this page so you’d have somewhere to land.”',
      '“Take the gold steps back to the present whenever you’re ready.”'],
    reader:'“I kept my finger between the pages for you. Here, you can still see the little dent.”',
    mathematics:'“I’m counting the spaces between the stars. Every time I find one, I can split it in two.”'
  };
  function meet(who){
    FarmPage.scene(who.name||who.label,lines[who.endOfTime],[
      [returnLabel,home,'home'],['Stay a little longer',closeModal,'stay']
    ]);
  }
  function star(r,x,y,c){
    r(x-2,y,5,1,c);r(x,y-3,1,7,c);r(x,y,1,1,paper);
  }
  function sky({r,e,line,w,h},left,top){
    const noise=FarmArt.noise;
    r(left,top,w,h,ink);
    // Banks of stardust rise behind the two pages.
    for(let i=0;i<w/2;i++){
      const x=left+noise(i,3)%w,y=196-x*.45+noise(i,9)%78-39;
      e(x,Math.round(y),20+i%29,9+i%17,['#4856a628','#9468ce19','#669ed424'][i%3]);
    }
    for(let i=0;i<w*h/150;i++){
      r(left+noise(7,i)%w,top+noise(19,i)%h,1,1,['#4f5a89','#565885',mint,'#9f95d6',paper][i%5]);
    }
    // A little ringed planet and the hourglass constellation.
    line(67,45,98,33,'#6374ac',2);
    e(83,40,9,9,'#495589');e(81,38,7,7,'#5babb9');e(80,36,5,5,mint);
    r(78,32,5,1,paper);r(75,36,9,1,'#c2ffea');
    line(67,46,72,47,'#6374ac');line(72,47,98,35,gold,2);line(72,47,98,35,paper);
    line(98,33,98,35,'#6374ac');
    const stars=[[120,22],[160,22],[140,41],[156,55],[124,55],[140,41],[120,22]];
    for(let i=1;i<stars.length;i++)line(...stars[i-1],...stars[i],'#786d9b');
    for(const pos of stars)star(r,...pos,gold);
    for(let i=1;i<5;i++)r(125+3*i,23+i*3,31-6*i,1,'#ffbf7355');
  }
  function landing({r,e,f,line,box,text}){
    // Leather cover and gilded page edges, with a bookmark at the spine.
    for(const [offset,col] of [[17,ink],[15,'#783a54'],[12,gold],[10,brass],[9,paper],[6,brass],[5,paper],[3,brass],[2,gold],[0,ink]]){
      f([[55,184+offset],[140,192+offset],[225,184+offset],[225,192+offset],
        [157,196+offset],[140,202+offset],[123,196+offset],[55,192+offset]],col);
    }
    f([[134,207],[146,207],[152,246],[143,240],[138,248]],'#b93659');
    line(136,210,141,240,'#ff7957');
    for(const [x,y,c] of [[0,0,ink],[1,-2,gold],[3,-2,'#333665']]){
      f([[55+x,192+y],[65+x,103+y],[124,99+y],[140,104+y],[156,99+y],[215-x,103+y],
        [225-x,192+y],[156,196+y],[140,201+y],[124,196+y]],c);
    }
    for(let side of [-1,1]){
      const x=u=>140+u*side;
      for(let i=0;i<7;i++){
        const y=111+i*12;
        line(x(3),y+4,x(16),y,'#514f81');line(x(16),y,x(74+i),y+3,'#514f81');
      }
      line(x(3),109,x(3),190,'#282858');
      line(x(68),107,x(75),186,brass);
      for(const y of [113,183]){
        const u=x(y===113?68:74);
        e(u,y,6,3,ink);box(u-4,y-9,9,11,brass,ink,gold);box(u-3,y-15,7,9,paper,brass);
        r(u-4,y-16,9,2,gold);r(u-2,y-18,5,2,brass);e(u,y-11,8,8,'#ffb84933');
      }
    }
    e(140,110,22,5,'#171b43');e(140,109,18,3,mint);e(140,108,16,2,'#617bb3');
    // The bright stairs and their caption form the entire exit tap area.
    for(let i=0;i<4;i++){
      const w=40+i*5,x=140-(w>>1),y=185+i*5;
      box(x,y,w,7,brass,ink,gold);r(x+2,y+2,w-4,2,paper);
    }
    box(91,205,99,15,ink,gold,brass);text(140,210,returnLabel.toUpperCase(),paper);
    text(92,95,'AUTHOR',paper);text(188,95,'READER',paper);
    text(140,65,'MATHEMATICS',mint);
  }
  function fog(d,r,t){
    // Independent sheets change shape and opacity as they pass one another.
    d.save();
    for(let i=0;i<36;i++){
      const phase=t*(.55+i%5*.09)+i*2.4;
      const x=140+Math.sin(phase)*(6+i%19),y=89+Math.cos(phase*.74+i)*(4+i%11);
      const w=8+Math.round(5*Math.sin(phase*1.3)),h=5+Math.round(3*Math.cos(phase));
      d.globalAlpha=.30+.20*Math.cos(phase*.8);
      r(x-w/2,y-h/2,w,h,'#fff');
    }
    d.restore();
  }
  function make(){
    const w=280,h=288;
    const backdrop=document.createElement('canvas');
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {w,h,name:'End of Time',spawn,spots:{},blocks:[],bounds:{x:70,y:110,w:140,h:86},
      seats:[92,188].map(x=>({x,y:136,face:'down',fixed:true})),
      targets:[
        {kind:'look',id:'mathematics',endOfTime:'mathematics',label:'Mathematics',verb:'Talk',x:140,y:114,
          hitbox:{x:110,y:63,w:60,h:51}},
        {kind:'portal',id:'exit',label:returnLabel,to:'outside',dir:'down',x:140,y:192,
          hitbox:{x:91,y:184,w:99,h:38}}
      ],
      paint(d,p,clock){
        const r=p.rect,t=still?0:clock;
        // Continue the sky past the book even on wide screens. Bake it only on resize.
        const width=Math.max(w,d.canvas.width),height=Math.max(h,d.canvas.height);
        const left=Math.round((w-width)/2),top=Math.round((h-height)/2);
        if(backdrop.width!==width||backdrop.height!==height){
          backdrop.width=width;backdrop.height=height;
          const page=FarmPlacesArt.kit(backdrop);
          page.d.translate(-left,-top);
          sky(page,left,top);landing(page);
        }
        d.drawImage(backdrop,left,top);
        for(const [x,y] of [[72,63],[168,39],[206,76],[108,238],[190,249],[39,162],[236,142]]){
          if(Math.sin(t*1.8+x)>-.4)star(r,x,y,x%3?mint:gold);
        }
        fog(d,r,t);
        const y=224+Math.round(Math.sin(t*3));
        for(let i=0;i<4;i++)r(136+i,y+i,9-2*i,1,gold);
      }
    };
  }
  return {has:id=>id===key,enter,home,spawn,make,locals,meet,use:meet};
})();

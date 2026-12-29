/* Pine Valley Library, Wilmington. The back wall looks out over the wetland.
   The low shelves and the quiet table both use the player's usual bookmarks. */
'use strict';
window.FarmPineValley=(()=>{
  const {canvas,show,text}=FarmPage;
  const ink='#26354a',pine='#155854',jade='#388377',ice='#a1e6db',wood='#aa5938',
    honey='#e49b52',sun='#ffd372',paper='#fff9dc',coral='#d85643';
  const has=id=>id==='food-pine-valley';
  const leave=['Put it down',()=>closeModal(),'leave'];
  const read=()=>FarmBooks.open('library');

  function pond(a,night){
    const {w,r,e,f,line}=a;
    a.horizon(44,night);
    for(let x=4;x<w;x+=14){
      const h=21+FarmArt.noise(x,21)%22;
      r(x-1,45-h,3,h,wood);
      for(let j=0;j<3;j++){
        const y=41-h+6*j,side=7+j*3;
        f([[x-side,y+16],[x,y],[x+side,y+16]],night?ink:[jade,pine,'#25675a'][j]);
      }
      e(x,45,16,6,night?pine:'#84b755');
    }
    r(0,49,w,34,night?'#315579':'#51acb0');
    for(let i=0;i<w;i+=4)r(i,49+FarmArt.noise(i,20)%31,3+i%6,1,i%3?ice+'77':pine+'55');
    for(let x=2;x<w;x+=23){
      const y=52+x%4;
      for(let i=-2;i<=2;i++)line(x,y,x+i*3,y-10+Math.abs(i)*3,pine,2);
      r(x,y-14,2,7,wood);
    }
  }
  function egret({e,r,line,f},x,y,both){
    e(x,y,16,2,pine);e(x,y-1,12,1,ice);
    line(x,y-17,x-2,y-1,ink,2);
    if(both)line(x+4,y-17,x+9,y-1,ink,2);
    f([[x-9,y-19],[x+18,y-15],[x+2,y-24]],paper);
    e(x,y-19,11,6,paper);e(x+3,y-20,8,4,'#cce3de');
    line(x-10,y-20,x-4,y-29,paper,4);line(x-4,y-29,x-11,y-36,paper,4);
    e(x-10,y-35,5,4,paper);r(x-13,y-36,2,2,ink);
    f([[x-15,y-36],[x-26,y-34],[x-14,y-33]],sun);
  }
  function room(a,t){
    const {w,h,r,e,f,box,sign,line}=a;
    pond(a,t.night);
    for(let x=0;x<w;x+=40){
      r(x,0,4,83,ink);r(x+3,0,1,83,'#607885');
      f([[x+5,32],[x+19,32],[x+39,63],[x+39,78]],'#f9fadb33');
    }
    for(const x of [0,w-7])r(x,0,7,h,ink);
    // The wood canopy lifts at one corner above the window wall.
    for(let x=0;x<w;x+=4){
      const y=12+Math.floor(x/12);
      r(x,0,4,y,wood);r(x,2,3,y-3,honey);r(x,y,4,4,ink);r(x,y+1,4,1,sun);
    }
    for(const x of [53,231]){
      r(x,1,2,39,ink);e(x,41,10,5,ink);e(x,41,9,4,honey);r(x-8,44,17,2,paper);
    }
    sign(142,10,'PINE VALLEY LIBRARY',pine);
    r(0,80,w,h-80,ink);
    for(let y=84;y<h-7;y+=10)for(let x=6;x<w-6;x+=10)
      r(x,y,10,10,['#bfbd9b','#c4c4a7','#cfcdad'][FarmArt.noise(x,y)%3]);
    if(!t.night)for(let x=9;x<w-8;x+=40)
      f([[x,84],[x+34,84],[x+15,143],[Math.max(6,x-19),143]],'#fffacd44');
    for(const x of [13,191]){
      e(x+40,102,45,5,'#44293848');
      box(x,64,81,38,wood,ink,sun);
      for(const y of [81,98]){
        r(x+3,y-13,75,13,ink);a.books(x+4,y,18);r(x+1,y,79,2,honey);
      }
      box(x-2,62,85,5,honey,wood,paper);
    }
    // Issue desk and a stack of returns.
    box(110,81,64,24,jade,ink,ice);
    box(106,77,72,13,honey,wood,sun);a.text(142,94,'ASK ME',paper);
    box(136,66,19,14,ink,pine,ice);r(143,80,4,4,ink);
    for(let i=0;i<3;i++)box(157+i,79-4*i,18,5,paper,[jade,coral,wood][i]);
    // The Nest. An oval of woven twigs around a soft floor and cushions.
    e(71,177,55,32,wood);e(71,175,55,30,honey);e(71,175,49,26,pine);e(71,175,45,23,jade);
    for(let j=0;j<20;j++){
      const x=71+Math.cos(j*.314)*52,y=175+Math.sin(j*.314)*28;
      line(x-3,y-2,x+3,y+2,wood,2);
    }
    for(const [x,y,c] of [[39,176,sun],[96,167,ice],[78,190,coral],[49,188,ice],[102,181,sun]]){
      e(x,y,8,6,ink);e(x,y-2,8,6,c);e(x,y-4,3,1,paper);
    }
    sign(71,138,'THE NEST',pine);
    // The Sandpiper quiet reading table.
    a.rug(159,149,109,55,[pine,jade,ice]);
    for(const x of [177,249]){box(x-7,158,15,27,pine,ink,ice);box(x-7,169,15,13,jade,ink,ice);}
    a.table(213,185,56);sign(213,137,'SANDPIPER',pine);
    for(const x of [68,210]){
      const y=x===68?175:167;
      box(x-10,y-9,21,12,coral,ink);
      for(const u of [x-9,x+1]){
        r(u,y-10,9,11,paper);
        for(let i=0;i<3;i++)r(u+2,y-8+3*i,5,1,jade);
      }
    }
    a.rug(111,211,62,24,[pine,jade,ice]);sign(142,219,'FOOD ROW',ink);
    f([[137,234],[147,234],[142,239]],paper);
  }
  function make(id,t){
    const w=284,h=244,spawn={x:142,y:190},blocks=[],seats=[{x:101,y:117,face:'down',fixed:true}];
    const floor=Object.assign(document.createElement('canvas'),{width:w,height:h});
    room(FarmPlacesArt.kit(floor),t);
    const birds=[false,true].map(both=>{
      const bird=Object.assign(document.createElement('canvas'),{width:48,height:46});
      egret(FarmPlacesArt.kit(bird),26,41,both);
      return bird;
    });
    const targets=[{kind:'portal',id:'exit',to:'food-row',dir:'down',label:'Food Row',x:142,y:228,
      arrival:spawn,hitbox:{x:108,y:209,w:68,h:34}}];
    for(const [key,label,x,y,u,v,width,height] of [
      ['shelf','Browse books',54,111,11,60,85,43],
      ['shelf-east','Browse books',232,111,189,60,85,43],
      ['desk','Information desk',142,114,106,65,72,40],
      ['nest','The Nest · Family storytime',71,185,16,135,110,74],
      ['quiet','Sandpiper · Quiet reading',213,198,159,136,109,68]
    ]){
      targets.push({id:key,label,kind:'look',pineValley:true,x,y,hitbox:{x:u,y:v,w:width,h:height}});
      if(key!=='nest'&&key!=='quiet')blocks.push({key,x:u,y:83,w:width,h:v+height-83});
    }
    blocks.push({key:'table',x:169,y:156,w:88,h:29});
    return {name:'Pine Valley Library',w,h,blocks,seats,targets,spawn,spots:{},
      bounds:{x:11,y:85,w:w-22,h:h-95},
      paint(d){
        d.drawImage(floor,0,0);
        // The bird in the story is still outside when the page closes.
        d.drawImage(birds[FarmLife.get('pineEgret')?1:0],89,43,24,23);
      }};
  }
  function story(page=0){
    const lines=[
      '“That bird has one leg,” said the little girl. “I checked.”',
      '“We’ll wait,” said Dad. They waited so long the little girl sat down. So did Dad.',
      'Just then the egret put down her other foot. “Two!” said the little girl. The whole library whispered, “Two.”'
    ];
    if(page===2)FarmLife.set('pineEgret',true);
    const root=show('The Nest · One leg',canvas(152,82,page===2?'An egret setting down its second foot':'An egret standing on one leg')+text(lines[page]),[
      page<2?['Turn the page',()=>story(page+1),'next']:['Read it again',()=>story(),'again'],leave]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    pond(a,false);egret(a,76,68,page===2);
  }
  function locals(id,t,local){
    return [{...local('pine-librarian','Louisa',46,'Female',4,{glasses:1,hair:8,shirtColor:pine}),pineValley:true}];
  }
  function meet(){
    return show('Louisa',text('“The little ones like the book about the egret. Halfway through I have to stop and let everybody run to the window.”'),
      [['Family storytime',()=>story(),'story'],['Browse books',read,'books']]);
  }
  function use(target){
    if(target.id==='desk')return meet();
    if(target.id==='nest')return story();
    if(target.id==='quiet')return show('Sandpiper',text('A table by the window. All you can hear is somebody turning a very thin page.'),
      [['Choose a book',read,'books'],['Leave',()=>closeModal(),'leave']]);
    return read();
  }
  return {has,make,locals,use,meet};
})();

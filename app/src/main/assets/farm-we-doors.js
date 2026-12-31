/* One address per city. Letters on the big sign in Texas. A little piece
   of the same brasswork above an otherwise ordinary door everywhere else.
   Coordinates are where your shoes stop, separate from the art and tap box. */
'use strict';
window.FarmWeDoors=(()=>{
  const addresses=[
    ['austin','town',1144,120,'church','Church of We','on Main Street, just past Cowboys Fit'],
    ['edmonton','edmonton',296,139,'cellar','Library · snow-covered hatch','beneath the library steps'],
    ['santabarbara','iv-street',495,120,'attic','Freebirds · roof ladder','above Freebirds in Isla Vista'],
    ['escondido','cherokee-lane',100,197,'planter','A stamped stone','by the stamped stone under the palms on Cherokee Lane'],
    ['boone','boone',34,140,'attic','Math · fire escape','in the attic of the math building'],
    ['charlotte','briarwood',162,224,'shed','Briarwood · old tool shed','in a tool shed on Briarwood Farm'],
    ['wilmington','food-downtown',572,180,'cellar','Old Town Books · cellar doors','under the bookshop on Market Street'],
    ['losangeles','losangeles-street',303,140,'attic','Apartment · fire escape','up on the roof near Griffith Observatory'],
    ['seattle','seattle-street',253,158,'cellar','Market · delivery hatch','beneath a stall at Pike Place'],
    ['waterloo','waterloo-campus',39,179,'shed','Math · bike shed','inside the campus bike shed'],
    ['newyork','newyork-street',284,163,'sewer','Wall Street · steam grate','under Wall Street'],
    ['london','london-city',1513,572,'cellar','Cock and Gobbler · coal chute','beneath the Cock and Gobbler'],
    ['paris','paris-street',206,142,'attic','Café · roof ladder','above a café by the Eiffel Tower'],
    ['seoul','seoul-river',39,144,'cellar','Han River · ferry hatch','below the ferry hatch on the Han River'],
    ['hyderabad','hyderabad-street',374,191,'sewer','Bangle shop · iron cover','under the bangle market by Charminar'],
    ['changchun','changchun-city',23,194,'shed','Tram depot · signal box','in the old signal box by Tram 54'],
    ['shanghai','shanghai-bund',127,221,'cellar','Customs House · service hatch','in a storeroom beneath the Bund'],
    ['fujian','fujian-village',120,241,'shed','Village · drying shed','in a tea shed across from the tulou'],
    ['yunnan','yunnan-city',24,149,'attic','Noodle stand · loft ladder','above the noodle stand in Kunming'],
    ['beijing','beijing-lobby',74,112,'cellar','Stairwell · loose tile','under the stairs in the apartment block'],
    ['saltlake','saltlake-street',436,155,'cellar','Wasatch Walk · cellar','under the bookshop on Wasatch Walk'],
    ['pasadena','pasadena-street',436,155,'cellar','Arroyo · cellar','beneath the music shop by the Arroyo'],
    ['woodstock','woodstock-street',436,155,'cellar','Main Street · cellar','under the print shop on Main Street'],
    ['rockyriver','rockyriver-street',436,155,'cellar','Riverside · cellar','below the oar shop on Riverside'],
    ['chapel','chapel-street',436,155,'cellar','Franklin Street · cellar','below the bookshop on Franklin Street'],
    ['greenville','greenville-street',436,155,'cellar','Uptown · cellar','under the bookshop on Fifth Street'],
    ['carlsbad','carlsbad-street',49,202,'cellar','Sage Loop · a cellar door','under the pavement near the Young house'],
    ['lajolla','la-jolla-nobel',384,169,'cellar','Nobel Drive · a cellar door','below Nobel Drive by the round tower'],
    ['sandiego','san-diego-city',65,204,'cellar','Pier · boathouse hatch','beneath the boathouse on the pier']
  ].map(([id,area,x,y,style,label,detail])=>({id,area,x,y,style,label,detail}));
  const door=id=>addresses.find(a=>a.id===id);
  const street=id=>door(id)?.area;
  const dark='#412a39',wood='#8e492d',gold='#ffd371',cream='#fff5c9',pine='#285553';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // Bevelled cellar leaves, sliding iron covers and the occasional plume of steam.
  function grate({r,e,box,line},q,t){
    const {x,id,style}=q,y=q.y-13;
    if(style==='sewer'){
      e(x,y+1,14,6,'#604b46');e(x,y-1,14,6,'#3b3241');e(x,y-2,13,5,'#899098');
      e(x,y-1,12,4,'#494655');e(x,y-2,11,4,'#655f65');
      for(let i=-8;i<=8;i+=4){
        const h=Math.abs(i)>5?2:3;
        r(x+i,y-2-h,2,2*h,'#262334');r(x+i-1,y-1-h,1,2*h,'#aa9b8d');
      }
      r(x-8,y+1,16,1,'#e78b3b');r(x-5,y+1,7,1,cream);
      for(let i=0;i<5;i++){
        const v=(t*6+i*4.8)%24,u=x-7+i*3+Math.round(Math.sin(v*.4+i)*1.8);
        r(u,y-v-4,2+Math.floor(v/7),2,v<13?'#fff5daaa':'#f9ffff66');
      }
    }else{
      const snow=id==='edmonton',stone=id==='beijing',iron=['shanghai','london','seoul'].includes(id);
      const trim=iron?'#758996':stone?'#d5bf9c':'#c88855';
      r(x-15,y-7,30,15,dark);r(x-14,y-6,28,13,cream);r(x-14,y-5,28,12,trim);
      r(x-12,y-4,24,10,'#282639');r(x-9,y+3,20,2,'#e68640');
      for(const i of [-12,1]){
        box(x+i,y-5,12,10,trim,dark,iron?'#afc9c4':cream);
        if(!stone)for(let j=-2;j<=2;j+=2)r(x+i+1,y+j,10,1,iron?'#435a66':'#9f613f');
        r(x+i+1,y-2,2,3,dark);r(x+i+2,y-2,2,2,gold);
        if(snow){r(x+i,y-6,10,2,'#f6fcff');r(x+i+4,y-4,2,2,'#b4d7ee');}
      }
      r(x-1,y-4,2,9,'#a7562f');r(x-1,y-3,1,7,gold);
      if(id==='seattle'||id==='wilmington'){
        box(x-18,y-14,11,9,wood,dark,gold);
        line(x-17,y-12,x-10,y-7,'#d6924a');
        line(x-17,y-7,x-10,y-12,'#d6924a');
      }
    }
  }
  function ladder({r,box},q){
    const {x,id}=q,y=q.y-7,top=y-52;
    const iron=['losangeles','paris','boone'].includes(id),trim=iron?'#639097':'#e7934a';
    r(x-6,top+7,13,45,'#2d203453');
    for(let j=0;j<8;j++){
      r(x-5,y-5-j*6,11,3,dark);r(x-4,y-5-j*6,9,1,trim);
    }
    for(const i of [-6,4]){
      r(x+i,top+3,3,49,dark);r(x+i+1,top+4,1,47,trim);
      for(const dy of [15,38])r(x+i+1,top+dy,1,2,cream);
    }
    box(x-7,top-4,15,12,dark,dark,trim);
    r(x-5,top-2,10,8,'#cd7236');r(x-4,top-2,7,7,gold);r(x-3,top,4,4,cream);
    r(x-8,top+6,17,3,dark);r(x-7,top+6,15,1,trim);
  }
  function shed({r,e,f,box,line},q){
    const {x,id}=q,y=q.y-8,winter=id==='changchun'||id==='waterloo',tea=id==='fujian';
    const roof=tea?'#334558':winter?'#993f37':'#236451';
    e(x,y,19,4,'#26192c50');
    box(x-15,y-24,31,25,tea?'#cc9059':'#d6a06c',dark,gold);
    for(let i=0;i<9;i++)r(x-13+3*i,y-21,1,21,wood);
    for(let i=0;i<2;i++)f([[x-20+i*2,y-20-i],[x-12+i,y-33+i],[x+12-i,y-33+i],[x+20-i*2,y-20-i]],i?roof:dark);
    for(let j=0;j<4;j++)r(x-12-j,y-31+j*3,24+2*j,1,j===0&&winter?'#fffbeb':'#ffffff50');
    r(x-16,y-21,32,2,dark);
    if(winter){r(x-17,y-22,21,2,'#ecfbff');r(x-2,y-21,2,4,'#c3deea');}
    box(x-7,y-18,15,19,wood,dark,gold);
    line(x-5,y-3,x+5,y-10,'#da9763',2);
    box(x-5,y-16,11,7,'#ffb854',dark,cream);r(x,y-16,1,6,dark);
    r(x+5,y-9,1,8,'#ffe783');r(x-5,y-7,2,2,gold);
    r(x-8,y,17,2,'#775440');r(x-6,y,13,1,gold);
    if(id==='waterloo'){
      for(const dx of [10,21]){e(x+dx,y-3,4,4,dark);e(x+dx,y-3,3,3,'#9eb3b4');}
      line(x+10,y-3,x+15,y-6,'#ba3830',2);line(x+15,y-6,x+21,y-3,'#ba3830',2);
      r(x+19,y-11,2,8,dark);r(x+17,y-11,5,1,dark);
    }
    if(tea)for(let i=0;i<3;i++){r(x-14+i*2,y-18,1,3,cream);r(x-14+i*2,y-15,2,6,'#bd4827');}
  }
  // At Cherokee Lane the low border follows the existing flower bed.
  // Only a pressed mark in the stone and a folded corner give it away.
  function garden(p,q,page,night){
    const {rect:r}=p,edge=night?'#553f58':'#8d5341',face=night?'#69556d':'#b68060';
    const top=night?'#95798a':'#e4b581',paper=night?'#aaa0ac':'#f2d598';
    for(let j=-1;j<=2;j++){
      const x=q.x-6+j*12,y=q.y-15-j*3;
      r(x,y,12,7,edge);r(x+1,y+1,10,5,face);r(x+1,y,10,1,top);
    }
    FarmWeMarks.we(p,q.x-4,q.y-15,8,night?'#b7a094':'#e7bf87');
    const x=page.x-3,y=page.y-17;
    r(x,y,7,6,edge);r(x+1,y,5,5,paper);r(x+2,y+1,3,1,edge);r(x+4,y+4,2,1,top);
    r(x+6,y-2,1,5,night?'#334858':'#367153');r(x+5,y,3,1,night?'#465e60':'#6da347');
  }
  function hidden(d,p,q,t){
    const a=FarmPlacesArt.kit(d.canvas),{x,y,style}=q;
    if(style==='shed')shed(a,q);
    else if(style==='attic')ladder(a,q);
    else grate(a,q,t);
    const v=y-(style==='attic'?45:style==='shed'?37:17);
    if(style==='shed')a.box(x-5,v-1,11,9,dark,dark);
    if(style==='cellar'||style==='sewer')a.r(x-4,v,9,7,dark);
    FarmWeMarks.we(p,x-4,v,8,gold);
    // A wink of light on the matching brass pins. No floating arrows.
    if(!reduced.matches&&(t+x)%7<.64){
      a.r(x+3,v-1,1,5,cream);a.r(x+1,v+1,5,1,cream);
    }
  }
  // One torn scrap is the trail marker. Its tap box covers its flight, but
  // the character always goes to the same spot to read it.
  function loose(q){
    const [dx,dy]=({
      escondido:[30,-4],edmonton:[10,46],shanghai:[36,8],charlotte:[36,-36],yunnan:[62,35],changchun:[58,24],
      losangeles:[36,30],santabarbara:[-33,26],wilmington:[-33,24],london:[-33,26],fujian:[-36,10]
    })[q.id]||[36,26];
    const x=q.x+dx,y=q.y+dy;
    return {id:'we-page',kind:'look',label:'A loose page',weCity:q.id,x,y,
      hitbox:{x:x-15,y:y-29,w:30,h:31}};
  }
  function scrap({rect:r,ellipse:e},page,q,t){
    const w=t*1.6+q.x,wind=Math.sin(w),lift=Math.cos(w);
    const x=page.x+Math.round((page.x>q.x?1:-1)*wind*8);
    const y=page.y-14-Math.round(lift*6-wind*3);
    const tilt=Math.round(Math.sin(w*2.8)*2);
    e(x,page.y-2,6,2,'#3a273759');
    for(let i=0;i<11;i++){
      const v=y-6+Math.round((i-5)*tilt/5);
      r(x+i-5,v,1,i<8?14:21-i,dark);
      if(i>0&&i<10){
        r(x+i-5,v+1,1,i<8?12:19-i,i<3?'#fae2af':'#fffde5');
        if(i>1&&i<9){r(x+i-5,v+3,1,1,'#bf3330');r(x+i-5,v+6,1,1,pine);}
        if(i>1&&i<6)r(x+i-5,v+8,1,1,wood);
        if(i>=7)r(x+i-5,v+10,1,1,'#b06443');
      }
    }
  }
  // Continue the existing high street, keeping a clear walk to Briarwood.
  // The street floor is drawn once per visit, and re-baked at sundown.
  function church(d,p,time){
    const {r,e,f,box,line,text,stamp,flowers}=FarmPlacesArt.kit(d.canvas);
    const x=1144;
    d.drawImage(d.canvas,530,0,210,260,1052,0,210,260);
    d.drawImage(d.canvas,670,120,269,61,991,120,269,61);
    for(let i=1048;i<1280;i+=20){
      stamp('tree',i,52+i%7,1);stamp('tree',i,103+i%5,0);
    }
    // Stepped sandstone lintel, a double copper roof and inlaid tiles.
    box(x-82,90,164,26,'#a35a44',dark,cream);
    box(x-80,33,160,78,'#da954f',dark,cream);
    for(let v=49;v<110;v+=6){
      r(x-79,v,158,5,'#efb976');
      for(let u=x-77+v%10;u<x+76;u+=14)r(u,v,1,5,'#dc9851');
    }
    for(let i=0;i<7;i++){
      box(x-72-i*2,28+i*3,144+i*4,5,i%2?'#367772':pine,dark,'#72b388');
      for(let j=-67-i*2;j<70+i*2;j+=8)r(x+j,29+i*3,1,3,'#286263');
    }
    box(x-86,48,172,4,wood,dark,gold);
    for(let i=-81;i<=81;i+=6){r(x+i,52,4,4,wood);r(x+i,52,3,3,gold);}
    for(const side of [-1,1]){
      const u=x+side*58;
      // Stained glass, windowboxes and painted columns.
      box(u-16,60,32,38,wood,dark,cream);
      for(let i=-13;i<13;i+=9)for(let j=63;j<95;j+=11){
        box(u+i,j,9,11,(j===74)===(i===-4)?'#f5bc53':time.night?'#fb8645':'#58b7b5',dark,cream);
        r(u+i+3,j+3,3,5,cream);r(u+i+2,j+4,5,3,cream);
      }
      box(u-18,97,36,10,'#bb5b33',dark,gold);
      r(u-17,98,34,2,'#559a4a');flowers(u-15,96,8);
      for(const c of [u-20,u+20]){
        box(c-2,54,5,55,'#c96d3d',wood,gold);r(c-1,56,1,50,cream);
        for(const j of [55,101])box(c-4,j,9,6,pine,dark,gold);
      }
      box(u-12,18,25,23,dark,'#85422f',cream);
      FarmWeMarks[side<0?'we':'ld'](p,u-10,19,21,cream);
      for(const v of [62,100])r(x+side*25-2,v,5,3,wood);
      const l=x+side*25;
      r(l,64,1,8,dark);box(l-4,70,9,15,'#ad4926',dark,gold);r(l-2,72,5,10,gold);r(l-1,72,3,8,cream);
      r(l-2,85,5,2,dark);r(l,87,1,3,wood);
      stamp('pot',x+side*74,120);
    }
    f([[x-46,42],[x,4],[x+46,42]],dark);
    f([[x-41,41],[x,7],[x+41,41]],'#b4653f');
    f([[x-35,41],[x,11],[x+35,41]],'#ffcf80');
    for(const s of [-1,1]){
      line(x-1,3,x+s*46,39,dark,3);line(x-1,4,x+s*46,40,gold);
      line(x+s*25,33,x+s*30,37,wood,2);
      r(x+s*24,37,3,3,wood);
    }
    box(x-13,18,27,23,pine,dark,cream);
    line(x-7,24,x-3,28,gold,2);line(x-3,28,x-7,32,gold,2);r(x+2,32,8,2,cream);
    box(x-56,40,112,20,pine,dark,gold);box(x-54,42,108,16,'#1e4146','#709476');
    text(x,45,'CHURCH OF WE',cream,2);
    box(x-18,63,37,49,wood,dark,cream);
    for(const i of [-15,0]){
      box(x+i,67,16,43,'#a74b30',dark,gold);
      box(x+i+2,70,12,18,'#ffca66',wood,cream);r(x+i+4,73,2,11,cream);
      r(x+i+7,71,2,16,wood);r(x+i+2,78,12,2,wood);
      box(x+i+2,94,12,13,'#d37d3f',wood,gold);
    }
    for(const i of [-4,2])box(x+i,89,3,4,gold,dark,cream);
    for(let j=0;j<3;j++)box(x-19-j*3,110+j*3,39+j*6,4,'#d18c56',wood,cream);
    box(x-14,114,29,9,pine,wood,gold);r(x-12,120,25,1,gold);
    for(let i=-11;i<=11;i+=4)r(x+i,123,2,2,cream);
    // A sandwich board in the grass, away from the crosswalk.
    e(x,214,42,4,'#4f62399a');
    for(const u of [x-31,x+28])box(u,186,5,29,wood,dark,cream);
    box(x-40,188,81,22,wood,dark,gold);box(x-38,190,77,18,pine,dark);
    text(x,193,'WE PROMISE',gold);text(x,201,'WE ARE A CHURCH',cream);
    for(const u of [1078,1216])stamp('tree',u,216);
    box(1201,128,59,15,wood,dark,gold);r(1229,143,4,11,dark);text(1226,133,'BRIARWOOD',cream);
    for(let j=0;j<5;j++)r(1255-j,135-j,1,1+j*2,cream);
    r(1248,134,5,3,cream);
  }
  function extendTown(map){
    const east=map.targets.find(t=>t.id==='neighborhood');
    map.w+=210;map.bounds.w+=210;
    east.x+=210;east.arrival.x+=210;east.hitbox.x+=210;
    map.blocks.push({key:'we-church',x:1062,y:89,w:164,h:26});
    map.targets.push({kind:'look',id:'we-board',label:'Church noticeboard',x:1144,y:185,
      hitbox:{x:1102,y:187,w:84,h:30}});
    const base=map.base,animate=map.animate;
    map.base=(d,p,time)=>{base(d,p,time);church(d,p,time);};
    map.animate=(d,p,t,time,layer,room)=>{
      animate(d,p,t,time,layer,room);
      if(time.night)layer(10000,()=>{
        p.rect(1052,0,210,260,'rgba(19,20,76,.46)');
        for(const x of [1086,1119,1144,1169,1202]){
          p.ellipse(x,78,19,25,'#ffaf4329');p.ellipse(x,78,13,17,'#ffe0712b');
        }
        p.ellipse(1144,111,25,11,'#ffcf433d');
      });
    };
  }
  // At the old addresses the doors stay nailed shut. These fronts are part
  // of the approach from the airport, well away from the working doors.
  const lots={austin:216,edmonton:207,santabarbara:217,escondido:60,sandiego:234,carlsbad:228,lajolla:47,boone:49,
    charlotte:101,wilmington:76,losangeles:47,seattle:54,waterloo:215,newyork:38,
    london:240,paris:241,seoul:207,hyderabad:39,changchun:68,shanghai:49,fujian:244,
    yunnan:198,beijing:68,saltlake:49,pasadena:42,woodstock:50,rockyriver:45,chapel:49,greenville:50};
  function condemned(q){
    const {id}=q;
    const c=document.createElement('canvas');c.width=66;c.height=72;
    const a=FarmPlacesArt.kit(c),p=FarmArt.brush(a.d),{r,e,f,box,line,text}=a;
    const snow=['edmonton','boone','changchun'].includes(id);
    const tiles=['seoul','beijing','changchun','shanghai','fujian','yunnan'].includes(id);
    const brick=['newyork','charlotte','london','paris','hyderabad'].includes(id);
    const coast=['wilmington','seattle','waterloo','santabarbara','sandiego','carlsbad','lajolla'].includes(id);
    const iron=['austin','edmonton','losangeles','charlotte','seattle'].includes(id);
    const facade={
      seattle:'#4c7473',santabarbara:'#a16e3b',wilmington:'#9f8a62',waterloo:'#686638',
      austin:'#7c5936',edmonton:'#627c8c',escondido:'#af7646',sandiego:'#488499',boone:'#984b38',
      shanghai:'#76686a',yunnan:'#986554',hyderabad:'#9f3c37',paris:'#66616e'
    }[id]||(tiles?'#988681':brick?'#a65643':'#987353');
    const trim=brick?'#d2a074':tiles?'#a65239':'#bda07a';
    e(33,68,32,3,'#3d233958');
    box(6,23,54,45,facade,dark,trim);
    for(let i=0;i<10;i++){
      r(7,26+i*4,52,1,'#44263962');
      if(brick)for(let j=8+i%2*4;j<57;j+=8)r(j,27+i*4,1,3,'#44263962');
    }
    if(brick && id!=='paris'&&id!=='hyderabad'){
      for(const u of [6,27,54])box(u,12,6,16,facade,dark,trim);
      box(4,17,58,10,facade,dark,trim);
      for(let u=5;u<60;u+=4)r(u,22,2,4,wood);
      box(3,16,60,4,'#535267',dark,cream);
    }else if(coast||snow&&!tiles){
      // Empty river depots, peaked tin roofs and split weatherboards.
      f([[4,27],[33,3],[62,27]],dark);
      f([[8,27],[33,7],[58,27]],facade);
      for(let i=0;i<6;i++)r(11+i*4,25-i*3,44-i*8,1,trim);
      for(const s of [-1,1]){
        line(32,2,32+s*30,24,dark,3);line(32,2,32+s*30,24,snow?'#e8f9ff':'#787464',2);
        if(snow){
          line(32,1,32+s*30,23,'#fffdf5',2);
          for(const j of [19,23,24,29])r(33+s*j,Math.round(j*.73),1,j%6+5,'#d2e7ef');
        }
      }
      if(coast){
        for(const u of [7,21,42,55]){
          r(u,30,3,40,dark);r(u,30,1,37,trim);
        }
        line(7,61,22,65,wood,2);line(41,65,58,59,wood,2);
      }
    }else if(tiles){
      // Broken ridges with a few tiles still clinging to the swept eaves.
      for(let i=0;i<8;i++){
        const x=19-Math.round(i*i*.34),y=9+i*2;
        box(x,y,66-2*x,5,'#354c57',dark,'#5c7a77');
        for(let v=x+4;v<64-x;v+=5)r(v,y+1,1,2,dark);
        if(snow)r(x,y,65-2*x,1,'#e0f4f5');
      }
      for(const u of [4,57]){
        r(u,28,5,40,dark);r(u+1,28,3,40,trim);
        const s=u===4?-1:1;
        line(u+1,25,u+1+s*5,18,dark,2);
        line(u+1-s,24,u+1+s*5-s,18,snow?'#d2e8f5':'#6b8179');
      }
      r(46,13,4,4,dark);
    }else{
      const roof=id==='hyderabad'?'#a54f51':id==='paris'?'#4c5261':'#84444b';
      for(let i=0;i<5;i++){
        const x=12-i*2,y=10+i*3;
        box(x,y,66-2*x,5,roof,dark,'#9b6c54');
        for(let v=x+4;v<64-x;v+=5)r(v,y+1,1,3,dark);
      }
      r(43,14,7,4,dark);r(45,18,3,2,dark);
    }
    box(4,26,58,5,wood,dark,trim);
    // The original enamel press plate is still intact.
    box(23,10,21,21,'#212535',dark,'#b59362');
    FarmWeMarks.ld(p,25,12,17,'#ffe1a1');
    for(const i of [10,43]){
      box(i,35,13,21,'#222230',dark,trim);
      f([[i+2,37],[i+10,37],[i+6,41],[i+5,39],[i+2,43]],'#798585');
      for(const s of [-1,1]){
        const y=44+s*5;
        line(i-1,y,i+11,44-s*5,dark,4);line(i,y+1,i+11,45-s*5,'#b77c46',2);
        r(i+1,y+1,1,1,dark);r(i+11,45-s*5,1,1,dark);
      }
      r(i,56,12,2,wood);
    }
    box(25,34,16,34,'#3e2934',dark,trim);
    for(let u=27;u<40;u+=3)r(u,36,2,31,'#725546');
    // Broken cladding, weeds and the single nail through a torn notice.
    for(const [x,y] of [[8,61],[11,64],[48,59],[16,32],[53,35],[45,65]]){
      r(x,y,4,1,dark);r(x+2,y+1,2,2,dark);
    }
    for(const i of [5,8,15,56,60]){
      const y=58+i%5;
      r(i,y,1,67-y,'#4c553a');r(i-2,y+1,3,2,'#79914f');r(i,y+4,4,2,'#8fa551');
    }
    box(9,31,48,10,'#842f30',dark,trim);text(33,34,'CONDEMNED',cream);
    if(id==='hyderabad'||id==='paris'){
      // Two old shops kept their striped awnings. One corner tore loose.
      for(let i=0;i<13;i++){
        const u=7+i*4,drop=i<4?4-i:0;
        r(u,25+drop,4,6,dark);
        r(u,26+drop,4,4,i%2?'#dca968':id==='paris'?'#884942':'#396059');
      }
    }
    if(tiles&&!snow){
      r(62,29,1,9,dark);e(62,40,3,5,'#8d3030');r(60,37,2,5,'#b95a41');
      r(61,45,2,4,wood);
    }
    if(iron)for(let i=2;i<65;i+=6){
      r(i,65,2,6,dark);r(i,63,1,6,'#536363');
      if(i<19||i>42)r(i,66,6,1,dark);
    }
    r(27,45,14,20,dark);r(27,44,13,17,'#fff2c5');r(28,60,8,3,'#fff2c5');
    r(29,48,9,2,'#b43a32');r(29,52,8,1,wood);r(29,54,9,1,wood);r(29,56,5,1,wood);
    r(32,43,3,4,dark);r(32,43,2,2,'#c7d0bb');
    r(36,57,3,3,'#d74c36');
    return c;
  }
  function place(area,map,time){
    if(!map||!map.targets||map.targets.some(t=>t.id==='we-entry'||t.id==='we-poster'))return;
    const paint=map.paint;
    if(area==='town-walk'){
      const id=FarmTowns.key,x=lots[id];
      if(!x)return;
      const ruin=condemned(door(id));
      map.targets.push({kind:'look',id:'we-poster',label:'Condemned · LD',weCity:id,x,y:128,
        hitbox:{x:x-29,y:62,w:58,h:57}});
      map.paint=function(d,...rest){paint.call(this,d,...rest);d.drawImage(ruin,x-33,51);};
      return;
    }
    const q=addresses.find(a=>a.area===area);
    if(!q)return;
    const {id,x,y,style,label}=q;
    const [w,h]=({church:[166,117],shed:[40,43],attic:[16,65]})[style]||[30,22];
    map.targets.push({kind:'portal',id:'we-entry',to:'we-'+id,label,x,y,arrival:{x,y:y+11},
      dir:style==='church'?'up':undefined,hitbox:{x:x-w/2,y:y-h,w,h}});
    if(style==='church')return extendTown(map);
    if(style==='shed')map.blocks.push({key:'we-shed',x:x-15,y:y-16,w:31,h:10});
    const page=loose(q);
    map.targets.push(page);
    map.paint=function(d,p,clock,now=time,sprites=[],player){
      paint.call(this,d,p,clock,now,sprites,player);
      if(style==='planter')return garden(p,q,page,now.night);
      const t=reduced.matches?1:clock;
      hidden(d,p,q,t);scrap(p,page,q,t);
    };
  }
  function use(t){
    if(t.id==='we-page'){FarmWeNotices.leaf(t.weCity);return true;}
    if(t.id==='we-poster'){FarmWeNotices.poster(t.weCity);return true;}
    if(t.id!=='we-board')return false;
    const line=FarmPage.turn('we-sign',[
      'The biscuits are free. Please stop icing “tax exempt” on them. It’s the building that qualifies.',
      'Ages five to ninety-five. If you are ninety-six, please come in and teach us how.',
      'Our treasurer has moved the collection plate to the windowsill. We’re growing beans in it.'
    ]);
    FarmPage.scene('Church of We',['We promise we’re a church.',line],[
      ['Open the doors',()=>{closeModal();FarmGame.walkTo({kind:'portal',id:'we-entry'});},'we-enter'],
      ['Step away',closeModal]
    ]);
    return true;
  }
  return {door,street,place,use};
})();

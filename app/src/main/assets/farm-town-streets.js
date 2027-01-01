/* A street plan for each city. Public sites follow latitude and longitude.
   The house lots are fictional and stay within a short walk of arrivals. */
'use strict';
window.FarmTownStreets=(()=>{
  // In addition to the two old district entrances, let the player find
  // individual destinations on foot. Keep private rooms behind their doors.
  const extra={
    austin:[
      ['jing-landing','PEAR TREE','porch'],['panera','PANERA','cafe'],['ihop','IHOP','market'],
      ['cowboys','COWBOYS FIT','deco'],['heb','H E B','mercado'],['school','PRESCHOOL','porch'],
      ['call-street','HOSPITAL','deco']],
    wilmington:[
      ['parents','MARK AND SUSIE','parents'],['neighbor-jarrod-yard','JARROD','jarrod'],
      ['neighbor-gage','GAGE','porch'],['neighbor-nash','NASH','lodge'],['neighbor-scott','SCOTT','porch'],
      ['wrightsville','WRIGHTSVILLE','water'],['food-riverwalk','RIVERWALK','water'],['food-downtown','DOWNTOWN','walk'],
      ['nhrmc','NEW HANOVER HOSPITAL','hospital'],
      ['teeter','HARRIS TEETER','teeter'],['food-mall','INDEPENDENCE MALL','deco'],['food-pine-valley','PINE VALLEY LIBRARY','college'],
      ['winter-park','WINTER PARK','school'],['roland-grise','ROLAND-GRISE','school'],['hoggard','HOGGARD','school'],
      ['food-star','YELLOW STAR','cafe'],['food-crown','THE CROWN','market'],['food-fries','GOLDEN FRIES','mercado']],
    edmonton:[
      ['ualberta-cab','CAB','college'],['ualberta-legislature','LEGISLATURE','dome'],
      ['ualberta-churchill','CHURCHILL','walk'],['campus-snow','WINTER TERM','walk'],
      ['campus-shelves','LIBRARY','college']],
    santabarbara:[
      ['iv-beehive','BEEHIVE','lodge'],['iv-houses','RENTALS','porch'],['iv-abrego','ABREGO','walk'],
      ['iv-plaza','BAGEL CAFE','cafe'],['iv-coast','DEL PLAYA','water'],['iv-labyrinth','LABYRINTH','park'],
      ['santabarbara','UCSB','mission'],['campus-courtyard','COURTYARD','walk'],['campus-tide','LOW TIDE','water']],
    escondido:[['cherokee-plaza','PLAZA','mercado'],['safari-park','SAFARI PARK','park']],
    boone:[['boone-walker','WALKER HALL','college'],['boone-garwood','GARWOOD','college']],
    losangeles:[['losangeles-monterey','MONTEREY PARK','walk'],['losangeles-elac','ELAC','college']],
    newyork:[['exchange-street','WALL STREET','walk']],
    london:[['london-city','CITY OF LONDON','walk']],
    hyderabad:[['hyderabad-fish','RAJENDRANAGAR','walk']],
    yunnan:[['yunnan-stone','STONE FOREST','park']],
    beijing:[['beijing-palace','PALACE','gate'],['beijing-park','TEMPLE OF HEAVEN','park']]
  };
  const openAir={
    'carlsbad-trails':'park','la-jolla-nobel':'walk','la-jolla-bluff':'walk',
    town:'walk','family-nc':'walk','food-row':'walk','cherokee-lane':'walk','iv-street':'walk',
    'san-diego-city':'water','san-diego-zoo':'park','london-river':'water','paris-river':'water',
    'shanghai-bund':'water','shanghai-garden':'park','fujian-coast':'water','yunnan-hills':'park',
    'changchun-park':'park','beijing-square':'walk','duck-pond':'water'
  };
  const home=/^(outside|family-nc|parents|neighbor-|cherokee-lane|iv-beehive|iv-houses|grandma|briarwood|jing-landing|beijing-lobby|fujian-village)|-home$/;
  const labels={'cep-court':'UCSB CEP','london-street':'WESTMINSTER','london-river':'THAMES',
    'family-nc':'FAMILY STREET','iv-street':'PARDALL','edmonton':'FOUNTAIN','san-diego-city':'WATERFRONT'};
  const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  // Give the most widely separated sites the most space, but preserve the
  // order of even very close neighbors. Partition each sorted axis into runs
  // of adjacent lots. A pair may share a street or an avenue, never both.
  function bands(sites,axis,slots){
    const order=sites.map((s,i)=>i).sort((a,b)=>sites[a][axis]-sites[b][axis]);
    const n=sites.length,lo=sites[order[0]][axis],hi=sites[order.at(-1)][axis];
    const goal=order.map((i,j)=>(slots-1)*(.57*j/Math.max(1,n-1)+.43*(sites[i][axis]-lo)/(hi-lo||1)));
    const variants=[],values=[];
    function add(j,k,cost){
      if(j===n){variants.push({values:values.slice(),cost});return;}
      const min=n>=slots?Math.max(k-1,slots-n+j):k;
      const max=n>=slots?Math.min(k,slots-1):slots-n+j;
      for(let v=Math.max(0,min);v<=max;v++){
        values[order[j]]=v;
        add(j+1,v+1,cost+(goal[j]-v)**2);
      }
    }
    add(0,0,0);
    return variants.sort((a,b)=>a.cost-b.cost);
  }
  function project(sites,nx,ny){
    const columns=bands(sites,'east',nx),rows=bands(sites,'south',ny);
    const taken=new Uint8Array(nx*ny);
    let best=Infinity,choice;
    for(const col of columns){
      if(col.cost>=best)break;
      for(const row of rows){
        if(col.cost+row.cost>=best)break;
        taken.fill(0);
        let ok=true;
        for(let i=0;i<sites.length;i++){
          const lot=row.values[i]*nx+col.values[i];
          if(taken[lot]){ok=false;break;}
          taken[lot]=1;
        }
        if(ok){best=col.cost+row.cost;choice=[col.values,row.values];break;}
      }
    }
    if(!choice)return false;
    for(const [i,s] of sites.entries()){
      s.u=choice[0][i];s.v=choice[1][i];
      // A few pixels of setback keep north/south and east/west readable
      // within a block, even for venues on the same side of a square.
      const bias=(axis,key)=>sites.reduce((n,b,j)=>n+(choice[axis][j]===choice[axis][i]?Math.sign(s[key]-b[key]):0),0);
      s.dx=2*bias(0,'east');s.dy=2*bias(1,'south');
    }
    return true;
  }
  function plan(c,legs,t){
    const coords=FarmTownCoordinates[c.id],coach=c.id==='boone';
    const entries=[
      ['airport',c.id==='pyongyang'?'비행장':coach?'AIRPORT BUS':'AIRPORT','airport','town-walk'],
      [c.left,c.l,'left',c.left==='family-nc'?'neighbor-street':c.left],
      coach?['duck-pond','DUCK POND','water','boone']:[c.right,c.r,'right'],
      ...(extra[c.id]||[])
    ];
    if(c.id==='pyongyang'&&FarmDogs.day(t)>=19760101)
      entries.push(['pyongyang-palace',FarmPyongyang.palaceName(FarmDogs.day(t)),'deco']);
    const sites=entries.map(([id,name,kind,to=id])=>{
      const point=coords[id];
      return {id:id==='neighbor-jarrod-yard'?'jarrod-yard':id,to,kind:openAir[id]||kind,name:labels[id]||name,
        home:home.test(id),east:point?.[1],south:point?-point[0]:undefined};
    });
    const mapped=sites.filter(s=>s.east!=null),local=sites.filter(s=>s.east==null).sort((a,b)=>Number(b.home)-Number(a.home)||Number(a.kind==='walk')-Number(b.kind==='walk'));
    const nx=sites.length>6?5:4;
    // The public map and the unmarked house lots must all fit. Wilmington
    // filled its fourth row before the medical center joined the map.
    let ny=Math.max(sites.length>6?4:3,Math.ceil(sites.length/nx));
    if(!project(mapped,nx,ny)){
      // Additional addresses in a later edition can require another block.
      ny++;
      if(!project(mapped,nx,ny))throw Error('Overlapping town sites in '+c.name);
    }
    const w=nx*138+68,h=ny*140+170;
    const x=u=>103+138*u,y=v=>211+140*v;
    const slots=[];
    for(let v=0;v<ny;v++)for(let u=0;u<nx;u++){
      if(!mapped.some(s=>s.u===u&&s.v===v))slots.push({u,v,x:x(u),y:y(v)});
    }
    const airport=sites[0];
    const hub={x:x(airport.u),y:y(airport.v)};
    const middle={x:w/2,y:(h+92)/2};
    for(const site of local){
      const close=site.home?hub:middle;
      const score=b=>distance(b,close)+.34*distance(b,middle)+(site.home&&Math.abs(b.y-hub.y)<5?-48:0)+
        (site.home&&(b.u===0||b.u===nx-1)&&(b.v===0||b.v===ny-1)?145:0);
      slots.sort((a,b)=>score(a)-score(b));
      Object.assign(site,slots.shift());
    }
    for(const s of mapped){s.x=x(s.u)+s.dx;s.y=y(s.v)+s.dy;}
    const avenues=Array.from({length:nx+1},(_,i)=>x(i)-69);
    const streets=Array.from({length:ny+1},(_,i)=>y(i-1)+27);
    const spawn={x:avenues[Math.floor(nx/2)],y:streets[Math.ceil(ny/2)]};
    const exits=legs.map(l=>({...l,x:l.dy?avenues[Math.round(nx/2+l.dx*(nx-2)/2)]:l.dx<0?17:w-17,
      y:l.dy<0?96:l.dy>0?h-58:streets[Math.floor(ny/2)]+12}));
    return {w,h,sites,airport,avenues,streets,slots,exits,spawn};
  }
  // Reuse only the last block of painted scenery when stepping in and out
  // of a shop. A different city, time of day or season changes its skyline.
  let last;
  function make(c,t,legs){
    const layout=plan(c,legs,t),{w,h,sites,exits,spawn}=layout;
    const fish=sites.find(s=>s.id==='hyderabad-fish');
    if(fish&&FarmDogs.day(t)>=20120401)fish.name='FISH BUILDING';
    const key=[c.id,t.year,t.month,t.day,t.minutes,t.night,t.christmas].join('/');
    // A playable visit needs fresh tool targets, including when only
    // one prop has changed since the previous walk through the square.
    let scene=last;
    if(scene?.key!==key||window.FarmMaterials?.collecting){
      const canvas=Object.assign(document.createElement('canvas'),{width:w,height:h});
      const a=FarmPlacesArt.kit(canvas);
      scene={key,canvas,...FarmJunction.square(a,c,t,layout)};
      if(!window.FarmMaterials?.collecting)last=scene;
    }
    const {canvas,move}=scene,blocks=scene.blocks.slice();
    const traffic=c.id==='wilmington'&&FarmWilmingtonCars.street(t,w,spawn.y);
    const korea=c.id==='pyongyang';
    const targets=sites.map(({x,y,id,name,kind,to})=>{
      const airport=id==='airport',walk=['walk','water','park'].includes(kind),wide=kind==='teeter'||kind==='hospital'?56:kind==='jarrod'||kind==='parents'?60:airport?33:47;
      const label=airport?(korea?'평양국제비행장':c.id==='boone'?'Charlotte airport bus':'Airport · '+c.code):name;
      if(!walk)blocks.push({key:id,x:x-wide,y:y-(airport?44:68),w:wide*2,h:airport?37:61});
      const doorX=kind==='jarrod'?x-21:x;
      return {kind:'portal',townLink:true,street:true,id,to,x:doorX,y,label,dir:'up',arrival:{x:doorX,y:y+26},
        arriveAt:id==='duck-pond'?'pond':undefined,
        verb:korea?(airport?'비행장으로':'들어가기'):airport?(c.id==='boone'?'Walk to bus':'Walk to airport'):walk?'Walk on':'Enter',
        hitbox:{x:x-wide,y:y-(walk?48:85),w:wide*2,h:walk?53:90}};
    });
    for(const {id,dx,dy,x,y,to,abbr} of exits){
      const name=korea?'압록강 · 장춘 방면':to.id==='pyongyang'?'Yalu River · 평양':'Walk to '+to.name;
      targets.push({kind:'portal',townLink:true,next:to.id,id,label:korea?name:abbr+' · '+name,verb:name,x,y,
        dir:dy?(dy<0?'up':'down'):dx<0?'left':'right',arrival:{x:x-dx*21,y:y-dy*20},
        // Include the full name board above a southern arrow while
        // leaving the lower edge clear for the landscape Select/Start pair.
        hitbox:{x:Math.max(0,Math.min(w-76,x-38)),y:y-(dy>0?31:24),w:76,h:38}});
    }
    return {name:c.place,w,h,avenues:layout.avenues,streets:layout.streets,targets,blocks,spots:{},seats:[],spawn,bounds:{x:6,y:87,w:w-12,h:h-94},
      paint(d,p,clock,now){d.drawImage(canvas,0,0);move(p,clock,now);if(traffic)traffic(d,clock);}};
  }
  return {make,plan};
})();

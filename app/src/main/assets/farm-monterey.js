/* Two stops share a timetable. The family directory, date jumps and street
   casting all ask FamilyHistory for the same person. */
'use strict';
window.FarmMonterey=(()=>{
  const {show,scene,text,fine,canvas,animate}=FarmPage;
  const garvey='losangeles-monterey',elac='losangeles-elac';
  const places={[garvey]:'Monterey Park · Garvey Avenue',[elac]:'East Los Angeles College · ELAC'};
  const has=id=>Object.hasOwn(places,id);
  // Estimated terms using the 2013–14 and 2014–15 district calendars
  // (L.A. Valley College catalogs, p. 3). The birthday handoff takes priority.
  const terms=[
    [20130826,20131215,'Fall 2013','I wrote down the room number, then found three buildings with that room number. Walk with me?'],
    [20140210,20140609,'Spring 2014','I keep a list of words I have to look up twice. “Reinforcement” is on here four times.'],
    [20140902,20141221,'Fall 2014','I’m going to study evolutionary psychology. How do children figure out who to trust?'],
    [20150209,20150607,'Spring 2015','I drew a line all the way up the coast to Santa Barbara. My thumb covers the whole trip.']
  ];
  const term=n=>terms.find(([from,to])=>n>=from&&n<=to);
  const where=(t,n)=>t.weekday&&t.minutes>=480&&t.minutes<1020&&term(n)?elac:garvey;
  const leave=['Step away',()=>closeModal(),'leave'];
  function make(id,t){
    const campus=id===elac,w=400,h=264;
    const targets=[],seats=[],blocks=[];
    function door(key,to,label,x){
      targets.push({id:key,kind:'portal',to,label,x,y:224,dir:'down',
        arrival:{x,y:199},hitbox:{x:x-36,y:208,w:72,h:32}});
    }
    function shop(key,label,x){
      targets.push({id:key,monterey:id,kind:'look',label,x,y:141,hitbox:{x:x-49,y:56,w:98,h:85}});
    }
    if(campus){
      shop('museum','Vincent Price Art Museum',78);
      shop('board','East Los Angeles College · Bulletin board',200);
      shop('library','Helen Miller Bailey Library',322);
      door('exit',garvey,'Garvey Avenue · Monterey Park',200);
    }else{
      shop('bakery','麵包坊 · Bakery',78);
      shop('tea','茶屋 · Tea house',200);
      shop('market','生鮮市場 · Market',322);
      door('exit','losangeles-street','Griffith Observatory',145);
      door('elac',elac,'East Los Angeles College',245);
    }
    if(FarmFamilyHistory.residence('mei',t)===id)
      seats.push({x:campus?246:145,y:173,face:campus?'left':'right',fixed:true});
    seats.push({x:300,y:182,path:[{x:300,y:182},{x:346,y:168}]},{x:65,y:187,face:'right',fixed:true});
    return {name:places[id],w,h,bounds:{x:10,y:133,w:380,h:122},targets,blocks,seats,spots:{},
      spawn:{x:200,y:195},paint:FarmMontereyArt.map(id,t,w,h)};
  }
  function locals(id,t,local){
    const list=FarmFamilyHistory.people(id,t);
    if(!t.night){
      const person=(key,name,age,sex,preset,shirtColor,line)=>({
        ...local('monterey-'+key,name,age,sex,preset,{shirtColor,hat:0}),line
      });
      if(id===garvey)list.push(
        person('chen','Mrs. Chen',58,'Female',6,'#2c786d','我從台北來的。 My first week here, I called my sister in Taipei from a pay phone right here. Now she lives upstairs.'),
        person('yan','Yan',31,'Female',2,'#b2523b','剛出爐！ The tarts just came out. Hold the tin by the edges. The middle still wobbles.'));
      else list.push(
        person('luis','Luis',21,'Male',8,'#266048','Grab a study room upstairs. I’ll bring the whiteboard markers. Last time we got three dried-up ones.'),
        person('lin','Lin',19,'Female',7,'#93476b','My dad wanted a picture of my first day here. He got the whole building and half my head.'));
    }
    return list.map(p=>({...p,monterey:id}));
  }
  function meet(p,t){
    const mei=p.historyId==='mei',n=FarmDogs.day(t),course=term(n);
    const say=(line,choices=[])=>show(mei?'梅玫 · Mei Mei':p.name,
      '<div class="life-speaker">'+avatar(p,'life-portrait')+'<div>'+
      (mei?fine((course?course[2]+' · ':'')+'Age '+p.age):'')+text(line)+'</div></div>',[...choices,leave],'talk');
    if(!mei)return say(p.line);
    const words=n%10000===411?'今天我過生日！ I’m '+p.age+' today. Pick a cake. I’ll make tea.':
      p.monterey===elac?course[3]:t.night?'北京那邊是白天。 It’s daytime in Beijing. I come out here to call home so I don’t wake everybody up.':
      '這裡也有蛋撻！ I ordered one for the walk home. Then I ate it right here, so I ordered another one.';
    const detail=Array.isArray(p.historyLine)?p.historyLine[t.day%p.historyLine.length]:p.historyLine;
    return say(words,[['Stay a minute',()=>say(detail),'stay']]);
  }
  function print(close){
    const root=show('Vincent Price Art Museum',canvas(164,82,'A print of the valley in two colors')+
      text(close?'The hills break up into little strokes of ink. There’s a thumbprint in the corner.':'Two ridges in the San Gabriel Valley. One violet, one blue.'),[
        [close?'Step back':'Look closer',()=>print(!close),'zoom'],leave]);
    animate(root,({rect:r,ellipse:e,poly:f})=>{
      r(0,0,164,82,'#422840');r(3,3,158,76,'#ffeab5');
      if(close){
        for(let i=0;i<21;i++)r(9+i*7,12+(i%5)*3,5,54-(i%5)*3,i<9?'#794d82':'#286881');
        for(let i=7;i>0;i--)e(137,60,i+1,i+3,i%2?'#ac5460':'#ffc782');
      }else{
        r(9,9,146,64,'#ffb863');e(106,30,14,14,'#fff4c8');
        f([[9,42],[51,24],[115,54],[155,29],[155,73],[9,73]],'#794d82');
        f([[9,54],[62,64],[123,41],[155,46],[155,73],[9,73]],'#286881');
        for(let i=0;i<21;i++)r(10+7*i,70,5,1,'#ffeab5');
      }
    },0);
  }
  function use(o,t){
    const current=FarmFamilyHistory.residence('mei',t),course=term(FarmDogs.day(t));
    const meetUp=has(current)&&current!==o.monterey&&[current===elac?'Meet Mei Mei at ELAC':'Meet Mei Mei on Garvey',
      ()=>FarmGame.visitPlace(current),'meet-mei'];
    const read=(line,choices=[])=>scene(o.label,line,[...choices,leave]);
    switch(o.id){
      case 'board':return read(['1301 Avenida Cesar Chavez · Monterey Park',
        course?course[2]+' · Study groups meet in the Bailey Library.':'A campus map curls up at the corners. Somebody has circled the library in green.'],[meetUp]);
      case 'museum':return print(false);
      case 'library':return read('On the study room whiteboard somebody has drawn a flower with a face. There’s a pen on the ledge.',[
        ['Draw a second flower',()=>read('You give it glasses. The first one finally has somebody to look at.'),'draw']]);
      case 'bakery':return read('A pair of tongs hangs over the tray. The sign says 蛋撻, two for the price of one.',[
        ['Take two',()=>read('The paper bag goes translucent in two little circles.'),'tarts'],meetUp]);
      case 'tea':return read('The woman behind the counter holds up a scoop of ice. “多少冰？”',[
        ['少冰 · A little',()=>read('Three cubes knock against the side of the cup.'),'some'],
        ['去冰 · None',()=>read('She fills the cup to the brim with tea.'),'none']]);
      case 'market':return read('A handwritten sign says 今天特價. The oranges are on sale. A little boy is translating it for his dad, who wrote it.');
    }
  }
  return {has,where,locals,make,meet,use};
})();

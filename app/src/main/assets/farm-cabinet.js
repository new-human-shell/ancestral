/* The object is tied to the event, including in older stories. A score can
   improve without producing a second copy of somebody's letter. */
'use strict';
Object.assign(FarmKeepsakes,(()=>{
  const {get,show,scene,text,fine,group,today,canvas}=FarmPage;
  const exhibits={
    'foosball-five':['The fifth bead','bead'],'riverwalk-float':['Striped fishing float','float'],
    'mill-paddle':['Waterworn paddle sliver','stick'],'wharf-sketch':['Folded harbor sketch','print'],
    'briar-bank':['Receipt for a steak','ticket'],'briar-ribbon':['Petie’s blue ribbon','ribbon'],
    'briar-sitting':['The family sitting','print'],'briar-grown':['Luna’s thumbprint','print'],
    'coast-tape':['Glove box cassette','tape'],'coast-later':['Two addresses on a napkin','print'],
    'coast-mail':['Last envelope on the coast','letter'],'coast-all':['Eight postmarks','ticket'],
    'ferry-night':['Night crossing ticket','ticket'],'ferry-luna':['A page with two signatures','letter'],
    'san-diego-stamps':['Luna’s zoo stamp book','book'],'asia-jianzi':['Feathered shuttlecock','float'],
    yuanyang:['Terrace stone','stone'],'school-first':['First day’s roll','letter'],
    'lot-open':['Ticket office key','key'],'lot-every':['Punched conductor’s card','ticket'],
    'lot-year':['A year of Saturdays','book'],'hill-chisel':['Engraved chip','stone'],
    'hill-unasked':['Returned parcel','letter'],'river-shards':['Fragment of the old wall','stone'],
    'river-twelve':['The two calendars','book'],'river-trade':['Market basket','basket'],
    'measure-roof':['Bathhouse bell','bell'],'measure-loan':['Returned experiment','letter'],
    'paw-first':['Jing’s first reel','tape'],'paw-lid':['Orange thread','ribbon'],
    'paw-splice':['Two orders of the same film','tape'],'paw-camera':['Empty room print','print'],
    'fold-answer':['A reply from under the chair','letter'],'fold-both-skies':['Double exposure','print'],
    'all-thursday':['Dining car ticket','ticket'],'nhs-coins':['Nellie’s penny','bead']
  };
  function keep(id,title,caption){
    if(FarmLife.visiting||!id||!title)return false;
    const box=get('finds',{});
    if(Object.hasOwn(box,id))return false;
    const saved=FarmLife.merge({finds:{...box,[id]:{title,caption,day:today()}}});
    if(saved)toast('Kept · '+title);
    return saved;
  }
  function collection(){
    const entries=new Map();
    for(const [id,m] of Object.entries(get('finds',{}))){
      if(m&&typeof m.title==='string'&&typeof m.caption==='string')
        entries.set(id,{...m,id,kind:id.startsWith('briar-plate:')?'plate':'print'});
    }
    for(const x of get('journal',[])){
      if(!x||!Object.hasOwn(exhibits,x.id)||typeof x.caption!=='string')continue;
      const [title,kind]=exhibits[x.id];
      entries.set(x.id,{...x,title,kind});
    }
    for(const key of FarmBriar.plates()){
      const id='briar-plate:'+key,q=FarmBriar.room(key);
      if(!q||entries.has(id))continue;
      entries.set(id,{id,title:q.title+' · Glass negative',caption:q.mark+'.',kind:'plate'});
    }
    return entries;
  }
  const rack=()=>get('display',[]), built=()=>Array.isArray(get('display',null));
  const back=['Back to the backpack',()=>FarmYard.pack(),'pack'];
  function sketch(c,objects,stands){
    const {r,e,line,box,f}=FarmPlacesArt.kit(c),ink='#382737',red='#d65d43',paper='#fff4cb',gold='#ffbf50',sky='#64bfc3';
    if(c.height>44){
      const color=get('bouquet','').includes('tulip')?'#ff94aa':get('bouquet','').includes('orchid')?'#cb94f0':gold;
      for(const u of [-7,0,7]){line(80,15,80+u,u?8:5,'#609d46',2);e(80+u,u?8:5,4,4,color);e(80+u,u?8:5,1,1,ink);}
      box(75,11,11,8,sky,ink,paper);r(74,11,13,2,sky);c.getContext('2d').translate(0,18);
    }
    box(0,1,160,42,'#99522f',ink,'#f4bd77');
    for(let i=0;i<5;i++){
      const x=18+i*31,m=objects[i];
      box(x-14,6,29,31,m?'#452d36':'#674137','#703324');
      r(x-13,34,27,2,'#bc7140');r(x-13,36,27,1,'#ffcb7e');
      if(!m){if(!stands)r(x-4,20,8,1,'#a1754f');continue;}
      e(x,32,10,2,ink);
      switch(m.kind){
        case 'ticket':case 'letter':
          box(x-11,13,22,17,paper,ink,gold);
          if(m.kind==='ticket'){
            for(let u=-8;u<10;u+=4)r(x+u,16,2,2,'#994842');
            for(let v of [-11,8])e(x+v,21,2,2,'#452d36');
            r(x-6,22,12,2,'#bb6a43');r(x-5,26,9,1,ink);
          }else{
            line(x-10,14,x,23,'#b4744e');line(x+9,14,x,23,'#b4744e');e(x,23,3,3,red);
          }break;
        case 'float':r(x-1,10,2,22,paper);e(x,20,5,8,red);r(x-5,18,11,4,paper);break;
        case 'tape':box(x-12,14,24,16,'#1e2936',gold);r(x-10,16,20,8,sky);
          for(let u of [-6,6]){e(x+u,20,3,3,ink);r(x+u,19,1,2,paper);}r(x-6,27,12,1,paper);break;
        case 'stick':line(x-8,28,x+7,11,'#b16a3a',4);line(x-7,28,x+7,12,gold);break;
        case 'bell':e(x,14,5,4,gold);box(x-7,15,15,12,gold);r(x-9,26,19,2,paper);e(x,30,2,2,gold);break;
        case 'basket':e(x,19,9,8,gold);e(x,19,7,6,'#452d36');box(x-10,19,21,11,'#c88148');r(x-9,20,19,3,gold);break;
        case 'key':e(x-6,15,5,5,gold);e(x-6,15,2,2,ink);line(x-3,18,x+8,29,gold,3);line(x+5,27,x+2,30,gold,2);break;
        case 'ribbon':for(const u of [-1,1])line(x,21,x+6*u,30,'#4e88db',3);
          e(x,17,8,8,'#5688df');e(x,17,5,5,gold);r(x-2,15,4,2,paper);break;
        case 'bead':case 'stone':
          e(x,23,9,8,m.kind==='stone'?'#98a7aa':m.caption.includes('blue')?'#5274b5':red);
          e(x-3,20,3,2,paper);if(m.kind==='bead')e(x,24,3,3,ink);break;
        case 'book':box(x-8,10,17,22,red);r(x-5,10,1,21,gold);r(x-2,14,9,3,paper);r(x-5,28,13,2,paper);break;
        default:{
          const neg=m.kind==='plate';
          box(x-10,10,21,22,neg?sky:paper);r(x-8,12,17,15,neg?ink:sky);
          e(x+4,16,2,2,neg?'#df8375':gold);f([[x-8,26],[x,17],[x+8,26]],neg?paper:'#58834d');
          if(m.id.startsWith('dog-photo:')){e(x,21,5,5,paper);e(x-4,20,2,4,ink);e(x+4,20,2,4,ink);r(x-1,22,2,2,ink);}
        }
      }
    }
  }
  function cabinet(){
    const objects=collection(),visible=rack().map(id=>objects.get(id)).filter(Boolean);
    const rows=[...objects.values()].map(m=>[m.title,()=>inspect(m),'object-'+m.id,m.day]);
    const head=built()?'Your cabinet · '+visible.length+' of 5 on display':'Your first five finds';
    const root=show('Things worth keeping',canvas(160,get('bouquet','')?62:44,head)+(get('bouquet','')?fine('In the vase · '+get('bouquet','')):'')+fine(head+' · '+objects.size+' collected')+
      text(!objects.size?'Turn over a dog’s photograph in Grandma’s pasture, or untangle the line on Wilmington’s Riverwalk.':
        built()?'Choose an object to read its story or change the display.':'The bag keeps every find. Build a cabinet to choose what goes on the shelf.'),[
      rows.length>0&&group('Look through the collection',rows),
      visible.length>0&&group('On display',visible.map(m=>[m.title,()=>inspect(m),'shelf-'+m.id])),
      !built()&&['Build a cabinet',()=>FarmKeepsakes.plan('cabinet'),'build-case','3 wood · 1 grass'],back],'yard');
    sketch(root.querySelector('canvas'),built()?visible:[...objects.values()].slice(0,5),built());
  }
  function inspect(m){
    const pinned=rack().includes(m.id),dog=m.id.startsWith('dog-photo:')&&m.id.slice(10);
    const move=()=>{
      const old=rack(),out=old.includes(m.id)?old.filter(i=>i!==m.id):[...old,m.id];
      if(out.length>5)return toast('Take one thing down first.');
      if(FarmLife.merge({display:out}))cabinet();
    };
    show(m.title,text(m.caption)+fine(m.day||'An earlier find'),[
      dog&&FarmBriar.hasPhoto(dog)&&['Open the photograph',()=>FarmBriar.photograph(dog,()=>inspect(m),false,'Back to my collection'),'photo'],
      built()&&(pinned||rack().length<5)&&[pinned?'Take off the shelf':'Put on the shelf',move,'display'],
      ['Back to the collection',cabinet,'collection']],'yard');
  }
  return {keep,collection,cabinet};
})());

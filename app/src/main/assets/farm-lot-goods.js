/* The lot behind the station. A market is one Saturday per month.
   Advancing it is entirely voluntary and only changes this little lot. */
'use strict';
window.FarmLotGoods=(()=>{
  const list=[
    ['fruit','Pears',3,'Pear'],['wood','Boards',3,'Board'],['cloth','Cloth',4,'Cloth'],['paper','Paper',3,'Paper'],
    ['pie','Pies',7,'Pie'],['seat','Stools',7,'Stool'],['kite','Kites',8,'Kite'],['book','Books',7,'Book']
  ];
  // Directory order is the order of work. The first four make supplies,
  // the middle four make gifts, and the last four use them for a crowd.
  const sites=[
    ['pear','Pear orchard','PEARS',8,{},'fruit',3,'tea','A long ladder, tied at the top with a piece of old silk.'],
    ['yard','Salvage yard','WOOD',8,{},'wood',3,'horse','There’s a very good table in here somewhere.'],
    ['loom','Weaving shed','LOOM',9,{},'cloth',3,'air','The shuttle goes out with one thread on it and comes home with another.'],
    ['mill','Paper mill','PAPER',8,{},'paper',3,'read','An old newspaper comes out clean on the other end.'],
    ['oven','Pie window','PIE',12,{fruit:2},'pie',2,'pear','Windows open on both sides so you can smell it from the train.'],
    ['shop','Chair shop','STOOLS',12,{wood:2},'seat',2,'yard','One of the stools is just tall enough for a child to see over the counter.'],
    ['kite','Kite maker','KITES',13,{cloth:1,paper:1},'kite',2,'loom','A little hole in the tail for the wind to whistle through.'],
    ['book','Book wagon','BOOKS',12,{paper:2},'book',2,'mill','All the stories have room in the margin to disagree.'],
    ['tea','Tea garden','TEA',17,{pie:1},'',14,'oven','Four seats, an open jar of spoons and the sound of clinking.'],
    ['horse','Carousel','RIDE',19,{seat:1},'',15,'shop','You can tell where they cut a stool to fit the saddle.'],
    ['air','Flying school','FLY',18,{kite:1},'',16,'kite','The smallest children go first. The man with the flag is terribly serious about this.'],
    ['read','Reading room','READ',17,{book:1},'',14,'book','A library card comes with a dry place to sit.']
  ];
  const goods=list.map(p=>p[0]),keys=sites.map(p=>p[0]);
  const item=k=>list[goods.indexOf(k)];
  const title=k=>item(k)[1];
  const def=k=>sites[keys.indexOf(k)];
  const name=k=>def(k)[1];
  const valid=k=>keys.includes(k);
  const idx=k=>keys.indexOf(k);
  const stage=k=>Math.floor(idx(k)/4);
  const need=k=>def(k)[4];
  const partner=k=>def(k)[7];
  const output=k=>def(k)[5];
  const batch=k=>def(k)[6];
  const next=k=>keys[(idx(k)+4)%12];
  const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
  function stock(s={}){
    return Object.fromEntries(goods.map(k=>[k,Math.max(0,Math.floor(+s[k]||0))]));
  }
  const rows=o=>goods.filter(k=>o[k]>0);
  const short=(o,s)=>stock(Object.fromEntries(rows(o).map(k=>[k,o[k]-(s[k]||0)])));
  const covers=(s,o)=>!sum(short(o,s));
  const words=o=>rows(o).map(k=>o[k]+' '+(o[k]===1?item(k)[3]:title(k)).toLowerCase()).join(' · ');
  function add(s,o,n=1){
    for(const k of rows(o))s[k]=(s[k]||0)+n*o[k];
  }
  const times=(o,v)=>Object.fromEntries(rows(o).map(k=>[k,o[k]*v]));
  const price=(k,level=1)=>Math.round(def(k)[3]*[0,1,1.5,2.5][level]);
  const value=site=>site?Array.from({length:site.level},(_,i)=>price(site.type,i+1)).reduce((m,n)=>m+n,0):0;
  const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const label=day=>months[day%12]+' · Year '+(1+Math.floor(day/12));
  const seasons=['Winter','Spring','Summer','Autumn'];
  const season=day=>Math.floor(((day+1)%12)/3);
  const colors=['Vermilion','Bluebird','Juniper','Marigold','Mulberry','Lilac'];
  const areas=['lot-market','lot-hall','lot-pier'];
  const places=['The lot behind the station','The ticket office','The river landing'];
  const ground=i=>'ABCDE'[i%5]+(Math.floor(i/5)+1);
  const inside=i=>Number.isInteger(i)&&i>=0&&i<20;
  const distance=(a,b)=>Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5));
  return {list,sites,goods,keys,item,title,def,name,valid,idx,stage,need,partner,output,batch,next,sum,
    stock,rows,short,covers,words,add,times,price,value,months,label,seasons,season,colors,areas,places,ground,inside,distance};
})();

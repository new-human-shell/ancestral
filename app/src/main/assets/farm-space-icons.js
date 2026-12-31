/* Shared pixel marks for Space Time. The map, portraits and weather already
   know how to draw their own places, people and clouds. */
'use strict';
window.FarmSpaceIcons=(()=>{
  const ink='#141733',paper='#fff3c5',gold='#ffc456',orange='#cb6635',mint='#89ebcc',
    sky='#70c8ff',leaf='#58b86e',rose='#ef657d',plum='#864881',ocean='#3474bb';
  function paint(c,key){
    if(typeof key==='function')return key(c);
    if(key.startsWith('city:'))return FarmCityIcons.draw(c,key.slice(5));
    if(key.startsWith('map:')){
      const [,icon,n]=key.split(':');
      return FarmOverworldArt.stamp(c,icon,Number(n)||0);
    }
    const {r,e,f,box,line}=FarmPlacesArt.kit(c);
    const sparkle=(x,y,w=2)=>{r(x-w,y,w*2+1,1,gold);r(x,y-w,1,w*2+1,gold);r(x,y,1,1,paper);};
    const person=(x,y,hair,face,coat)=>{
      box(x-5,y+5,11,7,coat,ink);r(x-3,y+4,7,3,coat);r(x-1,y+4,3,4,paper);
      box(x-4,y-4,9,10,face,ink);r(x-5,y-3,2,5,hair);r(x-4,y-4,9,3,hair);r(x-3,y-5,6,1,hair);
      r(x+3,y-2,1,2,hair);r(x-2,y+1,1,2,ink);r(x+2,y+1,1,2,ink);
    };
    switch(key){
      case 'space':
        e(15,16,13,13,ink);e(15,16,12,12,ocean);e(14,14,10,10,sky);
        f([[5,10],[11,6],[16,6],[16,10],[13,10],[12,14],[9,14],[9,17],[6,16]],leaf);
        f([[11,16],[17,18],[14,24],[12,22]],leaf);
        f([[25,10],[21,12],[19,11],[17,17],[22,18],[22,22],[26,17]],leaf);
        r(9,8,4,1,mint);r(15,5,4,1,paper);r(5,14,2,1,paper);
        sparkle(25,5);sparkle(4,23,1);break;
      case 'book':
        box(1,7,30,20,orange,ink);r(13,25,6,3,orange);
        for(const side of [0,1]){
          const x=side?16:3;
          r(x,6,13,18,'#cc915b');r(x,6,12,16,paper);
          r(x+2,5,8,1,paper);r(x+2,22,8,1,gold);
          r(x+2,9,7,2,side?plum:orange);
          for(let j=0;j<3;j++)r(x+2,13+j*3,8-j%2*3,1,'#ba9669');
        }
        r(15,7,1,17,'#9e6848');r(23,4,3,8,rose);r(24,11,1,1,paper);break;
      case 'people':
        person(8,11,'#5a3451','#e89266',ocean);person(23,11,'#e9aa4a','#ffd4ae',leaf);
        person(15,17,ink,'#ffe4b4',rose);break;
      case 'skills':
        // Three recognizable tools of learning: a pencil, ruler, and an open book.
        box(3,17,26,12,orange,ink);r(5,17,11,10,paper);r(17,17,10,10,paper);
        r(16,17,1,10,orange);
        for(const x of [7,19])for(let y=20;y<25;y+=2)r(x,y,7,1,'#b78051');
        f([[3,5],[7,2],[22,17],[18,19]],ink);
        line(6,5,19,17,gold,3);line(6,4,18,16,paper);
        f([[19,16],[23,19],[18,19]],orange);
        box(23,3,7,15,mint,ink);for(let y=5;y<16;y+=3)r(24,y,3,1,ocean);
        break;
      case 'clock':case 'time':
        box(12,1,9,5,gold,ink);r(14,1,5,1,paper);
        e(16,17,13,13,ink);e(16,17,12,12,orange);e(16,16,11,11,gold);
        e(16,16,9,9,ink);e(16,16,8,8,paper);
        r(16,9,1,2,orange);r(16,22,1,2,orange);r(9,16,2,1,orange);r(22,16,2,1,orange);
        r(15,11,2,7,ink);line(16,16,20,18,ink,2);r(15,15,2,2,rose);break;
      case 'star':case 'night':
        e(15,16,11,11,gold);e(19,12,10,10,'#2f3666');
        sparkle(24,9,3);sparkle(14,11);sparkle(20,18);sparkle(27,25,1);break;
      case 'bookmark':
        box(6,5,21,23,plum,ink,gold);r(9,7,2,17,rose);r(8,24,16,3,paper);
        r(17,3,6,13,mint);r(19,15,2,2,plum);sparkle(25,7,2);break;
      case 'heart':
        f([[2,14],[2,9],[6,5],[12,5],[16,9],[20,5],[26,5],[30,9],[30,14],[16,28]],'#ae4163');
        f([[3,13],[3,10],[7,6],[11,6],[16,11],[21,6],[25,6],[28,10],[28,13],[16,24]],rose);
        r(6,9,2,4,paper);r(8,8,3,2,paper);sparkle(25,18);break;
      case 'calendar':
        box(3,5,26,23,paper,ink);r(4,6,24,6,rose);
        for(const x of [8,21])box(x,3,3,6,mint,ink);
        for(let y=14;y<=22;y+=4)for(let x=7;x<=22;x+=5)r(x,y,3,2,x===17&&y===18?rose:ocean);break;
      case 'folder':
        box(2,6,13,8,orange,ink);box(2,9,28,17,orange,ink,gold);
        box(3,13,26,14,gold,ink,paper);r(9,17,13,4,paper);break;
      case 'flight':
        e(16,16,14,14,ocean);f([[3,16],[4,14],[14,11],[15,5],[17,3],[19,11],[28,15],[29,17],[19,16],[18,22],[22,25],[22,27],[16,25],[10,27],[10,25],[14,22],[13,16]],paper);break;
      case 'gear':
        for(const a of [0,1,2,3,4,5,6,7])r(Math.round(13+10*Math.cos(a*Math.PI/4)),Math.round(13+10*Math.sin(a*Math.PI/4)),6,6,orange);
        e(16,16,11,11,gold);e(16,16,7,7,paper);e(16,16,5,5,plum);break;
      case 'cloud':FarmWeather.icon(c);break;
      default: FarmOverworldArt.stamp(c,({home:'house',note:'music',tree:'garden'})[key]||key);
    }
  }
  // Recycle stamp pixels within this visit only. Player portraits may be
  // edited, so a new visit always asks Faces for fresh images.
  function create(){
    const cache=new Map();let portrait;
    return function icon(key='book'){
      if(cache.has(key))return cache.get(key).cloneNode(true);
      const frame=document.createElement('span');
      frame.className='st-icon';frame.setAttribute('aria-hidden','true');
      if(typeof key==='string'&&key.startsWith('luna:')){
        const age=Number(key.slice(5));
        const girl=FarmYears.visual(FarmLife.storyActor('luna'),'luna',age);
        const img=document.createElement('img');img.alt='';
        img.src=AvatarMaker.image(girl.appearance,'portrait',girl.avatar,age);
        frame.append(img);
      }else if(typeof key==='string'&&key.startsWith('portrait:')&&FarmPeople.profile(key.slice(9))){
        portrait??=FarmFaces.portraits();
        frame.innerHTML=portrait(key.slice(9));
      }else{
        const c=document.createElement('canvas');c.width=c.height=32;
        if(key==='cloud'){c.width=48;c.height=18;frame.classList.add('st-cloud');}
        paint(c,key);
        // Scene art loaded from a file: URL can be displayed but not read
        // back as pixels. Keep that canvas in place instead of blocking the tab.
        if(typeof key==='function'){frame.append(c);return frame;}
        const img=document.createElement('img');img.alt='';img.src=c.toDataURL();
        frame.append(img);
      }
      cache.set(key,frame);
      return frame.cloneNode(true);
    };
  }
  return {create};
})();


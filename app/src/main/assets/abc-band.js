/* One sticker sheet for portraits, photo cards and the Angry BTS lineup. */
'use strict';
window.BTSHouse=(()=>{
  const ids=['rm','jin','suga','hope','jimin','v','jk','ramya'];
  const names=['RM','Jin','SUGA','j-hope','Jimin','V','Jung Kook','Ramya'];
  const colors=['#71dfce','#ffc0d6','#84caff','#ffb24e','#ffe268','#c7a3ff','#fd917f'];
  const friends={everly:0,mark:1,mena:2,luna:3,susie:4,wave:5,pig:6,hop:3,poopsie:2,music:3,garden:5};
  const index=id=>typeof id==='number'?id:friends[id]??ids.indexOf(id);
  const name=id=>names[index(id)];
  const tag=id=>['Namjoon','WWH','Agust D','Hobi','Mochi','Tae','Kookie'][index(id)];
  // Room name, featured member and the spoken help for that activity.
  const rooms={
    trace:['Hangul',0,'Trace the gray lines. Try the syllables in a BTS name.'],
    music:['OT7 Studio',3,'Tap the seven members to play a tune. Can you play it back?'],
    picnic:['BTS Picnic',6,'Help the band pack for a picnic. Look for someone with bunny ears.'],
    count:['Count In',1,'Count photocards, write numbers and try a sum.'],
    build:['Tour Sets',0,'Build the set with the matching pieces.'],
    twins:['Photo Pairs',4,'Flip two cards to match a member.'],
    garden:['Spring Day',5,'Tap to water the flowers. Tap a cloud to water both.'],
    find:['Fan Chant',2,'Listen for a name or a picture, then tap its card.'],
    puppies:['Who’s Who',1,'Pick the BTS member who matches the clue.'],
    dress:['Stage Looks',4,'Pick a member and try on an outfit for the show.'],
    cats:['Cutie Sort',2,'Bring cats with matching faces together.'],
    sudoku:['Cat Sudoku',5,'Fit all nine cats into every row, column and box.']
  };
  // Centre, square size and cut line in the original 1455 × 1536 sticker sheet.
  // The sheet is arranged by row, not in the order of the member buttons.
  const heads={
    suga:[250,343,450,'M99 368 Q72 333 75 289 Q69 202 135 160 Q202 111 248 143 Q256 125 285 138 Q385 151 421 250 Q433 277 417 359 L404 410 Q396 435 363 440 Q341 496 319 511 L252 550 Q190 570 157 526 Q126 488 115 454 Q88 431 99 368Z'],
    hope:[714,337,426,'M584 359 Q518 270 596 187 Q623 130 709 150 Q759 129 783 143 Q869 191 873 274 Q875 299 860 324 Q883 350 844 399 L816 409 Q803 469 771 498 Q699 554 653 529 Q584 471 585 411Z'],
    v:[1134,334,450,'M973 351 Q945 265 999 178 Q1033 108 1171 125 Q1256 142 1291 210 Q1324 286 1281 386 L1251 428 L1224 425 L1200 477 L1143 528 Q1044 565 1021 530 Q968 422 973 351Z'],
    jk:[496,780,436,'M347 822 Q300 730 336 669 Q367 593 459 582 Q558 558 618 609 Q687 660 668 767 L651 798 Q661 846 647 883 Q633 918 605 960 Q589 1019 444 936 Q425 927 406 876 Q365 868 347 822Z'],
    rm:[846,774,448,'M693 785 L679 698 Q690 616 776 582 Q820 565 842 570 Q873 552 885 572 Q913 562 921 594 Q956 592 985 632 Q1027 698 1000 777 Q1025 797 987 853 Q976 877 955 870 Q945 916 924 930 L890 963 L851 984 L814 984 Q740 955 719 875 Q692 863 693 831 Q680 800 693 785Z'],
    jimin:[243,1121,458,'M96 1100 Q58 1006 138 939 Q187 901 221 916 Q293 883 357 946 Q428 1008 382 1122 Q390 1177 346 1211 Q315 1319 218 1337 Q173 1339 128 1249 L112 1195 Q81 1178 96 1100Z'],
    jin:[1129,1115,444,'M961 1120 Q934 1000 1029 941 Q1091 897 1119 928 Q1158 875 1248 951 Q1336 1033 1287 1169 L1256 1238 L1242 1239 Q1191 1321 1113 1324 Q1038 1306 1001 1224 Q956 1213 961 1120Z']
  };
  // Load only when BTS House opens. Keep small textures, never a player's photos.
  let stickers;
  async function loadStickers(){
    const sheet=new Image(),frames={};
    sheet.src='art/abc-angry.webp';
    await sheet.decode();
    for(const [key,[x,y,size,outline]] of Object.entries(heads)){
      const face=document.createElement('canvas');
      face.width=face.height=256;
      const c=face.getContext('2d'),path=new Path2D(outline);
      c.translate(128,128);c.scale(256/size,256/size);c.translate(-x,-y);
      c.strokeStyle='#fff';c.lineWidth=16;c.lineJoin='round';c.stroke(path);
      c.clip(path);c.imageSmoothingQuality='high';
      c.drawImage(sheet,0,0);
      face.dataset.head=key;
      frames[key]=face;
    }
    return frames;
  }
  function photos(){
    return stickers??=loadStickers().then(frames=>ids.slice(0,7).map(key=>frames[key]))
      .catch(error=>{stickers=null;throw error;});
  }
  function face(i,size=256,ready){
    const tile=document.createElement('canvas');
    tile.width=tile.height=size;
    tile.setAttribute('aria-hidden','true');
    const c=tile.getContext('2d');
    photos().then(frames=>{
      c.imageSmoothingQuality='high';
      c.drawImage(frames[i],0,0,size,size);
      tile.dataset.head=ids[i];
      ready?.();
    },()=>{
      c.fillStyle=colors[i];c.font='bold '+size*.18+'px sans-serif';c.textAlign='center';
      c.fillText(names[i],size/2,size*.57,size*.95);
      ready?.();
    });
    return tile;
  }
  let serial=0;
  function avatar(id,pose='wave'){
    const i=index(id);
    if(i===7)return ABCFamilyArt.portrait('ramya',pose);
    if(!names[i])return '';
    const key=ids[i],clip='ot7-'+(++serial),[x,y,size,outline]=heads[key];
    return `<svg class="ah-guest band-friend band-${key}" viewBox="0 0 120 120" data-head="${key}" role="img" aria-label="${names[i]}">
      <circle cx="60" cy="63" r="52" stroke="#49276a" stroke-width="4" fill="${colors[i]}"/>
      <circle cx="60" cy="63" r="47" stroke="#fff9eb" stroke-dasharray="3 5" stroke-width="2" fill="none"/>
      <g transform="translate(60 55) scale(${106/size}) translate(-${x} -${y})">
        <defs><clipPath id="${clip}"><path d="${outline}"/></clipPath></defs>
        <path d="${outline}" stroke="#fff" stroke-width="16" stroke-linejoin="round" fill="white"/>
        <image width="1455" height="1536" clip-path="url(#${clip})" href="art/abc-angry.webp"/>
      </g>
      <path d="M98 71 Q99 86 113 87 Q100 89 98 103 Q96 89 83 87 Q96 85 98 71Z" fill="#fff7a8" stroke="#572d7b" stroke-width="2.5"/>
    </svg>`;
  }
  function tile(){
    return avatar(0).replace('</svg>','<rect x="69" y="70" width="49" height="48" rx="11" fill="#fff9da" stroke="#482264" stroke-width="3"/><text x="94" y="106" font-size="35" font-family="Ancestral Hangul,sans-serif" fill="#7533a9" text-anchor="middle">한</text></svg>');
  }
  return {ids,names,colors,index,name,avatar,tile,rooms,tag,photos,face};
})();

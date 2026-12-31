/* Seven original little instruments for the seven fan teams. The name badge
   is the team's name. The animated characters are musical objects. */
'use strict';
window.BTSHouse=(()=>{
  const ids=['rm','jin','suga','hope','jimin','v','jk','ramya'];
  const names=['RM','Jin','SUGA','j-hope','Jimin','V','Jung Kook','Ramya'];
  const colors=['#71dfce','#ffc0d6','#84caff','#ffb24e','#ffe268','#c7a3ff','#fd917f'];
  const friends={everly:0,mark:1,mena:2,luna:3,susie:4,wave:5,pig:6,hop:3};
  const index=id=>typeof id==='number'?id:friends[id]??ids.indexOf(id);
  const name=id=>names[index(id)];
  const instruments=['headphones','tambourine','piano','drum','bell','record','microphone'];
  function avatar(id,pose='wave'){
    const i=index(id);
    if(i===7)return ABCFamilyArt.portrait('ramya',pose);
    if(!names[i])return '';
    const ink='#34254d',cream='#fff8da',gold='#ffcf4f',c=colors[i];
    const path=(d,fill='none',sw=3,stroke=ink)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    const oval=(x,y,rx,ry,fill,stroke=ink,sw=3)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    const body=oval(60,61,40,37,c);
    const art=[
      body+path('M16 60C10 1 108 0 104 60','none',10)+path('M16 60C10 1 108 0 104 60','none',4,cream)+
        oval(17,60,10,16,'#8861d6')+oval(103,60,10,16,'#8861d6'),
      Array.from({length:8},(_,j)=>`<g transform="rotate(${j*45} 60 59)">${oval(60,18,10,7,gold)}</g>`).join('')+
        oval(60,59,41,41,c)+oval(60,59,34,34,'#ffdae5','#b64571',2),
      path('M18 40Q19 25 34 25H86Q102 25 102 41V82Q102 95 88 95H32Q18 95 18 82Z',c)+
        path('M19 75H101V85Q101 96 90 96H30Q19 96 19 85Z',cream)+path('M32 75V95M46 75V95M60 75V95M74 75V95M88 75V95','none',2)+
        path('M32 77V84M46 77V84M74 77V84M88 77V84','none',6),
      path('M36 31 20 9M84 31 100 9','none',5)+oval(20,9,6,6,gold)+oval(100,9,6,6,gold)+
        path('M18 36V83C18 106 102 106 102 83V36Z',c)+
        oval(60,34,42,12,cream)+path('M19 81Q60 100 101 81','none',6,'#dc5e55')+
        path('M22 79 31 88 40 84 50 94 60 86 70 94 80 84 89 88 98 79', 'none',2),
      oval(60,24,10,11,cream)+oval(60,92,10,10,'#fd9b58')+
        path('M24 57Q25 26 60 26Q95 26 96 57Q96 74 104 78Q113 93 93 93H27Q7 93 16 78Q24 74 24 57Z',c)+path('M18 81H102'),
      oval(60,60,44,44,ink)+oval(60,60,39,39,ink,'#9379c4',1.5)+
        path('M25 47Q31 31 47 26M95 73Q89 89 73 94','none',4,cream)+oval(60,60,30,30,c),
      path('M43 76 48 100Q60 108 72 100L77 76Z','#9675e5')+oval(60,52,37,37,c)+
        path('M34 28Q61 14 86 28M29 36Q61 21 91 36M44 22 49 33M55 18 57 31M66 18 65 31M77 22 74 33','none',2,'#bb5060')+
        path('M53 95H67','none',4,cream)
    ][i];
    const up=pose==='cheer',eyes=up?path('M40 58Q45 49 50 58M70 58Q75 49 80 58'):
      [45,75].map(x=>oval(x,56,4.2,6.3,ink,'none')+oval(x-1,54,1.5,2,cream,'none')).join('');
    return `<svg class="ah-guest band-friend band-${ids[i]}" viewBox="0 0 120 120" role="img" aria-label="${names[i]} · ${instruments[i]}" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="60" cy="111" rx="39" ry="5" fill="#40205430"/>
      <g class="band-hop">
        ${path('M43 87V107M77 87V107','none',6)+oval(39,107,12,7,cream)+oval(81,107,12,7,cream)}
        <g class="band-wave">${path('M89 72Q109 76 111 49','none',5)+oval(111,49,7,9,cream)}</g>
        ${path(up?'M31 71Q12 76 9 49':'M29 69Q12 66 10 82','none',5)+oval(10,up?49:82,7,9,cream)}
        ${art+eyes+path('M53 63Q60 67 67 63Q60 79 53 63Z','#ff7687',2.6)}
        ${oval(36,65,6,3.5,'#ff608985','none')+oval(84,65,6,3.5,'#ff608985','none')}
      </g></svg>`;
  }
  function tile(){
    return '<svg class="ah-guest" viewBox="0 0 100 100" aria-hidden="true"><path d="M12 29Q9 19 22 16L73 6Q85 5 87 17L95 71Q96 83 85 85L30 94Q20 96 18 83Z" fill="#7646a8"/><rect x="13" y="14" width="73" height="73" rx="15" fill="#fff9da" stroke="#40255e" stroke-width="3"/><text x="50" y="69" font-size="56" font-family="Ancestral Hangul,sans-serif" fill="#874ab2" text-anchor="middle">한</text></svg>';
  }
  return {ids,names,colors,index,name,avatar,tile};
})();

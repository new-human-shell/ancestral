/* A photographer can miss a moment, not lose it. All times are scrub-able
   in both directions. The field is slightly wider than the glass. */
'use strict';
window.FarmWireFilm=(()=>{
  const L=FarmWireLife,S=FarmWireScenes,{W,H,V}=FarmWirePan;
  const {ink,white,cream,mint,pool,red,gold,plum,pink,sea,blue,sky}=FarmSkyArt.C;
  const pan=x=>Math.max(0,Math.min(128,Math.round(x)));
  const fitted=n=>pan(L.keyframes[n][0]-V/2);
  const exact=n=>({f:Math.floor((L.keyframes[n][1]+L.keyframes[n][2])/2),x:fitted(n)});
  const temp=()=>Object.assign(document.createElement('canvas'),{width:W,height:H});
  function make(){
    const c=temp(),a=FarmPlacesArt.kit(c);
    let last=-1;
    return (d,n,p,marks=false)=>{
      const stamp=n*24+p.f;
      d.imageSmoothingEnabled=false;
      if(stamp!==last){S.draw(a,n,p.f);last=stamp;}
      d.drawImage(c,-p.x,0);
      if(!marks)return;
      const kit=FarmPlacesArt.kit(d.canvas),{r,e,box,text}=kit;
      for(let u of [0,1])for(let v of [0,1]){
        const x=u?201:6,y=v?113:6;
        r(x-(u?10:0),y,11,1,cream);r(x,y-(v?10:0),1,11,cream);
      }
      // The negative is still in motion. The two brackets form one
      // square when a fleeting detail comes into focus.
      let seen=L.judge(n,p.f,p.x)===2;
      const h=seen?3:6;
      for(let u of [0,1])for(let v of [0,1]){
        const x=u?137:71,y=v?93:26;
        r(x-(u?h:0),y,h+1,1,seen?gold:mint);r(x,y-(v?h:0),1,h+1,seen?gold:mint);
      }
      box(82,108,44,6,ink,ink);r(85,110,38,2,sea);r(85+Math.round(21*p.x/128),110,17,2,seen?gold:white);
      if(seen){e(16,12,4,4,ink);e(16,12,2,2,gold);}
    };
  }
  function still(c,n,p){
    if(!c||!L.locate(n,p))return;
    make()(c.getContext('2d'),n,p);
  }
  const canvas=label=>FarmPage.canvas(V,H,label);
  const wrap=(html,score='nightwire')=>'<section class="wire-board" data-score="'+score+'">'+html+'</section>';
  const option=(id,label,kind='')=>'<button type="button" data-wire="'+id+'" class="'+kind+'">'+esc(label)+'</button>';
  const hub=()=>FarmWires.home();
  const album=()=>FarmWirePhotos.album();
  const inbox=['All messages',hub,'inbox'];
  const prints=['The album',album,'album'];
  const chat=n=>['Back to the conversation',()=>FarmWireTalk.show(n),'thread'];
  const fit=(n,i,p)=>L.is(n)&&Number.isInteger(i)&&i>=0&&i<3&&L.locate(n,p)&&L.judge(n,p.f,p.x)===i;
  return {make,pan,fitted,exact,still,canvas,wrap,option,hub,album,inbox,prints,chat,fit};
})();

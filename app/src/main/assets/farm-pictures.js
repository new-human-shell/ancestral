/* One roll of little pictures, made from the actual game canvas. The save
   holds no camera permission, photo-library data, or screenshots of dialogs. */
'use strict';
window.FarmPictures=(()=>{
  const {get,set,open,event,text,fine,today,scene,show,canvas,animate}=FarmPage;
  const roll=()=>get('roll',[]);
  const limit=12;
  const thumb=(pic,alt)=>'<img class="life-pixel" src="'+escAttr(pic.src)+'" alt="'+escAttr(alt)+'">';
  function snap(){
    const s=FarmGame.inspect(),image=document.querySelector('#farm-canvas');
    const c=document.createElement('canvas');c.width=136;c.height=108;
    const d=c.getContext('2d');d.imageSmoothingEnabled=false;
    const w=Math.min(c.width,image.width,image.height*1.26)|0,h=Math.round(w/1.26);
    const left=Math.max(0,Math.min(image.width-w,Math.round(s.player.x-s.camera.x-w/2)));
    const top=Math.max(0,Math.min(image.height-h,Math.round(s.player.y-s.camera.y-h*.63)));
    d.drawImage(image,left,top,w,h,0,0,c.width,c.height);
    return {src:c.toDataURL('image/png'),map:s.area||'outside',house:s.houseId,scene:s.scene,
      title:document.querySelector('#farm-place').textContent,age:s.yearAge,date:today(s.time),hour:s.time.label,
      x:Math.round(s.player.x),y:Math.round(s.player.y),face:s.player.face,
      friends:s.actors.filter(a=>Math.abs(a.x-s.player.x)<w/2&&Math.abs(a.y-s.player.y)<h/2).map(a=>a.label).slice(0,6)};
  }
  function preview(picture=snap()){
    const full=roll().length>=limit;
    const root=show('Hold still',thumb(picture,'The room as it looks right now')+
      fine(picture.title+' · '+picture.date+' · '+picture.hour)+
      '<input type="text" maxlength="140" placeholder="Write on the back" aria-label="Photo caption">'+
      fine(full?'This roll is full. Take a print out before saving another.':(limit-roll().length)+' empty frames on this roll.'),[
        !full&&['Keep the print',()=>{
          picture.caption=root.querySelector('input').value.trim();
          if(set('roll',[picture,...roll()])){event('exposure','Somebody stopped for long enough to take a picture.');print(0);}
        },'keep'],
        ['Take another',()=>preview(),'another'],['Open the album',album,'album'],['Put it away',closeModal]]);
  }
  function album(){
    show('A roll of twelve',fine('Each picture remembers the spot you were standing in.'),[
      ['Take a picture',()=>preview(),'take'],
      ['Make pixel art',()=>FarmPixelArt.pick(album),'pixel-art','Choose a photo from this device'],
      ...roll().map((p,i)=>[p.caption||p.title,()=>print(i),'print'+i,p.date+' · Luna at '+p.age]),
      ['The family photographs','photos']]);
  }
  function print(i){
    const p=roll()[i];if(!p)return album();
    const now=FarmYears.age();
    const wasThere=p.friends.includes('Luna')&&now===28&&p.age<28;
    const line=now===p.age?'':wasThere?'That’s me. Until now I’d only ever seen this room from about there.':now>p.age?'How many times did we walk past this spot?':'Somebody has written a date on the back. It hasn’t happened yet.';
    show(p.caption||p.title,thumb(p,p.title)+fine(p.date+' · '+p.hour+' · Luna at '+p.age)+
      (p.friends.length?fine(p.friends.join(' · ')):'')+(line?text(line):''),[
      !p.printOnly&&['Stand in the same spot',()=>{if(FarmGame.standWhere(p))compare(i);},'compare','Keep your present hour and year.'],
      now!==p.age&&['Bring the print to the diner',()=>FarmVoid.ticket(p.age),'year'],
      ['Turn it over',()=>edit(i),'edit'],['Other pictures',album,'album'],
      ['Take this picture out',()=>scene('Remove this print?',p.caption||p.title,[
        ['Take it out of the album',()=>{set('roll',roll().filter((_,j)=>j!==i));album();},'delete'],['Leave it here',()=>print(i)]])]]);
  }
  function edit(i){
    const p=roll()[i];
    const root=show('On the back',text(p.date+' · '+p.title)+
      '<textarea maxlength="140" aria-label="Photo caption">'+esc(p.caption)+'</textarea>',[
      ['Keep these words',()=>{const all=roll();all[i]={...p,caption:root.querySelector('textarea').value.trim()};set('roll',all);print(i);},'save'],['Never mind',()=>print(i)]]);
  }
  function compare(i){
    const p=roll()[i],now=snap();
    if(p.age!==now.age)event('two-photos','Two pictures from the same spot, a few childhoods apart.');
    const root=show('From exactly here','<div class="life-print">'+thumb(now,'Today')+thumb(p,'The older picture')+'</div>'+
      '<input type="range" min="0" max="100" value="50" aria-label="Move between then and now">'+
      fine('Left · '+p.hour+', age '+p.age+'     /     Right · '+now.hour+', age '+now.age)+
      text(p.caption||p.title),[
      ['Keep today’s side too',()=>preview(now),'today'],['Walk on',closeModal,'walk'],['Back to the album',album,'album']]);
    const slider=root.querySelector('input'),old=root.querySelectorAll('img')[1];
    const apply=()=>old.style.clipPath='inset(0 '+slider.value+'% 0 0)';
    slider.oninput=apply;apply();
  }
  FarmLife.register({camera:()=>preview(),roll:album});
  return {album};
})();

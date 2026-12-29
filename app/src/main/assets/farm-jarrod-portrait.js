/* The framed picture lives on the room's cached background. Load the
   other canvases only when someone actually opens the collection. */
'use strict';
window.FarmParisPortrait=(()=>{
  const src=id=>'art/eric-'+id+'.png';
  const blue=new Image();
  blue.src=src('blue');
  const captions=[
    ['Flat Eric in Blue','Flat Eric reclines in a blue satin dress and red heels.'],
    ['Annual Leave','Four paintings in a single frame.'],
    ['The Paris Parcel','A woman holds a bouquet. Flat Eric hangs over her shoulder.']
  ];
  const panels=[
    ['The Smoking Section','A frankfurter smoulders at the corner of Eric’s mouth.'],
    ['Season to Taste','Two men in felt suits salt a single enormous sugar cube.'],
    ['One Carry-On','One seat, one seatbelt, two puppets.'],
    ['Out of Office','A very small island. An unusually thorough shoulder massage.']
  ];
  function paint(d,x,y,w,h){
    d.save();
    d.fillStyle='#381e26';d.fillRect(x+2,y+3,w,h);
    ['#361d27','#b77937','#ffdb81','#894527','#e9ae4e','#4b2a26'].forEach((color,i)=>{
      d.fillStyle=color;d.fillRect(x+i,y+i,w-2*i,h-2*i);
    });
    for(const u of [x+1,x+w-5])for(const v of [y+1,y+h-5]){
      d.fillStyle='#a25524';d.fillRect(u,v,4,4);
      d.fillStyle='#ffe299';d.fillRect(u,v,3,2);
    }
    d.fillStyle='#f8c167';d.fillRect(x+w/2-7,y+h-4,14,3);
    d.restore();
    function render(){
      d.save();d.imageSmoothingEnabled=true;d.imageSmoothingQuality='high';
      d.drawImage(blue,x+6,y+6,w-12,h-12);d.restore();
    }
    if(blue.naturalWidth)render();
    else blue.addEventListener('load',render,{once:true});
  }
  function show(index=0,detail=-1){
    const zoom=detail>=0;
    const [title,description]=zoom?panels[detail]:captions[index];
    const piece=(key,alt)=>'<img alt="'+escAttr(alt)+'" src="'+src(key)+'">';
    const grid=index===1&&!zoom;
    const image=grid?panels.map(([name,alt],i)=>
      '<button data-panel="'+i+'" aria-label="'+escAttr(name)+'">'+piece('trip-'+i,alt)+'</button>').join(''):
      piece(zoom?'trip-'+detail:index===2?'paris':'blue',description);
    const plaque=zoom?description:grid?'Choose a panel to look closer.':index===2?
      'On the back, a Paris postmark and Jason’s handwriting. “For Jarrod.”':
      'Oil on canvas · 1 of 3';
    const root=FarmPage.show(title,
      '<div class="eric-frame'+(grid?' eric-four':'')+'">'+image+'</div><div class="eric-plaque">'+esc(plaque)+'</div>',
      zoom?[['All four',()=>show(1),'all'],['Next panel ›',()=>show(1,(detail+1)%4),'next']]:
        [['‹ '+captions[(index+2)%3][0],()=>show((index+2)%3),'prev'],
         [captions[(index+1)%3][0]+' ›',()=>show((index+1)%3),'next']],'paris');
    for(const b of root.querySelectorAll('[data-panel]'))b.onclick=()=>show(1,Number(b.dataset.panel));
  }
  return {paint,show};
})();

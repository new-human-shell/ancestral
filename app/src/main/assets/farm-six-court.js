/* The False Docket. The indictment is one continuous passage in the
   existing Chapter 3 clipping. Wrap only at word boundaries, never edit it. */
'use strict';
window.FarmSixCourt=(()=>{
  let pages;
  function page(t){
    if(!pages){
      const words=FarmWeNotices.indictment.split(' ');pages=[];
      let part='';
      for(const word of words){
        if(part.length+word.length>144){pages.push(part);part='';}
        part+=(part?' ':'')+word;
      }
      if(part)pages.push(part);
    }
    return pages[Math.min(pages.length-1,Math.max(0,Math.floor(t*pages.length/30)))];
  }
  let backdrop;
  function build(){
    backdrop=Object.assign(document.createElement('canvas'),{width:352,height:216});
    const {r,box,line,e,f}=FarmPlacesArt.kit(backdrop);
    r(0,0,352,216,'#221936');
    // Impossible architecture. A courthouse built vertically out of paper.
    for(let i=0;i<20;i++){
      f([[176,63],[i*42-258,216],[i*42-217,216]],i%2?'#694138':'#7c5144');
    }
    for(const y of [122,134,150,171,196])r(0,y,352,2,'#39263a');
    for(const x of [4,44,84,245,285,325]){
      for(let y=0;y<101;y+=10)box(x,y,24,10,'#584565','#332643','#7c6481');
      box(x-4,103,32,8,'#ac8054','#261c32','#ffdb86');
      box(x-2,0,28,8,'#ac8054','#261c32','#ffdb86');
      for(let j=3;j<23;j+=5)r(x+j,11,2,90,'#483750');
    }
    for(const x of [118,209]){
      r(x,0,25,89,'#8e243c');r(x+3,0,2,93,'#eea959');r(x+20,0,2,93,'#eea959');
      f([[x,89],[x+25,89],[x+12,102]],'#8e243c');
      for(let i=0;i<12;i++)r(x+12-i,40+i,1+i*2,1,i%3?'#ffdc8d':'#ce9557');
      r(x+8,34,9,5,'#f8d986');r(x+7,37,11,2,'#8f5447');
    }
    e(176,35,32,33,'#9d623e');e(176,35,29,30,'#f1c57c');e(176,35,27,28,'#372543');
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;r(175+22*Math.cos(a),34+22*Math.sin(a),2,3,'#ffd576');
    }
    for(const x of [0,267]){
      for(let y=65;y<156;y+=41){
        for(let i=0;i<5;i++){
          const k=x+8+i*17;
          e(k,y,8,11,'#151627');e(k,y-6,6,7,'#76597b');r(k-5,y-7,10,7,'#211629');
          r(k-3,y-5,2,1,'#eea472');r(k+2,y-5,2,1,'#eea472');
        }
        box(x,y+5,87,24,'#643540','#23172f','#cc7946');
        for(let i=1;i<82;i+=9)r(x+i,y+8,4,18,'#391e39');
      }
    }
    e(176,167,50,21,'#372039');e(176,166,46,18,'#d4884e');e(176,166,43,16,'#842d43');
    for(let j=0;j<4;j++)box(94+j*4,107+j*5,164-8*j,6,'#744545','#351d32','#b07856');
    box(100,82,152,30,'#562237','#291830','#dfa24f');
    for(let j=0;j<7;j++)box(106+j*20,86,18,22,'#793936','#361b31','#a66146');
    e(176,96,13,13,'#2d2037');e(176,96,11,11,'#bd8948');
    r(175,89,2,15,'#482d34');r(169,92,14,2,'#482d34');
    for(let i of [-1,1])r(176+i*5-2,96,5,3,'#482d34');
  }
  function draw(d,t){
    if(!backdrop)build();
    const {rect:r,ellipse:e}=FarmArt.brush(d);
    d.drawImage(backdrop,0,0);
    for(let i=0;i<21;i++)r(176+Math.cos(t*1.8)*i,35+Math.sin(t*1.8)*i,2,2,'#ffe9ae');
    for(let i=0;i<4;i++){
      const x=[29,92,260,323][i];
      e(x,80,11,14,'#efa94d31');e(x,79,4,6+Math.floor(2*Math.sin(i+t*12)),'#ef6346');
      e(x,81,2,4,'#ffefa0');r(x-4,85,9,4,'#381f31');
    }
    // The judge is an empty wig, and it never looks up from the stamp.
    const y=59+Math.round(Math.cos(t*4)),g=Math.sin(t*7)>.55?8:0;
    e(176,y+13,16,10,'#1c1228');e(176,y,10,11,'#101024');
    for(let j=-2;j<=2;j++)e(176+j*5,y-7+Math.abs(j),4,4,'#ead8bc');
    for(const v of [-1,1]){
      for(let j=0;j<4;j++)e(176+v*10,y-1+j*4,4,3,j%2?'#dcc9b6':'#fff5d4');
      r(175+v*4,y,3,1,'#f85151');
    }
    r(192,77-g,15,2,'#bf8c50');r(202,72-g,7,10,'#eca94d');
    FarmSixArt.draw(d,'jason',176,170,t,{pose:'guard',face:'up'});
    for(let j=0;j<21;j++){
      const x=(j*89+Math.round(8*Math.sin(j+t)))%352,y=(j*53+t*(24+j%6*8))%207;
      if(Math.abs(x-176)<30)continue;
      r(x,y,9,11,'#eed3a4');r(x+1,y+3,7,1,'#8d6363');r(x+1,y+6,5,1,'#8d6363');
    }
    r(0,194,352,22,'#1b142f');r(0,194,352*Math.min(1,t/30),2,'#e29b5d');
    d.font='15px "Ancestral Pixel",monospace';d.textAlign='center';d.fillStyle='#ffd08b';
    d.fillText('Title IX     /     Modernity’s false court',176,211);
  }
  function remaining(t){
    page(t);
    return pages.slice(Math.floor(t*pages.length/30)).join(' ');
  }
  return {draw,page,remaining};
})();

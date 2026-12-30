/* Both versions of the note are drawn from the same page, down to the
   pinholes. The player sees exactly where somebody changed the answer. */
'use strict';
window.FarmSixPaper=(()=>{
  function draw(d,kind,t,answer){
    const changed=kind==='changed',signed=kind!=='blank';
    const {r,line,e,f}=FarmPlacesArt.kit(d.canvas);
    d.save();
    r(0,0,352,216,'#0c1025a8');
    const w=260,h=168;
    d.translate(43,Math.round(24+28*(1-Math.min(1,t*4))**3));
    d.rotate(-.023);d.textAlign='left';
    r(6,7,w,h,'#101127a1');r(-1,-1,w+2,h+2,'#664a3d');
    r(0,0,w,h,'#fff6d7');
    for(let x=4;x<w;x+=9)r(x,-2,5,4,'#fff6d7');
    for(let y=27;y<h;y+=23)r(0,y,w,1,'#afc5d2');
    for(const x of [25,28])r(x,0,1,h,'#e8aaa0');
    for(const y of [21,84,147]){
      e(12,y,5,5,'#c0ab84');e(12,y+1,4,4,'#20223b');
    }
    r(130,0,2,h,'#e5dbbf');r(132,0,1,h,'#fffdf3');
    r(0,82,w,2,'#e5dbbf');r(0,84,w,1,'#fffdf3');
    f([[239,168],[260,147],[260,168]],'#171731');
    f([[239,168],[260,147],[239,147]],'#dfc492');
    const ink='#273775',pencil='#484564';
    function pen(txt,x,y,color=ink,limit=208,size=20){
      d.font=size+'px "Ancestral Pixel",monospace';
      d.fillStyle=color;d.fillText(txt,x,y,limit);
    }
    pen('Jason,',38,24);
    pen('Wanna come over',42,47);
    pen('after school?',42,70);
    pen('– Jarrod',162,94);
    // A tiny gamepad in the margin.
    const pad='#67668c';r(202,19,39,12,pad);
    for(const x of [203,229]){e(x,26,9,9,pad);e(x,25,8,8,'#efe5c6');}
    r(204,20,24,10,'#efe5c6');r(198,24,10,3,ink);r(202,20,3,10,ink);
    for(let x=0;x<4;x++)e(223+x*4,27-(x%2)*4,2,2,x%2?ink:pad);
    if(signed){
      const reply=answer==='brian'?'Yeah. Brian too?':'Yeah. I’ll bring the other controller.';
      pen(reply,36,115,pencil,211,18);
    }
    if(changed){
      const end=answer==='brian'?158:248;
      line(36,110,end,107,'#a93533',2);line(39,106,end-6,112,'#a93533');
      pen('Maybe next time.',43,139,'#a93533',179);
      d.save();d.translate(201,155);d.rotate(-.18);
      d.font='italic 20px serif';d.fillStyle='#a93533';d.fillText('J.E.',0,0);d.restore();
    }
    d.restore();
  }
  return {draw};
})();

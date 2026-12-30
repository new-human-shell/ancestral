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
      const reply=answer==='brian'?'Yeah. Bryan too?':'Yeah. I’ll bring the other controller.';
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
  function tapes(d,t,playing){
    const {r,box,line,e,text}=FarmPlacesArt.kit(d.canvas);
    const ink='#121323',paper='#fff6cf';
    d.save();
    r(0,0,352,216,'#100f23ce');
    for(const [id,x,color,light] of [['copy',14,'#ad3842','#ff8561'],['master',184,'#27588c','#6be2f4']]){
      const active=id===playing;
      if(playing&&!active)d.globalAlpha=.65;
      d.save();d.translate(x,active?43:51);
      box(3,5,152,104,'#090d1a',ink);box(0,0,152,104,color,ink,light);
      box(5,6,142,74,'#252538',ink,light);
      r(9,10,134,23,paper);r(9,27,134,1,'#bcb1a6');
      text(75,15,'WEDNESDAY','#403552',2);
      r(9,34,134,4,light);r(9,40,134,3,color);
      box(21,46,110,28,ink,'#6f6f88');
      for(const u of [40,112]){
        e(u,60,12,12,'#ccbb9e');e(u,60,9,9,ink);
        for(let k=0;k<6;k++){
          const angle=k*Math.PI/3+(active?t*3:0);
          r(u+7*Math.cos(angle)-1,59+7*Math.sin(angle),3,3,paper);
        }
      }
      box(56,51,41,18,'#6b4c38','#353647');
      for(let j=0;j<6;j++)r(61+j*6,53,1,j%2?8:4,'#f1d096');
      box(34,82,84,19,'#2b2939',ink,light);
      for(const u of [42,110])e(u,93,4,4,ink);
      for(const u of [9,141])for(const y of [4,97]){r(u,y,4,3,'#d8d8d3');line(u+1,y+2,u+3,y,ink);}
      if(active){
        for(let k=0;k<28;k++){
          const h=Math.round(2+16*Math.abs(Math.sin(7*t+k)*Math.cos(k/14+t)));
          r(8+k*5,137-h,3,h,light);
        }
      }
      d.restore();d.globalAlpha=1;
    }
    d.restore();
  }
  function label(d,t){
    const {box,r,line}=FarmPlacesArt.kit(d.canvas);
    const pad=(d.canvas.height-216)/2;
    r(0,-pad,352,d.canvas.height,'#0d1228a8');
    d.save();d.translate(48,32+Math.round(164*(1-Math.min(t*2,1))**3));
    const ink='#25203a';
    box(6,8,252,152,'#09091e8a',ink);
    box(0,0,252,151,'#8885a3',ink,'#dcdef1');
    for(const x of [8,217]){
      for(let i=0;i<7;i++)box(x,27+8*i,27,5,'#575374',ink,'#9e9bbd');
      box(x+9,119,8,8,'#4b4c6d',ink);r(x+11,121,4,2,'#aca6c3');
    }
    box(64,142,124,10,'#161328',ink);
    for(let j=0;j<36;j++)r(73+3*j,144,2,6,'#c78042');
    d.translate(40,19);d.rotate(-.031);
    box(0,0,174,108,'#ffeaba','#754848','#fff8d8');
    for(let i=1;i<6;i++)line(3,18*i,171,18*i,'#c1b7ae');
    d.textAlign='center';d.font='17px "Ancestral Pixel", monospace';d.fillStyle='#303462';
    for(const [j,v] of ['FOR MY DAD','AND HIS FRIEND','PLEASE RETURN','BY WEDNESDAY'].entries())d.fillText(v,87,16+18*j,164);
    d.fillStyle='#953e48';d.fillText('LUNA  /  OCT 2000',87,103,164);
    d.restore();
  }
  return {draw,tapes,label};
})();

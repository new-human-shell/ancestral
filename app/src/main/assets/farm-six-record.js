/* On the tape they can share a bar even though they can't share a year. */
'use strict';
window.FarmSixRecord=(()=>{
  const ink='#10132b',paper='#fff1cd',gold='#fbc26b';
  const rows=[
    ['jarrod','river',2,'Wilmington',2005,'Drums','#fa8d68'],
    ['jason','boone',2,'Boone',2005,'Guitar','#e5c76e'],
    ['mei','elac',1,'East L.A.',2013,'Bells','#8eeac9'],
    ['ramya','waterloo',2,'Waterloo',2019,'Bass','#b7b0ff']
  ];
  function create(reunion,riff,fx){
    const {floor,round,abs,min,max,sin}=Math;
    const cut=rows.map(([id,campus,stop,city,start,part,hue],i)=>{
      if(i===2&&reunion){campus='ucsb';city='Santa Barbara';stop=2;}
      const year=reunion?start+(i===0?2:4):start;
      const map=FarmSixCollegeArt.build(campus,id);
      const c=Object.assign(document.createElement('canvas'),{width:map.w,height:map.h});
      const d=c.getContext('2d');map.draw(d,0,null,[]);
      return {id,c,point:map.points[stop],city,year,part,hue};
    });
    const bar=1.44,end=reunion?4*bar+1.2:3.7;
    let note=0;
    function draw(d,t){
      const {r,e,line}=FarmPlacesArt.kit(d.canvas);
      d.save();d.imageSmoothingEnabled=false;
      const pad=(d.canvas.height-216)/2,side=d.canvas.sixLeft||0;
      const x0=-side,y0=-pad,w=d.canvas.width,h=d.canvas.height;
      r(x0,y0,w,h,ink);
      const beat=.18;
      if(reunion&&note<32&&t>=note*beat){
        const k=note%8,chorus=floor(note/8);
        if(k%2===0||k===7)fx('jam-kit',k===0||k===4?0:1);
        if(chorus>=1&&k%2===0)fx('jam-guitar',riff[(k>>1)%riff.length]);
        if(chorus>=2&&(k===3||k===7))fx('note',riff[k===3?2%riff.length:0]+12);
        if(chorus===3&&k%2===0)fx('jam-tom',riff[(k>>1)%riff.length]-7);
        note++;
      }
      for(const [i,{id,c,point:[cx,cy],city,year,part,hue}] of cut.entries()){
        const active=t>=(reunion?bar:.59)*i;
        const x=x0+(i%2)*w/2+2,y=y0+floor(i/2)*h/2+2,bw=w/2-4,bh=h/2-4;
        const mid=round(x+bw/2),foot=round(y+bh*.64);
        d.save();d.beginPath();d.rect(x,y,bw,bh);d.clip();
        const pulse=active?max(0,1-(t%.36)/.36):0;
        const scale=max(1,min(2,round(bh/149)));
        const py=min(h/4,cy-36);
        const top=foot-round(py*.04)-cy*scale;
        d.drawImage(c,mid-cx*scale,top,c.width*scale,c.height*scale);
        r(x,y,bw,bh,active?'#16123141':'#14162cd7');
        if(active){
          d.save();d.translate(mid,foot+5-round(pulse*2));d.scale(1.5,1.5);
          FarmSixArt.draw(d,id,0,0,t,{pose:'idle'});d.restore();
          r(x,y,bw,2,hue);
          for(let j=0;j<5;j++){
            const vol=round((3+5*abs(sin(15*t+j*2+i)))*(1+pulse));
            r(x+5+j*4,y+bh-9-vol,3,vol,hue);
          }
        }
        r(x,y+bh-23,bw,23,'#0c132eee');
        d.font='17px "Ancestral Pixel",monospace';d.textAlign='center';
        d.fillStyle=active?paper:'#8a8c9c';
        d.fillText(reunion?part:city+'   '+year,mid,y+bh-7,bw-10);
        d.restore();
      }
      const fade=Math.max(0,Math.min(1,(t-end+.35)/.35));
      if(fade){d.globalAlpha=fade;r(x0,y0,w,h,ink);}
      d.restore();
    }
    return {draw,end};
  }
  return {create};
})();

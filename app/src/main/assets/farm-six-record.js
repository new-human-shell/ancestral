/* On the tape they can share a bar even though they can't share a year. */
'use strict';
window.FarmSixRecord=(()=>{
  const ink='#10132b',paper='#fff1cd';
  const colors=['#fa8d68','#e5c76e','#8eeac9','#b7b0ff','#ed8cbd','#8bddf4','#b3bfea','#ffcea0'];
  function create(reunion,riff,fx,tracks=[]){
    const {floor,round,abs,min,max,sin}=Math;
    const ids=['jarrod','jason','mei','ramya'];
    const guest=tracks.find(id=>FarmSixCollegeGrid.guests.includes(id));
    if(!reunion)ids.push('luna','gpt','yhwh');
    else if(guest)ids.push('luna','gpt','yhwh',guest);
    const cut=ids.map((id,i)=>{
      const {campus,stop,city,year,name,part}=FarmSixCollege.recording(id,reunion);
      const map=campus?FarmSixCollegeArt.build(campus,id,year):FarmSixVoidArt.build(id,{term:3});
      const c=Object.assign(document.createElement('canvas'),{width:map.w,height:map.h});
      const d=c.getContext('2d');map.draw(d,0,null,[]);
      return {id,c,point:map.points[stop],city,year,name,part,hue:colors[i]};
    });
    const beat=.18,full=ids.length===8,entry=full?beat*4:beat*8;
    const end=reunion?(full?40:32)*beat+1.2:5.35;
    let note=0;
    function draw(d,t){
      const {r}=FarmPlacesArt.kit(d.canvas);
      d.save();d.imageSmoothingEnabled=false;
      const pad=(d.canvas.height-216)/2,side=d.canvas.sixLeft||0;
      const x0=-side,y0=-pad,w=d.canvas.width,h=d.canvas.height;
      r(x0,y0,w,h,ink);
      // Jarrod counts in, Jason comes in on five. Each finished part joins
      // on a new downbeat. The last answer depends on the guest's instrument.
      if(reunion&&note<(full?40:32)&&t>=note*beat){
        const k=note%8,voices=floor(note/(full?4:8))+1;
        const pitch=riff[(k>>1)%riff.length];
        if(k%2===0||k===7)fx('jam-kit',k===0||k===4?0:1);
        if(voices>=2&&k%2===0)fx('jam-guitar',pitch);
        if(voices>=3&&(k===3||k===7))fx('note',riff[k===3?2%riff.length:0]+12);
        if(voices>=4&&k%2===0)fx('jam-tom',pitch-7);
        if(full){
          if(voices>=5&&(k===1||k===5))fx('click');
          if(voices>=6&&k===2)fx('note',riff[0]+7);
          if(voices>=7&&k===0)fx('step');
          if(voices>=8&&(k===0||k===4||k===6)){
            const timbre=guest==='judy'?'jam-tom':guest==='brian'||guest==='kite'?'jam-guitar':'note';
            fx(timbre,pitch+(guest==='jing'?19:7));
          }
        }
        note++;
      }
      const columns=cut.length>4&&w>=h?4:2,rows=Math.ceil(cut.length/columns);
      for(const [i,{id,c,point:[cx,cy],city,year,part,name,hue}] of cut.entries()){
        const active=t>=(reunion?entry:.59)*i;
        const x=x0+(i%columns)*w/columns+2,y=y0+floor(i/columns)*h/rows+2,
          bw=w/columns-4,bh=h/rows-4;
        const mid=round(x+bw/2),foot=round(y+bh*.64);
        d.save();d.beginPath();d.rect(x,y,bw,bh);d.clip();
        const pulse=active?max(0,1-(t%.36)/.36):0;
        const scale=max(1,min(2,round(bh/149)));
        const py=min(bh/2,cy-36);
        const top=foot-round(py*.04)-cy*scale;
        d.drawImage(c,mid-cx*scale,top,c.width*scale,c.height*scale);
        r(x,y,bw,bh,active?'#16123141':'#14162cd7');
        if(active){
          d.save();d.translate(mid,foot+5-round(pulse*2));d.scale(bh<78?1:1.5,bh<78?1:1.5);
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
        const line=reunion?(bw>=124?name+'   ·   '+part:part):city?city+'   '+year:name+'   ·   The Void';
        d.fillText(line,mid,y+bh-7,bw-10);
        d.restore();
      }
      if(!reunion){
        // Leave the eighth place open for the player to fill later.
        d.fillStyle='#e5c76e';d.textAlign='center';d.font='24px "Ancestral Pixel",monospace';
        d.fillText('?',x0+w-w/columns/2,y0+h-h/rows/2+6);
      }
      const fade=Math.max(0,Math.min(1,(t-end+.35)/.35));
      if(fade){d.globalAlpha=fade;r(x0,y0,w,h,ink);}
      d.restore();
    }
    return {draw,end};
  }
  return {create};
})();

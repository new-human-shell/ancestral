/* School-day scenes use the ordinary town doors and history encounters. */
'use strict';
window.FarmWilmingtonSchools=(()=>{
  const has=id=>FarmSchoolDays.ids.includes(id);
  function make(id,t){
    const map=FarmCampuses.make(id,t);
    for(const target of map.targets)if(target.kind==='look')target.wilmSchools=true;
    return map;
  }
  function use(target){
    FarmPage.scene(target.label,target.text,[['Keep walking',closeModal,'done']]);
  }
  // Nero is a local character. Leave the selectable pet atlas alone.
  const frames=new Map();
  function nero(face,pose){
    const key=face+pose;
    if(frames.has(key))return frames.get(key);
    const canvas=Object.assign(document.createElement('canvas'),{width:24,height:32});
    const d=canvas.getContext('2d'),{rect:r,ellipse:e,poly:f}=FarmArt.brush(d);
    if(face==='left'){d.translate(24,0);d.scale(-1,1);}
    const side=face==='left'||face==='right',away=face==='up';
    const coal='#15141d',fur='#2c2c38',gray='#484956',silver='#77767a';
    const step=[0,-2,0,2,0][pose],cx=side?17:12,y=pose%2?14:15;
    const feet=side?[6,16]:[8,15];
    feet.forEach((x,i)=>{
      const u=x+(i?-step:step);
      r(u-1,23,4,7,coal);r(u-2,29,5,2,coal);r(u-1,29,2,1,gray);
    });
    e(side?11:12,22,side?9:7,6,coal);
    e(side?11:12,21,side?8:6,5,fur);
    for(let x=5;x<18;x+=3){
      r(x,17+x%2,2,2,gray);r(x-1,25,2,3,coal);
    }
    if(side||away){
      const u=side?3:11,v=(side?13:19)+Math.abs(step);
      f([[u+5,24],[u,22],[u-2,v],[u+1,v+2],[u+2,20],[u+6,20]],coal);
      r(u-1,v+2,2,4,gray);
    }
    if(!away){r(cx-5,y+4,10,3,'#b94c40');r(cx+1,y+6,2,2,'#ffcb67');}
    e(cx,y,6,6,coal);e(cx,y-1,5,5,fur);
    for(const dx of [-5,-2,1,4]){
      r(cx+dx,y-6+dx%2,2,3,fur);r(cx+dx-1,y-5,1,2,gray);
    }
    for(const sign of [-1,1]){
      if(side&&sign===1)continue;
      const x=cx+sign*5;
      e(x,y-1,2,4,coal);r(x-1,y+1,2,4,coal);r(x,y-3,1,3,gray);
    }
    if(!away){
      const nose=cx+(side?4:0);
      for(const dx of side?[2]:[-3,3]){
        r(cx+dx-1,y-2,3,1,silver);r(cx+dx,y,2,2,coal);r(cx+dx,y,1,1,'#ffde9e');
      }
      e(nose,y+3,3,2,gray);r(nose-1,y+1,3,2,'#0d0c14');
      r(nose-2,y+3,1,3,silver);r(nose+2,y+4,1,2,silver);
      r(nose,y+5,1,2,'#e18b81');
    }
    frames.set(key,canvas);return canvas;
  }
  return {has,make,locals:(...args)=>FarmStudents.locals(...args),meet:(...args)=>FarmStudents.meet(...args),use,nero};
})();

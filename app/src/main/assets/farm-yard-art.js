/* The tools and the pond use the farm's integer pixel grid. A ground
   object's origin is between the bottom two pixels at the player's feet. */
'use strict';
window.FarmYardArt=(()=>{
  const ink='#3c2934',bark='#70362d',oak='#b15b31',honey='#eb9745',gold='#ffca63',cream='#fff4c6',
    slate='#45506b',metal='#7594ae',sky='#addce1',white='#f5fff2',ruby='#a8343a',red='#f5533c',
    pine='#20583e',leaf='#488831',lime='#95ca3b',bud='#d4ef65',sea='#236375',teal='#2a9da3',foam='#86e4d3';
  function handle(a,length=14){
    const {line,r}=a;
    line(2,19,2+length,19-length,bark,3);
    line(2,19,2+length,19-length,honey,2);
    line(2,19,2+length,19-length,gold);
    for(let i=1;i<=4;i++)line(2+i,19-i,4+i,21-i,i%2?oak:bark);
    r(2,20,2,1,oak);
  }
  function tool(a,kind){
    const {r,f,e,line,box}=a;
    if(kind==='phone'){
      box(5,1,14,22,slate,ink,metal);box(6,4,12,15,sea,ink,sky);
      for(let i=0;i<6;i++)r(8+i%2*5,6+Math.floor(i/2)*4,3,3,[gold,red,sky,cream,lime,honey][i]);
      r(11,20,2,1,white);
    }else if(kind==='card'){
      box(1,5,22,15,gold,bark,cream);r(2,9,20,10,cream);
      r(3,10,8,8,sky);e(7,13,2,2,oak);r(4,15,6,3,pine);
      r(13,11,7,2,slate);r(13,15,5,1,slate);r(9,4,6,3,ink);r(10,4,4,2,metal);
    }else if(kind==='axe'){
      handle(a,15);
      f([[8,4],[11,2],[16,6],[18,7],[22,7],[22,12],[18,17],[13,19],[13,14],[11,10],[7,6]],slate);
      f([[8,5],[11,2],[16,6],[17,8],[22,8],[20,14],[14,18],[14,13],[11,9]],metal);
      f([[8,5],[11,3],[16,6],[14,9],[12,9]],sky);
      f([[20,8],[22,8],[22,12],[19,16],[15,18],[13,18],[13,16],[17,14]],white);
      line(9,4,10,3,white);line(14,5,11,8,ruby,3);line(14,5,11,8,red,2);
      r(13,6,1,1,cream);r(16,10,1,2,sky);r(15,12,1,1,sky);
    }else if(kind==='pick'){
      handle(a,16);
      f([[3,3],[10,2],[16,5],[20,10],[22,17],[22,21],[18,15],[14,11],[8,6]],slate);
      f([[3,3],[10,2],[15,4],[19,9],[21,14],[22,21],[19,14],[13,8]],metal);
      line(4,3,10,3,sky);line(10,3,15,5,sky);line(17,7,20,12,sky);
      r(5,3,3,1,white);r(20,12,1,2,white);
      line(15,4,12,7,ink,4);line(15,5,13,7,slate,3);line(15,5,13,7,sky,2);r(14,7,2,2,metal);
    }else if(kind==='hoe'){
      // A bent neck and one broad, flat cutting edge.
      line(2,19,16,3,bark,3);line(2,19,16,3,honey,2);line(2,19,16,3,gold);
      line(2,19,4,17,oak,3);line(2,19,4,17,honey);
      line(12,6,15,8,pine,2);line(12,6,15,8,teal);r(14,7,1,1,foam);
      line(16,4,18,2,slate,3);line(18,2,20,4,slate,3);line(20,5,18,13,slate,2);
      line(16,4,18,2,white);line(18,2,20,4,sky);line(20,5,18,13,metal);
      f([[12,17],[20,12],[22,16],[14,22]],slate);
      f([[13,17],[20,13],[21,16],[14,21]],metal);
      line(13,17,20,13,sky);line(14,20,21,15,sky,2);line(14,21,21,16,white);
      r(16,15,2,2,slate);r(16,15,1,1,white);
    }else if(kind==='can'){
      e(15,7,5,5,sea);e(15,7,4,4,foam);a.d.clearRect(12,4,6,5);
      r(19,9,3,1,teal);r(21,10,1,5,teal);r(20,15,1,1,sea);
      f([[2,10],[5,8],[10,13],[10,19],[8,19]],sea);
      line(4,10,10,15,teal,2);line(5,10,9,13,foam);
      line(2,11,5,8,slate,2);line(1,10,4,7,sky,2);r(2,9,2,1,white);
      r(8,9,12,10,sea);e(14,19,5,1,sea);r(9,10,9,9,teal);r(10,12,2,5,foam);
      r(8,9,12,2,foam);r(9,8,10,1,teal);r(10,8,7,1,sea);r(9,9,6,1,white);
      r(9,18,10,1,foam);r(15,13,2,3,cream);r(14,14,4,1,cream);r(15,14,2,1,gold);
      r(1,15,2,2,teal);r(2,14,1,1,sky);r(1,15,1,1,white);
    }else if(kind==='sickle'){
      handle(a,8);
      f([[9,12],[13,13],[17,12],[19,9],[19,6],[16,4],[12,3],[8,5],[10,2],[16,1],[21,4],[22,9],[21,14],[16,17],[12,17],[9,15]],slate);
      f([[10,13],[15,14],[19,11],[20,7],[17,4],[12,3],[8,5],[10,2],[16,1],[21,4],[22,9],[20,13],[16,16],[12,16]],metal);
      f([[9,4],[11,2],[16,1],[20,3],[22,7],[21,11],[19,13],[20,8],[18,5],[15,3]],white);
      line(14,14,17,13,sky);line(8,13,10,15,ruby,2);line(8,13,10,15,honey);
    }else if(kind==='sword'){
      line(2,21,8,15,ruby,3);line(2,21,8,15,honey);
      f([[7,13],[18,2],[22,1],[21,6],[11,16]],metal);
      f([[7,13],[18,2],[22,1],[10,14]],white);
      line(10,13,20,3,sky);line(3,11,12,20,bark,3);line(3,10,13,20,gold,2);
      e(8,15,2,2,teal);r(7,14,2,1,white);r(1,19,4,3,gold);
    }else if(kind==='line'){
      // Cork butt, bent cane, metal guides and a striped cork float.
      line(2,20,8,11,bark,4);line(2,20,8,11,honey,2);line(1,19,6,12,gold);
      line(7,12,13,5,oak,3);line(13,5,19,2,oak,2);
      line(7,11,13,4,cream);line(13,4,19,1,gold);
      for(const [x,y] of [[7,10],[11,6],[16,3]])r(x,y,3,2,ruby);
      e(9,16,4,4,slate);e(9,16,3,3,sky);e(9,16,2,2,sea);r(8,15,2,1,white);
      line(9,16,12,19,metal,2);r(12,18,2,3,ink);
      r(19,3,1,13,slate);e(19,13,3,4,red);r(16,13,7,2,white);
      r(18,10,2,1,cream);r(19,17,1,4,metal);r(17,20,3,1,slate);r(16,18,1,2,slate);
    }else if(kind==='seeds'){
      f([[6,2],[10,3],[13,2],[17,3],[15,7],[19,13],[20,19],[18,21],[6,21],[4,19],[5,13],[9,7]],oak);
      f([[6,2],[10,3],[13,2],[16,3],[14,7],[17,13],[18,18],[14,20],[6,20],[4,18],[6,12],[9,7]],honey);
      f([[9,7],[12,7],[9,14],[8,19],[5,18],[6,12]],gold);
      r(8,6,8,2,ruby);r(9,6,5,1,red);r(11,3,1,2,oak);r(6,8,3,1,red);
      box(7,10,10,9,cream,oak);r(7,10,8,1,cream);
      r(11,14,1,4,pine);r(9,13,2,2,leaf);r(8,13,2,1,lime);
      r(12,12,3,2,leaf);r(13,12,2,1,lime);r(12,14,1,1,pine);
    }else if(kind==='pack'){
      r(9,2,6,1,honey);r(8,3,1,2,oak);r(15,3,1,2,oak);
      box(2,12,20,8,oak,bark,honey);r(2,14,2,2,honey);r(20,14,2,2,honey);
      box(5,5,14,17,oak,ink,honey);r(6,11,12,10,bark);
      box(6,14,12,7,honey,bark,gold);r(8,18,8,2,oak);r(9,18,5,1,gold);
      box(4,5,16,8,ruby,bark,red);r(6,5,12,5,red);r(7,5,8,1,'#ffab6b');
      for(const x of [7,15]){r(x,5,2,9,oak);r(x,5,1,6,gold);r(x-1,10,4,3,ink);r(x,11,2,1,gold);}
    }
  }
  function icon(kind){
    const sheet=document.createElement('canvas');sheet.width=sheet.height=24;
    const a=FarmPlacesArt.kit(sheet);tool(a,kind);
    // A one-pixel outline follows the silhouette, including handle openings.
    const c=sheet.cloneNode(),d=c.getContext('2d');
    for(const [x,y] of [[-1,0],[0,-1],[1,0],[0,1]])d.drawImage(sheet,x,y);
    d.globalCompositeOperation='source-in';d.fillStyle=ink;d.fillRect(0,0,24,24);
    d.globalCompositeOperation='source-over';d.drawImage(sheet,0,0);
    return c;
  }

  // A mature plant has 18 pixels of soil to itself. Keep every fruit within
  // that strip, even when adjoining squares are planted at the same time.
  function grain(crop,r,e,f,x,y){
    const rice=crop==='rice',millet=crop==='millet';
    for(const s of [-1,1]){
      f([[x,y],[x+s*8,y-11],[x+s*5,y-1]],pine);
      f([[x+s,y],[x+s*8,y-11],[x+s*4,y-2]],rice?lime:honey);
    }
    for(const side of [-1,1,0]){
      const u=x+side*5,v=y-13+Math.abs(side)*3;
      for(let j=0;j<y-v;j++){
        const dx=Math.round(u+(x-u)*j/(y-v));
        r(dx-1,v+j,2,1,rice?pine:bark);r(dx,v+j,1,1,rice?lime:gold);
      }
      if(rice){
        // Heavy grains bend the tips of the rice stalks.
        for(let i=0;i<5;i++){
          const a=u+(side||1)*(i-2),b=v-4+Math.round(i*i*.3);
          r(a-1,b-1,2,4,'#a58342');r(a,b-1,1,3,white);r(a-1,b-1,1,2,cream);
        }
      }else if(millet){
        e(u,v-3,3,5,'#582448');e(u,v-3,2,4,'#b44e54');
        for(let i=0;i<5;i++){
          r(u-2+i%2,v-i*2,2,1,i<2?honey:gold);r(u+1,v-i*2+1,1,1,'#f58961');
        }
      }else{
        r(u,v-8,1,9,oak);
        for(let j=0;j<3;j++)for(const s of [-1,1]){
          const a=u+2*s,b=v-j*2+(s>0?1:0);
          r(a,b-4,1,5,oak);r(Math.min(a,u),b-1,3,2,bark);
          r(Math.min(a,u),b-2,3,2,s<0?gold:honey);r(a,b-3,1,2,cream);
        }
      }
    }
  }
  function produce(crop,r,e,f,x,y,foliage){
    if(crop==='wheat'||crop==='rice'||crop==='millet')return grain(crop,r,e,f,x,y);
    if(crop==='corn'){
      r(x-1,y-18,3,18,pine);r(x,y-17,1,16,lime);
      for(const s of [-1,1]){
        r(x+2*s,y-21,1,4,gold);r(x+s,y-19,1,2,honey);
        const u=x+s*3,v=y-(s===1?10:7);
        e(u,v,3,6,bark);e(u,v,2,5,honey);
        for(let i=0;i<4;i++){
          r(u-1,v-4+i*2,3,2,'#ffd638');r(u-1,v-4+i*2,1,1,cream);r(u+1,v-4+i*2,1,1,gold);
        }
        f([[x,y-1],[x+s*8,v-3],[x+s*6,v+4],[x,y]],pine);
        f([[x,y-2],[x+s*8,v-3],[x+s*5,v+3]],lime);
      }
    }else if(crop==='cabbage'){
      e(x,y-5,7,7,pine);e(x,y-6,6,5,'#9ada86');e(x-1,y-7,4,4,bud);
      r(x-3,y-9,5,1,cream);r(x-4,y-8,2,2,cream);
      for(const s of [-1,1]){
        const u=x+5*s;
        e(u,y-4,3,5,pine);e(u,y-5,2,4,'#59ae67');
        r(u-1,y-9,3,1,'#b7f89b');
        for(let i=0;i<4;i++)r(u-s*i,y-7+i,1,2,bud);
      }
      e(x,y-2,5,3,pine);e(x,y-3,4,2,'#59ae67');r(x-2,y-5,5,1,bud);
    }else if(crop==='potato'){
      foliage(x,y-5,-1);foliage(x,y-3,1);foliage(x,y-9,1);
      for(const [u,v] of [[x-2,y-12],[x+3,y-9]]){
        e(u,v,2,2,'#9c64c8');r(u-2,v,5,1,'#f8dfff');r(u,v-2,1,5,'#f8dfff');r(u,v,1,1,gold);
      }
      for(const [u,v] of [[x+3,y-2],[x-3,y-1]]){
        e(u,v,4,3,bark);e(u,v,3,2,'#d28a48');
        r(u-2,v-2,3,2,gold);r(u-2,v-2,1,1,cream);r(u,v,1,1,oak);r(u+2,v-1,1,1,bark);
      }
    }else if(crop==='strawberry'){
      foliage(x,y-5,-1);foliage(x,y-7,1);foliage(x,y-2,1);
      r(x-3,y-11,5,1,white);r(x-1,y-13,1,5,white);r(x-1,y-11,1,1,gold);
      for(const [u,v] of [[x-4,y-5],[x+4,y-7],[x+1,y-2]]){
        for(let i=0;i<4;i++){
          r(u-3+i,v+i,7-2*i,2,'#80253e');
          if(i<3)r(u-2+i,v+i,5-2*i,1,'#ff3660');
        }
        r(u-2,v-1,5,1,pine);r(u,v-2,1,3,lime);
        r(u-2,v,1,1,white);r(u+1,v+1,1,1,gold);r(u,v+2,1,1,gold);
      }
    }else{
      r(x-1,y-16,2,16,pine);r(x,y-16,1,13,leaf);
      foliage(x,y-12,-1);foliage(x,y-13,1);foliage(x,y-4,1);foliage(x,y-3,-1);
      for(const s of [-1,1]){
        const u=x+s*4,v=y-(s>0?11:13);
        r(Math.min(x,u),v-1,5,2,pine);r(u,v-2,1,4,lime);
        if(crop==='pepper'){
          e(u,v+3,3,4,ruby);e(u,v+3,2,3,red);
          r(u-1,v+2,1,3,'#ffad53');r(u-2,v,5,1,leaf);
          for(let i=0;i<4;i++){
            const a=u-s*Math.round(i*.6);
            r(a-1,v+5+i,3,3,ruby);r(a,v+5+i,1,2,red);
          }
        }else if(crop==='cucumber'){
          e(u,v+5,3,6,'#183e38');e(u,v+5,2,5,'#369254');r(u-1,v+1,1,8,lime);
          for(let i=0;i<4;i++)r(u+i%2,v+1+i*2,1,1,bud);
          r(u-1,v+10,3,1,gold);r(u,v+9,1,3,cream);
        }else if(crop==='pea'){
          for(let i=0;i<3;i++){
            const a=u+(1-i)*s,b=v+2+i*3;
            e(a,b,3,3,pine);e(a,b,2,2,lime);r(a-1,b-1,2,2,bud);r(a-1,b-1,1,1,cream);
          }
          r(u-2*s,v+10,1,2,lime);
        }else if(crop==='soybean'){
          for(let i=0;i<3;i++){
            const a=u+(i%2?2:-1)*s,b=v+i*4;
            e(a,b+1,2,3,bark);e(a,b+1,1,2,'#d9b341');
            r(a-1,b-1,2,1,cream);r(a-1,b+1,2,1,gold);
          }
        }
      }
    }
  }

  function object(brush,kind,x,y,state={},n=0){
    const r=brush.rect||brush.r,e=brush.ellipse||brush.e,f=brush.poly||brush.f;
    x=Math.round(x);y=Math.round(y);
    if(kind==='stump'||kind==='tree'&&state.removed){
      r(x-4,y-6,8,5,bark);r(x-5,y-3,10,2,bark);r(x-3,y-1,6,1,bark);
      r(x-3,y-5,5,4,oak);r(x-2,y-5,1,4,honey);r(x,y-4,1,3,bark);
      r(x-4,y-8,8,3,bark);r(x-3,y-9,6,5,bark);r(x-3,y-8,6,3,gold);
      r(x-2,y-7,4,1,oak);r(x-1,y-7,1,1,honey);r(x+2,y-6,1,1,oak);
    }else if(kind==='bench'){
      if(state.built===false){
        for(const [u,v] of [[-14,-4],[-9,-7],[-12,-10]]){
          r(x+u,y+v,23,4,bark);r(x+u+1,y+v,21,3,honey);r(x+u+2,y+v,19,1,gold);
          r(x+u+5,y+v+2,8,1,oak);r(x+u+19,y+v+1,2,2,oak);
        }
        for(const u of [-5,6]){r(x+u,y-10,2,10,bark);r(x+u,y-10,1,9,cream);}
        return;
      }
      for(const u of [-13,10]){
        r(x+u,y-20,3,20,bark);r(x+u+1,y-19,1,18,honey);
        r(x+u-1,y-2,5,2,ink);r(x+u,y-19,2,1,gold);
      }
      for(const v of [-18,-13]){
        r(x-15,y+v,30,4,bark);r(x-14,y+v,28,3,honey);
        r(x-14,y+v,28,1,gold);r(x-6,y+v+2,9,1,oak);
        for(const u of [-12,11])r(x+u,y+v+1,1,1,ink);
      }
      r(x-15,y-8,30,5,bark);r(x-14,y-8,28,1,oak);
      r(x-16,y-7,32,3,bark);r(x-15,y-7,30,2,honey);r(x-14,y-7,28,1,gold);
      for(const u of [-16,12]){r(x+u,y-10,4,2,bark);r(x+u+1,y-10,2,1,honey);r(x+u+1,y-8,2,2,ink);}
    }else if(kind==='grass'){
      if(state.removed)return;
      e(x,y-3,9,2,'#56923f');
      for(let i=0;i<8;i++){
        const u=x-6+i*2,v=y-2-(i%3),tip=u+(i%2?2:-3)+Math.round(Math.sin(n*2+i+x));
        const hi=v-8-((i*5+Math.abs(x))%7);
        f([[u-2,v],[tip,hi],[u+2,v-6],[u+2,v]],pine);
        f([[u-1,v-2],[tip,hi],[u+1,v-4],[u,v]],i%2?lime:'#77b633');
        r(tip,hi,1,2,bud);
      }
      for(const u of [-8,-3,3]){
        r(x+u,y-6,2,3,leaf);r(x+u-1,y-7,3,2,gold);r(x+u,y-8,1,2,cream);
      }
    }else if(kind==='soil'){
      const wet=state.watered,shade=wet?'#5e3933':'#91482f',dirt=wet?'#82503c':'#c47743';
      r(x-8,y-12,16,12,shade);r(x-9,y-11,18,10,shade);
      r(x-8,y-11,16,9,dirt);r(x-7,y-10,13,1,wet?'#a66d4b':'#efa557');
      for(let i=0;i<12;i++)r(x-7+i*11%13,y-9+i*2%7,1+i%2,1,i%3?shade:wet?'#b67757':honey);
      if(wet){r(x-7,y-5,3,1,'#9dc7bb');r(x-4,y-6,1,1,sky);r(x+5,y-9,2,1,sky);}
      if(state.stage==='seed'){
        for(const u of [-4,0,4]){r(x+u-1,y-7,3,2,bark);r(x+u-1,y-8,2,2,gold);r(x+u-1,y-8,1,1,cream);}
      }else if(state.stage==='sprout'||state.stage==='ripe'){
        const ripe=state.stage==='ripe',root=y-5;
        const foliage=(u,v,side)=>{
          const l=side<0?u-6:u;
          r(l+1,v-3,4,4,pine);r(l,v-4,6,3,pine);r(l+1,v-4,4,3,leaf);
          r(l+(side<0?0:2),v-4,4,2,lime);r(l+(side<0?0:4),v-4,2,1,bud);
        };
        e(x,root,5,1,shade);r(x-1,root-6,2,7,pine);r(x-1,root-5,1,5,lime);
        if(!ripe){
          foliage(x,root-3,-1);foliage(x,root-5,1);
        }else if(state.crop==='sunflower'){
          r(x-1,root-15,2,14,pine);r(x,root-14,1,12,leaf);
          foliage(x,root-3,-1);foliage(x,root-6,1);
          const cx=x+Math.round(Math.sin(n*1.6)),cy=root-15;
          e(cx,cy,5,5,oak);
          for(let i=0;i<8;i++){
            const a=i*Math.PI/4;
            e(Math.round(cx+4*Math.cos(a)),Math.round(cy+4*Math.sin(a)),2,2,i%2?'#ffb72e':'#ffdc45');
          }
          e(cx,cy,3,3,bark);e(cx,cy,2,2,oak);r(cx-1,cy-2,2,1,honey);r(cx+1,cy,1,1,bark);
        }else if(state.crop==='bean'){
          r(x,root-18,2,18,bark);r(x,root-18,1,14,honey);
          for(let i=0;i<3;i++){
            const left=i%2===0,v=root-4-i*5,u=x+(left?-5:3);
            foliage(x,v,left?-1:1);r(u,v-2,3,6,pine);r(u,v+3,2,1,pine);
            r(u,v-2,2,5,lime);r(u,v-2,1,3,bud);r(u+1,v,1,1,leaf);
          }
        }else if(state.crop==='carrot'){
          // Feathery tops and a few orange shoulders above the furrow.
          for(const dx of [-4,0,4]){
            const top=root-17+Math.abs(dx);
            f([[x-1,root-5],[x+dx-2,top],[x+dx+2,top],[x+1,root-5]],pine);
            for(let j=0;j<3;j++){
              const u=x+dx-Math.sign(dx)*j,v=top+j*2;
              r(u-2,v,4,2,leaf);r(u-2,v,3,1,lime);r(u-1,v-1,1,1,bud);
            }
          }
          e(x,root-3,5,4,bark);e(x,root-3,4,3,'#ef6a22');
          r(x-3,root-5,5,2,'#ffad31');r(x-2,root-5,2,1,cream);r(x+1,root-3,3,1,oak);
          r(x-4,root,8,1,dirt);r(x-5,root,3,1,shade);r(x+2,root,3,1,shade);
        }else if(state.crop==='wild'){
          foliage(x,root-1,-1);foliage(x,root-3,1);
          for(const [dx,h,c] of [[0,15,white],[-5,10,'#f1699d'],[5,9,'#afa5ff']]){
            const u=x+dx+Math.round(Math.sin(n*1.8+dx)),v=root-h;
            for(let j=1;j<h;j++)r(x+(u-x)*j/h,root-j,1,1,pine);
            e(u,v+1,3,3,dx===5?'#62549a':ruby);
            r(u-1,v-3,3,7,c);r(u-3,v-1,7,3,c);
            r(u-1,v-1,3,3,'#f59938');r(u-1,v-1,2,2,gold);r(u-1,v-2,1,1,white);
          }
        }else if(state.crop==='pumpkin'){
          foliage(x-1,root-7,-1);foliage(x+2,root-6,1);
          r(x,root-12,2,5,pine);r(x+1,root-13,3,2,leaf);r(x+2,root-13,2,1,lime);
          for(const dx of [-4,4,0]){
            const v=root-4;
            e(x+dx,v,4,dx?5:6,bark);e(x+dx,v,3,dx?4:5,'#d5511e');
            e(x+dx,v-1,3,dx?3:4,'#ff8e20');r(x+dx-1,v-3,2,2,gold);
          }
          r(x-2,root-10,4,2,leaf);r(x-1,root-10,2,1,lime);
        }else if(state.crop==='tomato'){
          r(x,root-18,2,18,bark);r(x,root-18,1,16,honey);
          foliage(x,root-11,-1);foliage(x,root-13,1);foliage(x,root-2,-1);
          for(const [dx,dy] of [[-4,-10],[4,-8],[-1,-3]]){
            const u=x+dx,v=root+dy;
            e(u,v,4,4,ink);e(u,v,3,3,ruby);e(u-1,v-1,2,2,red);
            r(u-2,v-1,2,1,cream);r(u-2,v-3,5,1,pine);r(u,v-4,1,3,lime);
          }
        }else if(state.crop&&state.crop!=='turnip'){
          produce(state.crop,r,e,f,x,root,foliage);
        }else{
          foliage(x,root-8,-1);foliage(x,root-10,1);r(x-2,root-16,3,8,leaf);r(x-2,root-16,2,5,lime);
          e(x,root-4,5,5,ruby);e(x,root-4,4,4,'#ee6c88');
          r(x-4,root-4,9,2,cream);r(x-3,root-2,7,2,cream);r(x-1,root,3,2,cream);
          r(x-2,root-7,2,1,'#ffd6bc');
        }
      }
    }
  }

  return {icon,object};
})();

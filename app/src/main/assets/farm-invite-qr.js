/* Offline invitation QR. The 45 ASCII bytes fit one version 3-L block.
   The URL contains only the short code, never a device or account key. */
'use strict';
window.FarmInviteQR=(()=>{
  const size=29,scale=8,border=4;
  // Degree-15 QR Reed-Solomon generator, omitting the leading 1.
  const generator=[29,196,111,163,112,74,10,105,105,139,132,151,32,134,26];
  function multiply(a,b){
    let product=0;
    while(b){
      if(b&1)product^=a;
      a=(a<<1)^(a&128?0x11d:0);
      b>>=1;
    }
    return product;
  }
  function block(url){
    // Byte mode (0100), 8-bit length, text, then a four-bit terminator.
    const data=[0x40|(url.length>>4)];
    let low=url.length&15;
    for(const ch of url){
      const byte=ch.charCodeAt(0);
      data.push((low<<4)|(byte>>4));
      low=byte&15;
    }
    data.push(low<<4);
    for(let i=0;data.length<55;i++)data.push(i%2?0x11:0xec);
    const parity=new Uint8Array(15);
    for(const byte of data){
      const factor=byte^parity[0];
      for(let j=0;j<15;j++)parity[j]=(parity[j+1]||0)^multiply(generator[j],factor);
    }
    return [...data,...parity];
  }
  function draw(canvas,code){
    canvas.width=canvas.height=(size+2*border)*scale;
    if(!/^[0-9]{6}$/.test(code))return false;
    const data=block('https://ld0.org/ancestral/invite/#code='+code);
    const cells=Array.from({length:size},()=>Array(size));
    for(let i=0;i<size;i++)cells[6][i]=cells[i][6]=i%2===0;
    // Finder patterns with white separators, plus one alignment pattern.
    for(const [cx,cy,r] of [[3,3,4],[25,3,4],[3,25,4],[22,22,2]]){
      for(let y=Math.max(0,cy-r);y<=Math.min(size-1,cy+r);y++){
        for(let x=Math.max(0,cx-r);x<=Math.min(size-1,cx+r);x++){
          const d=Math.max(Math.abs(x-cx),Math.abs(y-cy));
          cells[y][x]=r===2?d!==1:d!==2&&d!==4;
        }
      }
    }
    // Both copies of the format bits for level L, mask 3.
    for(let i=0;i<15;i++){
      const bit=(0x789d>>i)&1;
      cells[i<6?i:i<8?i+1:14+i][8]=bit;
      cells[8][i<8?28-i:i===8?7:14-i]=bit;
    }
    cells[21][8]=true;
    // Fill the unreserved modules in alternating two-column strips.
    let index=0,up=true;
    for(let right=size-1;right>0;right-=2){
      if(right===6)right--;
      for(let row=0;row<size;row++){
        const y=up?size-1-row:row;
        for(let x=right;x>=right-1;x--){
          if(cells[y][x]!==undefined)continue;
          const bit=((data[index>>3]||0)>>(7-index%8))&1;
          cells[y][x]=bit^((x+y)%3===0);
          index++;
        }
      }
      up=!up;
    }
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#000';
    cells.forEach((row,y)=>row.forEach((dark,x)=>{
      if(dark)ctx.fillRect((x+border)*scale,(y+border)*scale,scale,scale);
    }));
    return true;
  }
  return {draw};
})();

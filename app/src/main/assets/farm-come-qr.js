'use strict';
// Local QR Code Model 2 encoder for Come links. The link never leaves the
// device to make the image. Byte mode, error correction M, versions 5 and 6.
window.FarmComeQR=(()=>{
  function multiply(a,b){
    let result=0;
    while(b){
      if(b&1)result^=a;
      a=(a<<1)^((a&128)?0x11d:0);
      b>>=1;
    }
    return result;
  }

  function codewords(value,blocks,data,parity){
    // Four mode bits, eight length bits, ASCII bytes, four zero terminator bits.
    const bytes=[0x40|(value.length>>4)];
    let carry=value.length&15;
    for(const c of value){
      const byte=c.charCodeAt(0);
      bytes.push((carry<<4)|(byte>>4));
      carry=byte&15;
    }
    bytes.push(carry<<4);
    for(let i=0;bytes.length<blocks*data;i++)bytes.push(i%2?0x11:0xec);

    // Reed-Solomon generator over GF(256), then equal-length interleaved blocks.
    const generator=[1],result=[];
    for(let i=0,root=1;i<parity;i++,root=multiply(root,2)){
      generator.push(0);
      for(let j=i+1;j>0;j--)generator[j]^=multiply(generator[j-1],root);
    }
    for(let b=0;b<blocks;b++){
      const remainder=new Uint8Array(data+parity);
      remainder.set(bytes.slice(b*data,(b+1)*data));
      for(let i=0;i<data;i++){
        result[i*blocks+b]=bytes[b*data+i];
        for(let j=1;j<=parity;j++)remainder[i+j]^=multiply(remainder[i],generator[j]);
      }
      for(let i=data;i<remainder.length;i++)result[i*blocks+b]=remainder[i];
    }
    return result;
  }

  function symbol(n,words,mask){
    const m=Array.from({length:n},()=>Array(n).fill(null));
    for(let i=0;i<n;i++)m[6][i]=m[i][6]=1-i%2;
    for(const [cx,cy] of [[3,3],[n-4,3],[3,n-4],[n-7,n-7]]){
      const alignment=cx===n-7,r=alignment?2:4;
      for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){
        if(y<0||x<0||y>=n||x>=n)continue;
        const d=Math.max(Math.abs(x-cx),Math.abs(y-cy));
        m[y][x]=alignment?+(d!==1):+(d!==2&&d!==4);
      }
    }

    // Two copies of the BCH-protected format bits. M uses level bits 00.
    let rem=mask<<10;
    for(let i=14;i>=10;i--)if(rem&(1<<i))rem^=0x537<<(i-10);
    const format=((mask<<10)|rem)^0x5412;
    for(let i=0;i<15;i++){
      const bit=(format>>i)&1;
      if(i<8)m[i<6?i:i+1][8]=m[8][n-1-i]=bit;
      else m[8][i===8?7:14-i]=m[n-15+i][8]=bit;
    }
    m[n-8][8]=1;

    let index=0,up=true;
    for(let col=n-1;col>0;col-=2,up=!up){
      if(col===6)col--;
      for(let row=0;row<n;row++)for(let x=col;x>=col-1;x--){
        const y=up?n-1-row:row;
        if(m[y][x]!==null)continue;
        const p=x*y,a=p%2+p%3;
        const flip=[(x+y)%2,y%2,x%3,(x+y)%3,((x/3|0)+(y/2|0))%2,
          a,a%2,(p%3+x+y)%2][mask]===0;
        const byte=words[index>>3]||0; // Zero remainder bits.
        m[y][x]=((byte>>(7-index%8))&1)^flip;
        index++;
      }
    }
    return m;
  }

  // Favor balanced symbols without runs, solid squares or finder-like patterns.
  function penalty(m){
    const n=m.length;
    let score=0,dark=0;
    for(let i=0;i<n;i++){
      for(const line of [m[i],m.map(row=>row[i])]){
        let run=0,pattern=0;
        for(let j=0;j<n;j++){
          run=line[j]===line[j-1]?run+1:1;
          if(run>=5)score+=run===5?3:1;
          pattern=((pattern<<1)|line[j])&2047;
          if(j>=10&&(pattern===0x05d||pattern===0x5d0))score+=40;
        }
      }
      for(let j=0;j<n;j++){
        const v=m[i][j];
        dark+=v;
        if(i&&j&&m[i-1][j]===v&&m[i][j-1]===v&&m[i-1][j-1]===v)score+=3;
      }
    }
    return score+10*Math.floor(Math.abs(20*dark/(n*n)-10));
  }

  function draw(canvas,value){
    if(!canvas)return false;
    canvas.width=canvas.height=0; // Clear any prior request, even on failure.
    if(typeof value!=='string'||!value.length||value.length>106||/[^!-~]/.test(value))return false;
    const context=canvas.getContext('2d');
    if(!context)return false;
    const n=value.length<=84?37:41;
    const words=n===37?codewords(value,2,43,24):codewords(value,4,27,16);
    let best,lowest=Infinity;
    for(let mask=0;mask<8;mask++){
      const m=symbol(n,words,mask),score=penalty(m);
      if(score<lowest){best=m;lowest=score;}
    }
    const scale=8,margin=4;
    canvas.width=canvas.height=(n+2*margin)*scale;
    context.fillStyle='#fff';
    context.fillRect(0,0,canvas.width,canvas.height);
    context.fillStyle='#000';
    best.forEach((row,y)=>row.forEach((v,x)=>{
      if(v)context.fillRect((x+margin)*scale,(y+margin)*scale,scale,scale);
    }));
    return true;
  }
  return {draw};
})();

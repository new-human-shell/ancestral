/* The numbers are internal color IDs. Zero always means an empty square. */
'use strict';
window.CatSudokuCore=(()=>{
  const cells=Array.from({length:81},(_,i)=>i);
  const units=Array.from({length:27},()=>[]);
  const groups=cells.map(i=>{
    const row=Math.floor(i/9),col=i%9;
    const ids=[row,9+col,18+3*Math.floor(row/3)+Math.floor(col/3)];
    for(const id of ids)units[id].push(i);
    return ids;
  });
  const size=new Uint8Array(512);
  for(let m=1;m<512;m++)size[m]=1+size[m&(m-1)];

  function conflicts(board){
    const bad=new Set();
    for(const unit of units){
      const first=[];
      for(const i of unit){
        const cat=board[i];
        if(!cat)continue;
        if(first[cat]!==undefined){bad.add(first[cat]);bad.add(i);}
        else first[cat]=i;
      }
    }
    return bad;
  }

  // Prefer a square with only one possible cat, then a cat with only one
  // possible square in a unit. Otherwise branch on the fewest candidates.
  function next(board,level){
    const used=new Uint16Array(27),options=new Uint16Array(81);
    for(let i=0;i<81;i++)if(board[i]){
      const bit=1<<(board[i]-1);
      for(const id of groups[i])used[id]|=bit;
    }
    let best=-1,min=10;
    for(let i=0;i<81;i++)if(!board[i]){
      const [r,c,b]=groups[i];
      const mask=options[i]=511&~(used[r]|used[c]|used[b]);
      if(size[mask]<=1)return [i,mask];
      if(size[mask]<min){min=size[mask];best=i;}
    }
    if(best===-1)return [-1,0];
    if(level!=='easy')for(const unit of units){
      let seen=0,repeated=0;
      for(const i of unit){
        repeated|=seen&options[i];
        seen|=options[i];
      }
      const single=seen&~repeated;
      if(single){
        const bit=single&-single;
        for(const i of unit)if(options[i]&bit)return [i,bit];
      }
    }
    return [best,options[best]];
  }

  // With an RNG, build and keep one random solution. Without one, undo
  // every move and reject a removal on ambiguity or excessive search.
  function search(board,level,rng){
    let budget=1500;
    function visit(){
      if(!rng&&--budget<0)return 2;
      let [i,mask]=next(board,level);
      if(i<0)return 1;
      // Easy needs only naked singles. Medium can also use hidden singles.
      if(level!=='hard'&&size[mask]>1)return 0;
      let count=0;
      while(mask){
        let choices=mask;
        if(rng&&size[mask]>1){
          const skip=Math.floor(rng()*size[mask]);
          for(let k=0;k<skip;k++)choices&=choices-1;
        }
        const bit=choices&-choices;
        mask^=bit;
        board[i]=32-Math.clz32(bit);
        count+=visit();
        if(rng&&count)return 1;
        board[i]=0;
        if(count>1)return 2;
      }
      return count;
    }
    return visit();
  }

  function generate(level='easy',rng=Math.random){
    const solution=Array(81).fill(0);
    search(solution,'hard',rng);
    const given=solution.slice(),order=cells.slice();
    const target=level==='hard'?26:level==='medium'?34:44;
    let left=81;
    while(order.length&&left>target){
      const [i]=order.splice(Math.floor(rng()*order.length),1);
      given[i]=0;
      if(search(given,level)===1)left--;
      else given[i]=solution[i];
    }
    return {given,solution};
  }

  function pickHint(board,solution){
    const mistake=board.findIndex((cat,i)=>cat&&cat!==solution[i]);
    return mistake>=0?mistake:next(board,'hard')[0];
  }
  return {generate,conflicts,pickHint};
})();

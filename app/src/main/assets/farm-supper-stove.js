/* No kitchen timer runs in the background. The contents of the pan, the
   notebook and Luna's later copy are all derived from the same few inputs. */
'use strict';
window.FarmSupperStove=H=>{
  const {page,paint,touch,update,draft,write,sound,text,fine,menu,extras}=H;
  const A=FarmSupperArt;
  const match=(x,y)=>x.length===y.length&&x.every((v,i)=>v===y[i]);
  const key=k=>menu[k].name;
  const names={
    moon:['1','2','3','4','5','6','7'],
    pan:['Warm','High','Flip'],
    iron:['1','2','3','4','5','6','7','8','9'],
    red:['First bowl','Second bowl','Last bowl','Stir']
  };
  const prepare=(d,steps=d.steps)=>{
    const {dish,extra}=d;
    if(dish==='moon')return {value:[...steps],ready:steps.length===7};
    if(dish==='pan'){
      const heat=[0,0];let side=0;
      for(const step of steps){
        if(step===2)side=1-side;else heat[side]=Math.min(6,heat[side]+step+1);
      }
      return {heat,side,value:heat,ready:heat.every(x=>x>0)};
    }
    if(dish==='iron'){
      const value=Array(16).fill(0);
      for(const button of steps){
        const i=button+Math.floor(button/3);
        for(const index of [i,i+1,i+4,i+5])value[index]=Math.min(2,1+value[index]);
      }
      return {value,ready:steps.length>=2};
    }
    const ids=[extra==='bean'?'bean':'potato',extra==='carrot'?'chive':'carrot',extra==='bean'?'chive':extra];
    let stirs=0;const mins=[null,null,null];
    for(const step of steps){
      if(step<3)mins[step]=0;else{
        for(let i=0;i<3;i++)if(mins[i]!=null)mins[i]++;
        stirs++;
      }
    }
    return {value:mins,ids,mins,stirs,ready:mins.every(x=>x>0)};
  };
  function ideal({dish,extra,copy}){
    if(copy)return copy.steps;
    const sweet=['apple','red','green','two-color','berry','pear'].includes(extra);
    if(dish==='moon')return sweet?[3,4,2,5,1,6,0]:[3,2,4,1,5,0,6];
    if(dish==='iron')return sweet?[0,2,3,5,7]:[1,3,5,7];
    if(dish==='pan')return sweet?[1,1,2,0,1]:[1,0,2,1,1];
    return extra==='bean'?[0,3,3,3,1,3,3,2,3]:[0,3,3,1,3,3,2,3];
  }
  function record(d=draft()){
    const made=prepare(d),goal=prepare(d,ideal(d)).value;
    const result=made.value;
    const met=match(result,goal);
    let description='';
    switch(d.dish){
      case 'moon':
        description=met?'A crescent with the folds turned out like the pages of a book.':
          d.steps[0]===3?'One ear is on the wrong side of the rabbit. Lulu holds it up to the mirror to check.':
          'A little pocket with a tail where the last two pleats met. Luna wants to know if it can swim.';break;
      case 'pan':
        description=met?'The edge shatters at the touch of a fork. Both halves are softer than the steam coming off them.':
          result.some(v=>v>4)?'A ring like the darker outside of a tree. “That’s my part,” says Mei, before it lands.':
          'A pale gold pancake like the moon in a storybook. Half the butter disappears before you sit down.';break;
      case 'red':
        description=met?'Every piece still has its own shape, even the smallest one.':
          result.every(x=>x===result[0])?'Three ingredients marching in step. The spoon stands upright for a second.':
          'The broth has gone the color of a sweet potato. Nobody can tell which vegetable started it.';break;
      case 'iron':
        description=met?'Every high square is a cup for a little pool of butter. The rest is all edges.':
          result.filter(Boolean).length===16?'A whole quilt. Luna wants a pair of scissors to get her piece out of the middle.':
          'The light comes through the holes. You hold it up to the wall. Someone has made a very small castle.';break;
    }
    return {dish:d.dish,extra:d.extra,steps:d.steps.slice(),result,met,description};
  }
  function method(p){
    const xs=p.steps;
    if(!xs?.length)return '';
    if(p.dish==='red')return 'Stirs for each bowl · '+p.result.join(' / ')+'.';
    if(p.dish==='pan')return 'Side A · '+p.result[0]+'   Side B · '+p.result[1]+'.';
    return (p.dish==='iron'?'Pours · ':'Pleats · ')+xs.map(x=>x+1).join('  ');
  }
  function challenge(){
    const d=draft(),original=d.copy;
    const {dish,extra}=d;
    const root=page(original?'Just the way it was':key(dish),menu[dish].alt,
      original?fine('From my old card · '+(original.title||key(dish))):'',[],true);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rows=d.steps.slice(),status='',spin=0,impulse=1;
    const exact=ideal(d),goal=prepare(d,exact).value;
    let state=prepare(d);
    const same=()=>match(state.value,goal);
    const available=i=>dish==='moon'?!rows.includes(i):dish==='red'?i===3||state.mins[i]===null:true;
    const next=()=>rows.every((x,i)=>x===exact[i])?exact[rows.length]:null;
    function commit(nextRows,msg=''){
      if(!write({steps:nextRows}))return;
      rows=nextRows;status=msg;state=prepare(d,nextRows);refresh();
    }
    function choose(i){
      if(!Number.isInteger(i)||i<0||i>=names[dish].length||!available(i))return;
      if(rows.length>=24){status='The page is full. Try a clean page or serve this one.';return refresh();}
      if(dish==='pan'&&i===2)impulse=reduced?1:0;
      if(dish==='pan'&&i!==2&&state.heat[state.side]===6){
        status='As dark as I like it. I can flip it now or undo the last turn.';return refresh();
      }
      if(dish==='red'&&i===3){
        if(state.mins.every(v=>v==null)){status='Just the water. Add a bowl before you stir.';return refresh();}
        if(reduced)spin+=.92;
      }
      sound([dish==='red'&&i===3?-5:[0,2,4,7,9,11,12,14,16][i]]);
      commit([...rows,i]);
    }
    function undo(){
      impulse=1;
      if(rows.length)commit(rows.slice(0,-1));
    }
    function restart(){impulse=1;commit([]);}
    function guide(){
      const steps=exact.map(i=>names[dish][i]).join(' · ');
      status=(original?'I can just make out the writing. ':'Under the folded corner. ')+steps+'.';
      refresh();
    }
    function refresh(){
      let note='',brief='',list=[],columns=3,selected=[];
      const ok=same();
      if(dish==='moon'){
        brief='Pleats · '+rows.length+' / 7';
        note=ok?'It fits exactly.':rows.length===7?'A different fold. We can keep it.':next()!=null?
          'Pinch the center, then work out in pairs. The next fold is '+(next()+1)+'.':
          'The ridges lean in a new direction. Keep pinching, or undo the last fold.';
        if(original&&!ok)note='Pinch all seven tabs in the order Luna wrote down.';
        columns=4;selected=rows.map(i=>'key'+i);
      }else if(dish==='pan'){
        brief='A · '+state.heat[0]+' of '+goal[0]+'     B · '+state.heat[1]+' of '+goal[1];
        note=ok?'It smells right.':(state.side?'B':'A')+' is down. Warm adds one bar. High adds two. Flip to cook the other side. Aim for the white marks.';
      }else if(dish==='red'){
        columns=2;
        const names=state.ids.map(id=>extras[id].short);
        note=ok?'Every bowl is ready at once.':'Put in each bowl just before its turn. A stir only counts for the bowls already in the pot.';
        brief=names.map((id,i)=>id+' '+(state.mins[i]??'–')+'/'+goal[i]).join(' · ');
        list=names.map((id,i)=>[(available(i)?'Add ':'✓ ')+id,()=>choose(i),'key'+i]);
        selected=state.mins.flatMap((x,i)=>x==null?[]:['key'+i]);
        list.push(['Stir once',()=>choose(3),'key3']);
      }else{
        note=ok?'A perfect match.':'Each pour coats the four squares around a number. A second coat turns amber. Match the little card at the right.';
        brief=state.value.filter((v,i)=>v===goal[i]).length+' of 16 squares match.';
      }
      if(!list.length)list=names[dish].map((v,i)=>[v,()=>choose(i),'key'+i]);
      const proposed=state.ready&&(!original||ok);
      update(root,fine(brief)+text(status||note),list,columns,selected,[
        proposed&&[original?'Try the first bite':ok?'Bring it to the table':'Keep this version',()=>{
          const p=record({...d,steps:rows});if(original)return H.echo(p,original);H.serve(p);
        },'serve'],
        rows.length&&['Undo',undo,'undo'],rows.length&&['Try again',restart,'reset'],
        ['Read the card',guide,'hint']
      ]);
      for(let i=0;i<list.length;i++)root.querySelector('[data-choice=key'+i+']').disabled=!available(i);
    }
    refresh();
    const c=paint(root,(a,n)=>{
      if(dish==='moon')A.moon(a,n,rows,original?null:next(),extra);
      if(dish==='pan'){
        A.skillet(a,n,state,goal,extra,impulse);
        impulse=Math.min(1,impulse+.104);
      }
      if(dish==='iron')A.iron(a,n,state.value,goal,extra);
      if(dish==='red'){
        const turn=state.stirs*.92;
        spin+=(turn-spin)*.24;
        A.soup(a,n,state,goal,extra,spin);
      }
    },dish==='pan'?48:90);
    touch(c,(x,y)=>{
      if(dish==='moon'&&x>=20&&x<161)choose(Math.round((x-31)/20));
      else if(dish==='iron'&&x>=22&&x<90&&y>=20&&y<88){
        const j=Math.round((x-35)/22),k=Math.round((y-33)/22);
        if(j>=0&&j<3&&k>=0&&k<3)choose(j+k*3);
      }else if(dish==='pan')choose(x>118?2:x<63?0:1);
      else if(dish==='red')choose(x>145?1:x<32?y<55?0:2:3);
    });
  }
  return {challenge,method,prepare};
};

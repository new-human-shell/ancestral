/* Two witnesses. A catchword at the foot of each leaf tells
   the reader which of two accounts to pick up next. */
'use strict';
window.FarmSkySalt=(()=>{
  const S=FarmSky,A=FarmSkyArt,L=FarmSkyLoft,T=FarmSkyTale;
  const {page,leave,book}=S;
  const {ink,black,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  const volumes=[
    ['The keeper and the clock','Charles','Eva',[
      [0,'Once there was a man who kept the town clock.','Clock'],
      [1,'Clock is a funny word for something the size of a house.','Home'],
      [1,'Home was where he went to get the oil. I could get him to stay for supper if I hurried.','There'],
      [0,'There was a time when all the houses kept a different hour. The keeper put an end to it.','Sometimes'],
      [1,'Sometimes he’d come late. I used to turn the kitchen clock back so we’d have more time.','After'],
      [0,'After a while, in every house but his own, it was possible to say exactly when he’d arrive.','End']
    ]],
    ['The lights on the hill','Eva','Charles',[
      [1,'Years ago my mother walked up the hill to turn the light on in the tower.','By'],
      [0,'By six every morning I’d have my boots on ready and the kettle boiling.','What'],
      [1,'What I meant was, she always came home before I got up.','Every'],
      [1,'Every morning I’d put my hand on the kettle to see how long ago she’d been there.','How'],
      [0,'How early that boy used to get up. He thought I didn’t know.','Some'],
      [0,'Some mornings the marks his fingers made in the steam would still be there when I put the kettle on again.','End']
    ]]
  ];
  function bind(a,z,n,order){
    const {r,e,f,line,box,text}=a;
    A.skyline(a,z,6,87);r(0,83,210,30,plum);
    f([[19,20],[105,32],[190,20],[198,94],[105,104],[10,94]],black);
    f([[20,23],[105,35],[189,23],[195,91],[105,100],[14,91]],red);
    f([[22,16],[105,26],[188,16],[192,88],[105,96],[18,88]],cream);
    f([[22,16],[79,14],[104,25],[103,91],[86,85],[18,86]],pearl);
    f([[107,26],[128,17],[188,16],[192,85],[124,85],[107,92]],white);
    r(104,27,2,62,sand);
    for(let i=0;i<6;i++){
      const v=32+i*8,x=order[i]===1?124:32;
      r(101,v,9,2,plum);
      if(order[i]==null)continue;
      const hue=order[i]===1?royal:wine;
      r(x,v,53,1,hue);r(x,v+2,31,1,hue);r(x+34,v+2,10,1,hue);
      line(105,v,x+(order[i]?0:53),v+1,hue);
    }
    text(57,22,volumes[n][1].toUpperCase(),wine);text(149,22,volumes[n][2].toUpperCase(),royal);
    for(let j=0;j<2;j++)if(order.filter(k=>k===j).length<3)A.sparkle(a,28+155*j,76,z,red);
    r(99,92,7,19,wine);r(101,92,3,19,red);
  }
  function leaf(s,k){
    const list=volumes[s.part][3].filter(row=>k===row[0]);
    return list[s.order.filter(j=>j===k).length];
  }
  const spine=s=>s.order.map((k,i)=>leaf({...s,order:s.order.slice(0,i)},k));
  const first=line=>line.split(' ')[0];
  const right=s=>volumes[s.part][3][s.order.length]?.[0];
  function library(bench=1,tip=''){
    const s=L.current(6,{part:0,order:[]}),{part,order}=s;
    const [title,x,y,all]=volumes[part],row=spine(s);
    const hands=[x,y],look=order.length?row.at(-1)[2]:first(all[0][1]);
    const pic=(a,z)=>bind(a,z,part,order);
    const save=(list,p=part)=>{L.keep(6,{order:list,part:p});library();};
    const read=k=>{
      if(k!==right(s))return library(1,'That leaf starts with “'+first(leaf(s,k)[1])+'”. The mark in the corner says “'+look+'”.');
      FarmScore.phrase([k?2:1],true);save([...order,k]);
    };
    if(order.length===all.length){
      const finish=()=>L.finish(6,{line:'An hour’s difference reported on either side of the reading table. Please give both times when you ask for a ticket.',
        reply:'Turn to the end of the book. Put your finger there. See how much more room there is?'},[
        ['eva','He put his thumb here. You can see where he turned the page.'],
        ['charles','There isn’t a page there.'],
        ['eva','I know. He tried anyway.']
      ],pic,[['Read both again',()=>save([],0),'read']]);
      return page(title,row.map(([k,line])=>hands[k]+' · '+line),[
        part===0?['The second book',()=>save([],1),'next']:['Bind both volumes',finish,'done'],
        ['Read this one again',()=>save([]),'read'],leave,book
      ],pic,{note:'Two beginnings · '+(part+1)+' / 2'});
    }
    const options=[leaf(s,0),leaf(s,1)];
    page(title,[
      'Two piles of leaves. In the corner of each page is the first word of the next one. Put both sides of the story back together.',
      row.length?hands[row.at(-1)[0]]+' · '+row.at(-1)[1]:'The title page is still here.',
      'Look for “'+look+'”.',tip,...options.map((v,k)=>v?hands[k]+' · '+v[1]:null)
    ],[
      ...options.map((v,k)=>v&&['Take '+hands[k]+'’s page',()=>read(k),'leaf'+k,first(v[1])+' …']),
      order.length>0&&['Undo the stitch',()=>save(order.slice(0,-1)),'undo'],
      ['Help me read',()=>library(1,'Try the '+(right(s)?'right':'left')+' pile.'),'hint'],L.seal(6),leave
    ],pic,{note:'Volume '+(part+1)+' · '+order.length+' of 6 leaves'});
  }
  const plates=[
    ['Half a peach','Take the side without the bruise.','“Is that something you do at home? Give the best half away?”',
      'Ruth turns it end for end, bites the bruise out and gives you that half. It’s a little bit smaller now.'],
    ['Two dumplings','Try mine first. It’s hotter in the middle.','“Don’t you have to tell me what’s inside first?”',
      'Together you work out a system for getting the first steam out with just the corner of a tooth.'],
    ['Fried rice','Scrape up the brown part from the pan.','“I thought I could smell it from all the way over there.”',
      'Ruth asks for a minute alone with the spoon and the pan. She’s very thorough.'],
    ['The last piece of toast','Here. There’s enough for one more piece.','“You mean if we break this one into two pieces there’s still one left?”',
      'By the time you’re through, the table’s covered in crumbs and Ruth has worked out an argument for keeping every other one.']
  ];
  const habits=[
    ['Everybody talks at once','“We did that once. We got in a terrific fight over whether something was a train or the salt. Two conversations.”',
      'There’s only one thing either of you can think of to say, so you count to three and say it together.'],
    ['We go around the table','“In a circle? Can I go twice?”',
      'You tell her something that happened on the way here. She tells you what she was doing while it happened. It takes a long time to come around to the beginning.'],
    ['Sometimes it’s quiet','“All right.”',
      'For a while you can hear somebody a few houses down playing the low part of a duet. Ruth supplies the other part with a fork.'],
    ['We keep a plate warm','“Even if they don’t know they’re coming?”',
      'She starts checking the street. After a while the boy in bedroom slippers puts his face in the kitchen window. He’s brought a lemon.']
  ];
  function kitchen(a,n,choice,other,fold=false){
    const {r,e,f,line,box,text}=a;
    A.skyline(a,n,7,57);
    for(let u of [7,46,160,199])r(u,0,4,69,black);
    r(0,23,210,3,ink);r(0,49,210,12,wine);
    T.girl(a,106,56,n,1);
    e(105,103,107,55,black);e(105,102,105,52,wood);
    e(105,102,101,49,cream);e(105,102,99,47,cloud);
    for(let j=0;j<11;j++){
      const x=10+j*19,h=57+Math.round(((x-105)/19)**2);
      r(x,h,4,110-h,'#fff8d460');
    }
    r(18,84,173,5,'#cb685d3b');r(11,98,187,4,'#cb685d3b');
    function place(x,y,k){
      e(x,y+2,25,10,plum);e(x,y,25,10,royal);e(x,y,23,8,pearl);e(x,y,19,6,mist);
      if(k<0)return;
      if(k===0){
        e(x,y-3,12,7,rust);e(x,y-4,12,6,orange);e(x,y-5,10,5,gold);e(x,y-5,4,3,wood);
        r(x-7,y-7,4,1,pearl);
      }else if(k===1){
        for(let j of [-1,1]){
          const u=x+j*7;
          e(u,y-1,7,5,wood);e(u,y-3,7,5,pearl);r(u-1,y-8,3,6,sand);
          for(let i=0;i<3;i++)r(u+i*4-5+A.pulse(n+i),y-10-(n+4*i)%9,2,4,'#ffedd580');
        }
      }else if(k===2){
        e(x,y-3,14,6,wood);e(x,y-4,13,6,sand);
        for(let j=0;j<26;j++)r(x-9+FarmArt.noise(j,11)%18,y-7+FarmArt.noise(j,44)%6,2,1,[pearl,green,red,gold][j%4]);
      }else{
        box(x-10,y-10,22,13,rust,plum,orange);box(x-8,y-9,18,10,sand,wood,cream);r(x-5,y-6,5,3,gold);
      }
      r(x-33,y-8,2,16,ink);r(x-29,y-8,2,16,sand);
    }
    place(71,89,choice);place(141,75,other);
    if(fold)place(126,108,choice);
    e(49,72,5,4,red);r(47,62,4,9,pearl);e(49,59,2,4,gold);
  }
  const start=()=>({choice:-1,other:-1,habit:-1});
  function supper(i=1,at=-1){
    const s=L.current(7,start()),{choice,other,habit}=s;
    const order=(patch,j)=>{L.keep(7,{...s,...patch});supper(1,j);};
    if(at===-1)at=choice<0?0:other<0?1:habit<0?2:3;
    const art=(a,z)=>kitchen(a,z,choice,other,habit===3);
    const note=at?plates[choice][0]+(other>=0?' · '+plates[other][0]:''):'Two places at the table';
    if(!at)return page('What’s for supper?',[
      'Ruth has pushed the table right up to the window. Half of it sticks out over your town. The other half is in her kitchen.',
      'There are four things in the cupboard. Pick one to share.'
    ],[
      ...plates.map(([title],j)=>[title,()=>order({choice:j,other:-1,habit:-1},1),'dish'+j]),L.seal(7),leave
    ],art,{note});
    if(at===1){
      const next=(choice+1+(S.state().ending||0))%4;
      return page('The other plate',['“'+plates[choice][1]+'”',plates[choice][2],plates[choice][3]],[
        ['Ask what she likes',()=>order({other:next===choice?(next+1)%4:next},2),'ruth'],
        ['Another dish',()=>supper(1,0),'dishes'],leave,book
      ],art,{note});
    }
    if(at===2)return page(plates[other][0],[
      'Ruth puts the good plate in front of you and sits down so hard the forks come off the table.',
      '“What do you do at your house while you’re eating?”'
    ],[...habits.map(([title],j)=>[title,()=>order({habit:j},3),'table'+j]),leave,book],art,{note});
    const finish=()=>L.finish(7,{choice,other,habit,line:'At the High and Dry, '+plates[choice][0].toLowerCase()+' on the near side, '+plates[other][0].toLowerCase()+' on the far side. How long a table do you need?',
      reply:'Up here we measure it in elbows. There’s room at the end.'},[
        'She takes both plates, brings them back wet, and leaves the kitchen window open.',
        '“You can put your end away if you want. Leave me mine.”'
      ],art,[['Another evening',()=>order(start(),0),'more']]);
    page('Over supper',[habits[habit][1],habits[habit][2]],[
      ['Clear the table',finish,'done'],['Tell her something else',()=>supper(1,2),'another'],L.seal(7),leave
    ],art,{note});
  }
  return {library,supper,kitchen,bind,volumes,leaf,first};
})();

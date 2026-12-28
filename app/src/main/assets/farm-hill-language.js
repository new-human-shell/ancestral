/* Signal Hill's glass machine. A closed language over small integers:
   words can be renamed and combined, with no access to browser objects.
   Both the text editor and the cut type produce the same token tape. */
'use strict';
window.FarmHillLanguage=(()=>{
  const signs='FLR*.@~23?!^/';
  const names=['walk','left','right','light','stay','other','douse','twice','three','wall','wick','red','done'];
  const meanings=[
    'Take one step forward.',
    'Turn a quarter to the left.',
    'Turn a quarter to the right.',
    'Light the lamp under your feet.',
    'Wait here for one beat.',
    'Hand the words to the other traveler.',
    'Put out the lamp under your feet.',
    'Do the next group twice.',
    'Do the next group three times.',
    'If the way ahead is closed, do the group.',
    'If standing on an unlit lamp, do the group.',
    'If the red keeper is listening, do the group.',
    'Close the nearest open group.'
  ];
  const move=[[1,0],[0,1],[-1,0],[0,-1]];
  const compass=['east','south','west','north'];
  const colors=['Red','Blue'],length=96,budget=384,slots=8;
  const glyph=i=>i<13?i+8:i-13;
  const code=src=>Array.from(src.replace(/\s/g,''),v=>signs.indexOf(v));
  const cell=(x,y)=>y*8+x;
  const x=k=>k%8,y=k=>k>>3;
  const pos=k=>'('+ (x(k)+1)+', '+ (y(k)+1)+')';
  const point=([a,b,d])=>({k:cell(a,b),d});
  function map(rows,people,targets){
    const line=rows.join('');
    const find=c=>Array.from(line,(v,i)=>v===c?i:-1).filter(i=>i>=0);
    return {people:people.map(point),targets:targets.map(([i,j])=>cell(i,j)),walls:find('#'),stairs:find('='),lamps:find('*')};
  }
  function story(title,line,tip,end,people,targets,track,src){
    return {title,line,tip,end,map:map(track,people,targets),solution:code(src)};
  }
  // Each chart fits a sheet of sixty-four panes. Y counts down from the sky.
  const stages=[
    story('A lamp at the bend',
      'A little red coat has come in through the window. Light the lantern on the corner, turn left and take the high road to the red door.',
      'Walk twice. Light the lantern. Turn left. Walk three more times. Every line is read from the beginning when you ring the bell.',
      'The light on the corner stays on after the little figure has gone inside. Someone has left a scarf on the railing.',
      [[1,5,0]],[[3,2]],[
        '########','########','###.####','###.####','###.####','#..*####','########','########'
      ],'FF*LFFF'),
    story('The disappearing stair',
      'The hillside has a second staircase reflected in it. Cross the two moving steps, light the middle wick and reach the red door.',
      'Striped stairs accept a foot on even beats, including zero. Stay one beat before stepping onto a dim stair. You can also put stay inside a wall group.',
      'There is just enough room between two steps for the word “wait.” The child who put it there is the first to cross.',
      [[1,4,0]],[[6,4]],[
        '########','########','########','########','#..=*=.#','########','########','########'
      ],'F.FF*.FF'),
    story('Two keepers',
      'Blue can see a light on the opposite bank. Give each keeper a turn on the road. Light both lamps and come home to the two doors.',
      'Red walks twice with a stop for the light in between, turns left and takes two more steps. Hand the line to Blue and do the same with one last step.',
      'The two figures turn toward each other. One of them opens a little door in the machine. On the other side of the glass is a pair of eyes.',
      [[1,5,0],[6,2,2]],[[3,3],[4,3]],[
        '########','########','####.*.#','###..###','###.####','#.*.####','########','########'
      ],'F*FLFF @ F*FLF'),
    story('The four corners of a handkerchief',
      'A cloth seller has pinned four wicks around the market. Take one turn around the edge and finish at the very door you started from.',
      'The square has four equal sides. Try a twice group inside another twice group. Each side takes three steps and one turn.',
      'When the lamps have cooled the seller pins the cloth up beside the stove. The four little corners keep giving off a little light.',
      [[1,6,0]],[[1,6]],[
        '########','########','########','#*..*###','#.##.###','#.##.###','#*..*###','########'
      ],'22 3F/ *L //'),
    story('The rain machine',
      'Someone sold the keeper three different stairs. At the eastern door a cold lamp is waiting for you.',
      'Open a wall group, stay, close it, then walk. The group runs only if the next step is closed. You need six steps in all.',
      'Under the copper roof a family of sparrows has learned to drink out of the rising stair.',
      [[1,3,0]],[[7,3]],[
        '########','########','########','#..==.=*','########','########','########','########'
      ],'23 ?./ F // *'),
    story('The passing place',
      'A glass street lets two travelers walk straight through each other. Light the nearer wick on each journey. The doors are at the far ends.',
      'Both keepers need the same five steps and the same stop for a light. A word that calls the other keeper can go inside a twice group too.',
      'They pass each other in the glass. For an instant the coats mix to make a shade of violet nobody has a word for yet.',
      [[1,4,0],[6,4,2]],[[6,4],[1,4]],[
        '########','########','########','########','#..**..#','########','########','########'
      ],'2 2F/ * 3F/ @ /'),
    story('A stair for a star',
      'Put a lamp on every landing. From the last landing a visitor can see both rivers coming out of the same patch of sky.',
      'One landing takes two walks with a left turn in between and a right turn after. Try giving a name to the whole landing, then say that name four times.',
      'By the fourth landing it takes a long time to hear anything from the street below. All at once four people shout your word back at you.',
      [[1,6,0]],[[5,2]],[
        '########','########','#####*##','####**##','###**###','##**####','#.*#####','########'
      ],'22 F* L F* R //'),
    story('The last two windows',
      'At the end of the street each traveler has promised to make a turn toward the other. Can the same line carry them both home?',
      'Both walk three steps and light a lamp. Turn left. If red is listening, turn right twice. Take two more steps, then give the words to the other traveler.',
      'Each keeper is looking into another house. In the two windows someone is putting out breakfast at exactly the same time.',
      [[1,6,3],[6,6,3]],[[3,3],[4,3]],[
        '########','########','########','#*....*#','#.####.#','#.####.#','#.####.#','########'
      ],'2 3F/ * L ^RR/ FF @ /')
  ];
  const empty=()=>map(Array(8).fill('........'),[[1,6,0]],[[6,6]]);
  const blank=()=>({names:names.slice(),phrases:[],cards:{},solved:[],board:empty(),stars:{},last:0});
  const words=m=>[...m.names,...m.phrases.map(v=>v.name)];
  const spell=(m,line)=>{const w=words(m);return line.map(i=>w[i]).join(' ');};
  function valid(m,name,own=-1){
    if(!name||name.length>14||/[\s#]/u.test(name))return 'Choose one word of up to fourteen characters. Spaces and # divide the words.';
    if(words(m).some((w,i)=>i!==own&&w.toLowerCase()===name.toLowerCase()))return 'That word already does something. Try a different spelling.';
    return '';
  }
  function parse(m,text){
    const dict=words(m).map(v=>v.toLowerCase()),line=[];
    for(const [i,row] of text.split('\n').entries()){
      const body=row.split('#')[0].trim();
      if(!body)continue;
      for(const name of body.split(/\s+/)){
        const k=dict.indexOf(name.toLowerCase());
        if(k===-1)return {error:'Line '+(i+1)+' has a word the keeper hasn’t learned. “'+name.slice(0,24)+'”.'};
        line.push(k);
        if(line.length>length)return {error:'One sheet has room for '+length+' words.'};
      }
    }
    return {line};
  }
  function build(m,input,isPhrase=false){
    const dict=words(m),cache=new Map();
    function group(src,trail){
      const out=[],blocks=[out],home=()=>blocks[blocks.length-1];
      if(src.length>length)return {error:'One sheet has room for '+length+' words.'};
      for(let pc=0;pc<src.length;pc++){
        const op=src[pc],word='Word '+(pc+1);
        if(!Number.isInteger(op)||op<0||op>=dict.length)return {pc,error:word+' is missing from the word book.'};
        if(op===12){
          if(blocks.length===1)return {pc,error:word+' closes a group that never opened.'};
          blocks.pop();continue;
        }
        const row={op,pc};home().push(row);
        if(op>=13){
          if(trail.includes(op))return {pc,error:'“'+dict[op]+'” calls itself. Break the circle before ringing the bell.'};
          if(!cache.has(op)){
            const child=group(m.phrases[op-13].line,[...trail,op]);
            if(child.error)return {pc,error:'In '+dict[op]+' · '+child.error};
            cache.set(op,child.list);
          }
          row.list=cache.get(op);
        }else if(op>=7){
          if(blocks.length>12)return {pc,error:'Try splitting that nest of groups into shorter words.'};
          row.list=[];blocks.push(row.list);
        }
      }
      if(blocks.length!==1)return {pc:src.length,error:'Finish the open group with “'+dict[12]+'”.'};
      if(isPhrase&&!out.length)return {pc:0,error:'Give the word at least one instruction.'};
      return {list:out};
    }
    return group(input,[]);
  }
  const ahead=p=>{const [dx,dy]=move[p.d],a=x(p.k)+dx,b=y(p.k)+dy;
    return a<0||a>7||b<0||b>7?-1:cell(a,b);
  };
  function closed(board,k,tick){
    return k<0||board.walls.includes(k)||(board.stairs.includes(k)&&tick%2===1);
  }
  function run(m,board,line){
    const program=build(m,line),dict=words(m),frames=[],lit=new Set();
    const people=board.people.map(p=>({...p}));
    let active=0,tick=0,count=0,error=program.error||'',offset=program.pc;
    function snap(info,pc=-1,op=-1){
      frames.push({people:people.map(p=>({...p})),active,tick,lights:Array.from(lit),pc,op,info});
    }
    snap('Red waits at '+pos(people[0].k)+' facing '+compass[people[0].d]+'.');
    function exec(rows,source){
      for(const row of rows){
        const {op,list}=row,pc=source??row.pc,p=people[active];
        const next=ahead(p),stop=msg=>{offset=pc;error=msg;};
        if(++count>budget){stop('The bell stops after '+budget+' instructions. Try a shorter group.');return;}
        if(op>=7){
          let passes=1;
          if(op===7||op===8)passes=op-5;
          else if(op===9)passes=Number(closed(board,next,tick));
          else if(op===10)passes=Number(board.lamps.includes(p.k)&&!lit.has(p.k));
          else if(op===11)passes=Number(active===0);
          for(let n=0;n<passes&&!error;n++)exec(list,op>=13?pc:source);
          if(error)return;
          continue;
        }
        let what='';
        if(op===0){
          if(closed(board,next,tick)){
            stop(board.stairs.includes(next)?'The stair at '+pos(next)+' is down. Wait one beat.':
              colors[active]+' faces a wall to the '+compass[p.d]+'. Turn before walking.');return;
          }
          p.k=next;what='steps to '+pos(p.k);
        }else if(op===1||op===2){
          p.d=(p.d+(op===1?3:1))%4;what='turns '+compass[p.d];
        }else if(op===3||op===6){
          if(!board.lamps.includes(p.k)){stop('There’s no wick at '+pos(p.k)+'. Walk to a little lantern first.');return;}
          if(op===3){lit.add(p.k);what='lights the wick';}
          else{lit.delete(p.k);what='puts out the light';}
        }else if(op===4)what='waits a beat';
        else if(op===5){
          if(people.length!==2){stop('There’s only one keeper on this street.');return;}
          active=1-active;what='takes the next turn';
        }
        tick++;
        snap(dict[op]+'   ·   '+colors[active]+' '+what+'.',pc,op);
      }
    }
    if(!error)exec(program.list);
    const missing=board.lamps.filter(k=>!lit.has(k)),home=people.findIndex((p,i)=>p.k!==board.targets[i]);
    const success=!error&&frames.length>1&&!missing.length&&home===-1;
    const note=error||(success?'All the lamps are lit. Every keeper is home.':
      missing.length?'There’s a dark lamp at '+pos(missing[0])+'.':
        home>=0?colors[home]+' has a door at '+pos(board.targets[home])+'.':'Write one word to start the keeper.');
    return {frames,count,success,error,offset,note};
  }
  return {signs,names,meanings,move,compass,colors,length,budget,slots,glyph,code,cell,x,y,pos,map,stages,empty,blank,words,spell,valid,
    parse,build,ahead,closed,run};
})();

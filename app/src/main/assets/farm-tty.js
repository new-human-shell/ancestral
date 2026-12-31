/* The in-game Terminal. Input only matches the small
   vocabulary below. Neither commands nor the session are sent or saved. */
'use strict';
window.FarmTTY=(()=>{
  const manual=[
    'TIME(8)          Ancestral',
    '',
    'NAME',
    '  time — visit another day',
    '',
    'SYNOPSIS',
    '  time travel DESTINATION',
    '  time travel --help',
    '  time travel --check DATE',
    '  time when [NAME or YEAR]',
    '  time where',
    '',
    'ACCESS',
    '  Run su or sudo -s to become',
    '  root in this Terminal.',
    '  Sit at a powered table or use',
    '  a phone with a root of its own.',
    '  Root has /sbin in PATH.',
    '  ls /sbin/ lists the program.',
    '',
    'SEE ALSO',
    '  man time-travel'
  ].join('\n');
  const usage=[
    'time travel YYYY[-MM[-DD]] [HH:MM] [CITY]',
    'time travel YYYY MON [DD] [HH:MM] [CITY]',
    'time travel --check DATE  preview',
    'time travel luna 3|5|8|15|28',
    'time travel back [AGE]   resume',
    'time travel home   present day',
    'time travel void   The White Spot',
    '',
    '1900–2199 · local clock',
    '2009 means Sep 15. 2009 OCT means',
    'Oct 1. The default time is 12:05.',
    '',
    'Try time travel 2016-05-04 12:05',
    'Look up a postmark: time when'
  ].join('\n');
  const travelManual=[
    'TIME-TRAVEL(8)   Ancestral',
    '',
    'SYNOPSIS',
    usage,
    '',
    'ROUTES',
    '  2005–09  Boone',
    '  2010     Edmonton',
    '  2011–20  Santa Barbara',
    '  2021–24  Cherokee Lane',
    '  Album dates stop at family doors.',
    '  End a date with a city or airport',
    '  code to choose your own stop.',
    '  Other dates land at home.',
    '',
    'SANTA BARBARA',
    '  The lab through April 20, 2015.',
    '  Isla Vista through 2017.',
    '  Back to campus from 2018.',
    '  Try Wednesday at noon for a',
    '  lab meeting before the doors shut.',
    '',
    'EXAMPLES',
    '  time travel 1995-04-11 Beijing',
    '  time travel 2001-05-22 New York',
    '  time travel 2012-05-22 HYD',
    '  time travel 2023-10-31 18:00 London',
    '  time travel 2009',
    '  time travel 2009 OCT',
    '  time travel 2009-10-01',
    '  time travel 2015-09-12',
    '  time travel 2016-05-04 12:05',
    '  time travel 2017-08-21',
    '  time travel --check 2018 JUN 4',
    '  time when 2017',
    '  time where',
    '  time travel luna 8',
    '  time travel back 8',
    '  time travel void',
    '  time travel home'
  ].join('\n');
  const months='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
  const common=['clear','date','exit','grep','help','ls','man','su','sudo','whoami','which'];
  const grepManual=[
    'grep -r [TEXT] @world',
    '  Search selected world text by line.',
    '  Leave out TEXT to see every line.',
    '  -i  Ignore case',
    '  -n  Show line numbers',
    '',
    'grep -r Piper @world',
    'grep -rin @world "jack russell"',
    '',
    'grep -ri Piper @world/us/nc/ilm',
    'grep -r "/Susie and Mark"',
    '  Also /3102-Scarborough.',
    '  Quote paths with spaces.',
    '',
    'Shift then 2 types @.'
  ].join('\n');
  // @world is a read-only collection of game text. Never open a file or
  // interpret player input as a regular expression or a host shell command.
  function grep(args,print){
    if(!args.length||options(args[0]))return print(grepManual);
    let flags='';
    while(args[0]?.startsWith('-')){
      const option=args.shift();
      if(option==='--')break;
      if(!/^-[rRin]+$/.test(option))return print('Unknown option. Try man grep.','tty-error');
      flags+=option;
    }
    // Only the first or last operand can be a location. Accept either
    // order and quoted names on the small touch keyboard.
    const words=FarmWorldText.straight(args.join(' '));
    const target=/^(?:@world(?:\/|$)|\/(?:us|3102[- ]Scarborough|Susie (?:and|&) Mark)(?:\/|$))/i;
    const first=words.match(/^(?:"([^"]*)"|'([^']*)'|(\S+))(?= |$)/);
    const last=words.match(/(?:^| )(?:"([^"]*)"|'([^']*)'|(\S+))$/);
    const value=m=>m?.[1]??m?.[2]??m?.[3];
    let path,query;
    if(target.test(value(first))){
      path=value(first);query=words.slice(first[0].length).trim();
    }else if(target.test(value(last))){
      path=value(last);query=words.slice(0,last.index).trim();
    }
    if(!/[rR]/.test(flags)||!path)return print('Try grep -r Piper @world or man grep.','tty-error');
    if(/^["']/.test(query)){
      if(query.length<2||query.at(-1)!==query[0])return print('Close the quote and try again.','tty-error');
      query=query.slice(1,-1);
    }
    const matches=FarmWorldText.search(query,{ignoreCase:flags.includes('i'),path})
      .map(hit=>hit.path+':'+(flags.includes('n')?hit.number+':':'')+hit.line);
    // One output block keeps all the hits together in the 80-entry log.
    if(matches.length)print(matches.join('\n'),'tty-program');
    else print('No matches in @world.','tty-dim');
  }
  const timeCmd=word=>word==='time'||word==='/sbin/time';
  const options=word=>word==='--help'||word==='-h';
  function candidates(words,admin){
    const [cmd,sub,value]=words;
    if(!words.length)return admin?[...common,'time','/sbin/time']:common;
    if(words.length===1){
      if(cmd==='man')return ['grep','time','time-travel'];
      if(cmd==='ls')return ['/sbin/'];
      if(cmd==='sudo')return ['-s'];
      if(cmd==='which')return ['grep','time'];
      if(admin&&timeCmd(cmd))return ['travel','when','where','--help'];
    }
    if(cmd==='grep'&&!words.includes('@world'))return words.length===1?['-r']:['@world'];
    if(admin&&timeCmd(cmd)&&sub==='when'&&words.length===2)
      return [...new Set(FarmVoid.postmarks().flatMap(s=>s.names.toLowerCase().split(' + ')))].sort();
    if(admin&&timeCmd(cmd)&&sub==='travel'){
      if(words.length===2)return ['home','luna','back','void','--help','--check'];
      if(words.length===3&&value==='back')return ['5','8','15','28'].filter(age=>FarmDay.visitRow(Number(age)));
      if(words.length===4&&value==='--check'&&/^\d{4}$/.test(words[3]))return months;
      if(words.length===3&&value==='luna')return ['3','5','8','15','28'];
      if(words.length===3&&/^\d{4}$/.test(value))return months;
    }
    return [];
  }
  // A live console is the only owner of a role. Closing or replacing the
  // modal discards it, including when the firmware lands in another year.
  const sessions=new WeakMap();
  function session(){
    if(modal.open&&modal.dataset.kind==='farm-tty')return sessions.get(modal.querySelector('.tty-panel'));
  }
  const mobile=()=>session()?.mobile===true;
  const paired=()=>FarmLife.get('phoneRooted')===true;
  const root=()=>session()?.admin===true&&(!mobile()||paired());
  function prompt(admin){
    const el=document.createElement('span'),mark=document.createElement('b');
    el.className='tty-prompt';mark.className=admin?'tty-root':'tty-user';
    mark.textContent=admin?'#':'$';
    el.append('~ ',mark,' ');
    return el;
  }
  const rows=[
    [...'1234567890-','Backspace'],
    ['Tab',...'qwertyuiop','/'],
    ['CapsLock',...'asdfghjkl',':','Enter'],
    ['Shift',...'zxcvbnm,.','ShiftRight']
  ];
  const nav=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'];
  const shifted=k=>({'1':'!','2':'@','3':'#','4':'$','5':'%','6':'^','7':'&','8':'*','9':'(','0':')','-':'_',':':'~','/':'?',',':'<','.':'>',"'":'"'}[k]||k.toUpperCase());
  const labels={Escape:'Esc',Control:'Ctrl',CapsLock:'Caps',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Shift:'⇧',ShiftRight:'⇧',Backspace:'⌫',' ':'Space',Enter:'↵'};
  const names={Escape:'Escape',Control:'Control',CapsLock:'Caps Lock',ArrowUp:'Previous command',ArrowDown:'Next command',ArrowLeft:'Cursor left',ArrowRight:'Cursor right',Shift:'Shift',ShiftRight:'Right shift',Enter:'Enter',Backspace:'Backspace',' ':'Space'};
  function keyboard(panel){
    const keys=panel.querySelector('.tty-keys'),arrows=panel.querySelector('.tty-arrows');
    function button(row,key){
      const b=document.createElement('button');
      b.type='button';b.dataset.ttyKey=key;b.textContent=labels[key]||key;
      if(names[key])b.setAttribute('aria-label',names[key]);
      if(['Shift','ShiftRight','Control','CapsLock'].includes(key))b.setAttribute('aria-pressed','false');
      row.appendChild(b);return b;
    }
    const tools=panel.querySelector('.tty-tools');
    tools.prepend(button(tools,'Escape'));
    for(const k of ['Home','End','Delete'])button(tools,k);
    tools.append(tools.querySelector('[data-tty-back]'));
    for(const k of nav)button(arrows,k);
    for(const keysOfRow of rows){
      const row=document.createElement('div');row.className='tty-row';
      for(const k of keysOfRow)button(row,k);
      keys.appendChild(row);
    }
    const foot=document.createElement('div');foot.className='tty-foot';
    for(const k of ['Control',' ',"'",'='])button(foot,k);
    foot.append(arrows);keys.append(foot);
  }
  function open(back,mobile=false,firstCommand=''){
    if(mobile&&!paired()){
      FarmPage.scene('Terminal','Connect the phone to a plugged-in laptop using the cable first.',[
        ['Back to phone',()=>FarmNavigation.returnToPhone()||back(),'phone'],['Close',()=>closeModal(),'leave']
      ]);
      return;
    }
    showModal('Terminal','farm-tty',
      '<div class="tty-panel">'+
        '<div class="tty-screen">'+
          '<div class="tty-log" role="log" aria-live="polite" aria-label="Console output" tabindex="0"></div>'+
          '<label class="tty-line"><input id="tty-input" aria-label="Command" placeholder=" " inputmode="none" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" maxlength="512"></label>'+
        '</div>'+
        '<div class="tty-board">'+
          '<div class="tty-tools"><button type="button" data-tty-back>‹ '+(mobile?'Phone':'Back')+'</button><span class="tty-role"></span><div class="tty-arrows"></div></div>'+
          '<div class="tty-keys" role="group" aria-label="Terminal keyboard"></div>'+
        '</div>'+
      '</div>',submit);
    const panel=modal.querySelector('.tty-panel'),log=panel.querySelector('.tty-log');
    const input=panel.querySelector('#tty-input'),role=panel.querySelector('.tty-role');
    const run={admin:false,mobile},history=[];
    let index=0,draft='',shift=false,caps=false,ctrl=false;
    sessions.set(panel,run);
    keyboard(panel);
    function focus(){
      if(panel.isConnected)input.focus({preventScroll:true});
    }
    function replace(s){
      input.value=s;
      input.setSelectionRange(s.length,s.length);
      input.scrollLeft=input.scrollWidth;
    }
    function print(s,style=''){
      const line=document.createElement('div');
      line.className=style;
      if(style==='tty-echo')line.append(prompt(run.admin));
      line.append(document.createTextNode(s||' '));log.appendChild(line);
      if(log.childElementCount>80)log.firstChild.remove();
      const tall=line.offsetHeight>log.clientHeight;
      log.scrollTop=tall?line.offsetTop:log.scrollHeight;
    }
    function roleChange(admin){
      run.admin=admin;
      const next=prompt(admin),last=panel.querySelector('.tty-line .tty-prompt');
      if(last)last.replaceWith(next);else input.before(next);
      role.textContent=admin?'root':'user';role.className='tty-role '+(admin?'tty-root':'tty-user');
    }
    function leave(){
      sessions.delete(panel);
      if(!FarmNavigation.pop())back();
    }
    function here(){
      const t=FarmDay.time();
      return FarmVoid.era(FarmGame.inspect().area,t)+' · '+t.label+'\n'+FarmGame.inspect().place;
    }
    function when(filter){
      const all=FarmVoid.postmarks();
      if(!all.length)return print('No postmarks in this notebook.','tty-dim');
      if(!filter||options(filter)){
        return print('time when NAME or YEAR\n'+[...new Set(all.flatMap(s=>s.names.split(' + ')))].sort().join('  ')+
          '\nTry time when 2017.','tty-program');
      }
      const matches=FarmVoid.postmarks(filter);
      if(!matches.length)return print('No matching dates. Try time when.','tty-dim');
      print(matches.map(s=>s.date+'  '+s.names+'\n  '+s.title).join('\n')+'\n\nOn that day, open Calendar.','tty-program');
    }
    function execute(s){
      const words=s.split(/\s+/),[cmd,arg,sub]=words,n=words.length;
      if(cmd==='exit'&&n===1){
        if(run.admin)roleChange(false);else leave();
      }else if(cmd==='clear'&&n===1)log.replaceChildren();
      else if(cmd==='whoami'&&n===1)print(run.admin?'root':'user');
      else if(s==='date')print(here());
      else if(s==='echo $PATH')print(run.admin?'/bin:/sbin':'/bin');
      else if(s==='which time')print(run.admin?'/sbin/time':'time not found');
      else if(s==='which grep')print('/bin/grep');
      else if(cmd==='grep'||cmd==='/bin/grep')grep(words.slice(1),print);
      else if(cmd==='help'){
        print('su or sudo -s   become root\nls /sbin/       list programs\nman time        read the manual\ndate            where and when\ngrep -r Piper @world   search @world\nman grep        search help\nTab completes a word.\n↑ and ↓ recall commands.\nexit leaves the current shell.');
      }else if(cmd==='su'||cmd==='sudo'){
        if(s!=='su'&&s!=='sudo -s')return print('Use su or sudo -s.','tty-error');
        if(mobile&&!paired())return print('Connect to a laptop first.','tty-error');
        roleChange(true);
        print('Root shell · ls /sbin/ or man time\nTry time travel --help or time when.','tty-dim');
      }else if(cmd==='ls'){
        if(n===1||s==='ls ~')return;
        if(s==='ls /')return print('bin/  sbin/');
        if(s==='ls /bin'||s==='ls /bin/')return print(common.join('  '));
        if(s==='ls /sbin'||s==='ls /sbin/')return print('time','tty-program');
        print('ls: no such directory','tty-error');
      }else if(cmd==='man'){
        if(s==='man grep')print(grepManual);
        else if(s==='man time')print(manual);
        else if(s==='man time-travel'||s==='man time travel')print(travelManual);
        else print('Try man time or man time-travel.');
      }else if(timeCmd(cmd)){
        if(!root())return print(cmd==='time'?'time: command not found\nTry su or sudo -s.':'/sbin/time: permission denied','tty-error');
        if(n===1||options(arg))return print('time travel DESTINATION\ntime when [NAME or YEAR]\ntime where\nTry time travel --help or man time.');
        if(arg==='when'&&n<=3)return when(sub);
        if(arg==='where'&&n===2)return print(here(),'tty-program');
        if(arg!=='travel')return print('Unknown subcommand. Try time --help.','tty-error');
        if(n===2||options(sub))return print(usage);
        if(sub==='--check'){
          const trip=FarmVoid.plan(words.slice(3).join(' '));
          return trip?print(trip.summary,'tty-program'):print('Try time travel --check 2009 OCT 1.','tty-error');
        }
        const result=FarmVoid.travel(words.slice(2).join(' '));
        if(result===true)sessions.delete(panel);
        else print(typeof result==='string'?result:'Try time travel --help.','tty-error');
      }else print(cmd+': command not found. Try help.','tty-error');
    }
    function submit(){
      if(!sessions.has(panel)||!panel.isConnected)return;
      if(run.admin&&mobile&&!paired())roleChange(false);
      const s=input.value.trim().replace(/\s+/g,' ');
      print(input.value,'tty-echo');replace('');
      if(!s)return;
      if(s!==history.at(-1))history.push(s);
      if(history.length>48)history.shift();
      index=history.length;draft='';
      execute(s);
    }
    function complete(){
      const before=input.value.slice(0,input.selectionStart),words=before.trimStart().split(/\s+/);
      const stub=words.pop(),matches=candidates(words,run.admin).filter(s=>s.toLowerCase().startsWith(stub.toLowerCase()));
      if(matches.length!==1){
        if(matches.length)print(matches.join('  '),'tty-dim');
        return;
      }
      const end=input.selectionEnd+input.value.slice(input.selectionEnd).search(/\s|$/);
      const space=end===input.value.length?' ':'';
      const next=input.value.slice(0,before.length-stub.length)+matches[0]+space;
      if(next.length+input.value.length-end>input.maxLength)return;
      input.setRangeText(matches[0]+space,before.length-stub.length,end,'end');
    }
    const letter=k=>/^[a-z]$/.test(k)?(caps!==shift?k.toUpperCase():k):shift?shifted(k):k;
    function modifiers(){
      for(const b of panel.querySelectorAll('[data-tty-key]')){
        const k=b.dataset.ttyKey;
        if(b.hasAttribute('aria-pressed'))b.setAttribute('aria-pressed',String(k==='Control'?ctrl:k==='CapsLock'?caps:shift));
        if(k.length===1&&k!==' ')b.textContent=letter(k);
      }
    }
    function control(k){
      const pos=input.selectionEnd;
      switch(k){
        case 'a':input.setSelectionRange(0,0);input.scrollLeft=0;break;
        case 'e':input.setSelectionRange(input.value.length,input.value.length);input.scrollLeft=input.scrollWidth;break;
        case 'c':print(input.value+'^C','tty-echo');replace('');index=history.length;draft='';break;
        case 'l':log.replaceChildren();break;
        case 'u':input.setRangeText('',0,pos,'end');break;
        case 'k':input.setRangeText('',pos,input.value.length,'end');break;
        default:return false;
      }
      return true;
    }
    function press(key){
      if(key==='Shift'||key==='ShiftRight'){shift=!shift;return modifiers();}
      if(key==='CapsLock'){caps=!caps;return modifiers();}
      if(key==='Control'){ctrl=!ctrl;return modifiers();}
      if(key==='Escape'){ctrl=shift=false;modifiers();return replace('');}
      if(ctrl){ctrl=false;modifiers();return control(key);}
      if(key==='Home'||key==='End')return control(key==='Home'?'a':'e');
      if(key==='Enter'){submit();return;}
      if(key==='Tab'){complete();return;}
      if(key==='ArrowUp'||key==='ArrowDown'){
        if(index===history.length)draft=input.value;
        index=Math.max(0,Math.min(history.length,index+(key==='ArrowUp'?-1:1)));
        replace(history[index]??draft);
        return;
      }
      const a=input.selectionStart,b=input.selectionEnd;
      if(key==='Delete')input.setRangeText('',a,a===b?Math.min(input.value.length,b+1):b,'end');
      else if(key==='Backspace')input.setRangeText('',a===b?Math.max(0,a-1):a,b,'end');
      else if(key==='ArrowLeft'||key==='ArrowRight'){
        const pos=key==='ArrowLeft'?Math.max(0,a-1):Math.min(input.value.length,b+1);
        input.setSelectionRange(pos,pos);
      }else if(key.length===1&&input.value.length-b+a<input.maxLength){
        input.setRangeText(letter(key),a,b,'end');
        if(shift)press('Shift');
      }
      if(input.selectionEnd===input.value.length)input.scrollLeft=input.scrollWidth;
    }
    panel.addEventListener('keydown',e=>{
      if(e.isComposing||e.target!==input)return;
      if(e.ctrlKey&&!e.metaKey&&!e.altKey&&control(e.key.toLowerCase())){
        e.preventDefault();e.stopPropagation();
      }else if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&['Tab','Enter','ArrowUp','ArrowDown'].includes(e.key)){
        e.preventDefault();e.stopPropagation();press(e.key);
      }
    });
    panel.querySelector('[data-tty-back]').onclick=leave;
    panel.addEventListener('click',e=>{
      if(e.target.classList.contains('tty-screen'))focus();
      const button=e.target.closest('[data-tty-key]');
      if(!button)return;
      focus();press(button.dataset.ttyKey);
    });
    roleChange(false);
    const source=mobile?'Phone':FarmVoid.plugged()?'Plugged in':'Battery · plug in to travel';
    print(source+'\n'+here()+'\nType su or sudo -s for root.\nTab completes a word. Try help.','tty-dim');
    modal.scrollTop=0;
    focus();
    if(firstCommand){
      if(firstCommand.length>input.maxLength)return print('Command too long.','tty-error');
      replace(firstCommand);submit();
    }
  }
  return {open,root,mobile};
})();

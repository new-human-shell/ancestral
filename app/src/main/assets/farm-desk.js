/* A small offline computer. Commands below operate only on a finite set of
   virtual documents and game views. Real accounts open in a separate dialog. */
'use strict';
window.FarmDesk=(()=>{
  const apps=[
    ['mail','Gmail'],['drafts','Drafts'],['company','LD'],
    ['projects','Projects'],['forge','Forge'],['browser','Web'],
    ['files','Files'],['editor','Editor'],['terminal','Terminal'],
    ['gates','Logic'],['recursive','Ancestral'],['contracts','Offers']
  ];
  const oldHome=()=>FarmLife.get('age',3)===28;
  function data(){
    const s=FarmLife.get('desk',{});
    s.files??={};s.folders??=[];s.revisions??={};
    return s;
  }
  function summary(){
    const s=data();
    return {...FarmDeskWork.summary(s),letters:FarmDeskMail.unread(s)};
  }
  function scene(canvas,kind){
    const d=canvas.getContext('2d'),{rect:r,ellipse:e,poly:f}=FarmArt.brush(d);
    const day=kind==='sunrise',coast=kind==='coast',width=canvas.width,height=canvas.height;
    const dark='#22233d',sky=day?['#747bb2','#cf92a1','#f6b794','#ffe3a7']:['#16234c','#324f83','#79669b','#d7848f'];
    const h=Math.floor(height*.55);
    r(0,0,width,height,dark);
    for(let j=0;j<=h;j++)r(0,j,width,1,sky[Math.floor(j*4/(h+1))]);
    for(let i=1;i<36;i++){
      const x=FarmArt.noise(i,12)%width,y=FarmArt.noise(i,72)%(h-3);
      if(day)r(x,y,4+i%9,1,'#ffefbd55');else r(x,y,1,1,i%3?'#ffedb6':'#bd79bd');
    }
    e(104,h-12,9,9,'#ffdf94');e(104,h-12,7,7,'#fff6c6');
    for(let i=0;i<2;i++)for(let x=0;x<width;x++){
      const b=h+Math.round(Math.sin(x*.06+i*3)*6+Math.sin(x*.13)*3)+i*7;
      r(x,b,1,height-b,i?'#324565':'#6f5786');
    }
    if(coast){
      r(0,h,width,height-h,'#538496');
      for(let j=0;j<60;j++)r(FarmArt.noise(j,2)%width,h+1+FarmArt.noise(j,9)%(height-h-2),3+j%10,1,j%2?'#e8af96':'#b2d7bd');
      f([[0,h+3],[32,h+11],[62,height],[0,height]],'#393251');
      r(9,h-4,2,14,dark);r(12,h-4,2,15,dark);r(7,h-5,9,6,'#544569');e(11,h-9,3,4,dark);
      r(17,h,2,13,dark);r(20,h,2,14,dark);r(15,h-2,9,9,'#a95856');e(19,h-6,3,4,dark);
      return;
    }
    for(let x=0;x<width;x+=10){
      const y=h+12+FarmArt.noise(x,1)%9;
      r(x,y,10,height-y,'#332b4b');r(x+2,y+2,3,3,'#fbc875');
      f([[x,y],[x+5,y-6],[x+10,y]],'#51395b');
    }
    if(day){
      for(let x=0;x<width;x+=36){r(x,0,3,height,dark);r(x+3,0,1,height,'#af704e');}
      r(0,21,width,3,dark);r(0,57,width,height-57,'#733e43');r(0,58,width,3,'#ed9457');r(0,62,width,8,'#a15c43');
      f([[51,51],[101,51],[106,65],[46,65]],dark);r(49,65,56,2,'#b2c9be');r(69,57,12,2,'#f3d4a8');
      for(const x of [25,121]){
        e(x,65,12,3,'#6a3943');e(x+8,57,4,5,'#fff2c3');e(x+8,57,2,3,'#754145');
        r(x-7,51,15,13,'#e2ae71');r(x-6,51,11,12,'#fff1c5');e(x,51,7,2,'#fff5d2');e(x,51,5,1,'#562c36');
        for(let i=0;i<8;i++)r(x+Math.round(Math.sin(i*.8)*2),40+i,2,1,'#fcf5c1ad');
      }
    }
  }
  function drawIcon(canvas,key){
    const {rect:r,poly:f,ellipse:e}=FarmArt.brush(canvas.getContext('2d'));
    const ink='#1b1e37',white='#fff0c7',gold='#ffcb62',green='#70d796',red='#ed635d',blue='#77cee0';
    function box(x,y,w,h,c){r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,c);}
    switch(key){
      case 'mail':box(1,4,18,13,white);for(let i=0;i<8;i++){r(i+2,5+(i>>1),2,2,red);r(16-i,5+(i>>1),2,2,red);}r(2,6,2,10,red);r(16,6,2,10,red);break;
      case 'drafts':case 'editor':
        box(2,4,13,14,key==='drafts'?gold:blue);box(4,2,13,14,white);
        for(let j=5;j<12;j+=3)r(6,j,8,1,ink);
        for(let j=0;j<8;j++){r(10+j,15-j,3,3,ink);r(11+j,15-j,2,2,red);}break;
      case 'company':box(2,2,16,16,red);r(6,6,8,8,ink);break;
      case 'projects':case 'files':box(1,3,8,5,gold);box(1,6,18,11,key==='files'?gold:green);r(2,5,6,3,gold);r(2,9,16,2,white);if(key==='projects')r(8,7,4,8,white);break;
      case 'terminal':box(1,3,18,14,'#263341');for(let i=0;i<4;i++){r(4+i,6+i,2,1,green);r(4+i,12-i,2,1,green);}r(10,12,5,1,white);break;
      case 'browser':e(10,10,9,9,ink);e(10,10,8,8,blue);e(7,6,4,3,green);r(8,8,4,5,green);r(11,11,4,5,green);r(2,10,16,1,white);r(10,2,1,16,white);break;
      case 'gates':case 'forge':
        r(5,4,2,12,white);r(6,9,8,2,white);r(13,4,2,7,white);
        for(const [x,y,c] of [[6,4,red],[6,16,gold],[14,4,green]]){e(x,y,3,3,ink);e(x,y,2,2,c);}
        if(key==='gates'){box(2,7,16,7,blue);r(6,9,8,3,ink);}break;
      case 'walkies':
        box(1,2,18,17,'#af4669');r(5,9,10,7,white);r(5,4,2,6,white);r(13,4,2,6,white);
        r(7,11,1,2,ink);r(12,11,1,2,ink);r(9,13,2,1,red);break;
      case 'recursive':
        box(3,7,14,11,gold);f([[0,9],[10,0],[20,9]],ink);f([[2,8],[10,2],[18,8]],red);box(8,11,5,7,'#8d4d41');r(5,10,2,3,blue);break;
      default:box(7,3,6,6,gold);box(1,6,18,11,'#c57c4f');r(2,10,16,1,ink);box(8,9,4,4,gold);
    }
  }
  function open(id='desktop',resume,startArg,owner=FarmLife.role){
    const s=data(),session={},stack=[];
    FarmDeskWork.summary(s);
    let route={id,arg:startArg},actions=[];
    const save=()=>FarmLife.set('desk',s);
    const event=(key,line)=>FarmLife.event(key,line);
    const go=(id,arg)=>{stack.push(route);if(stack.length>40)stack.shift();swap(id,arg);};
    function swap(id,arg){route={id,arg};render();}
    function home(){stack.length=0;swap('desktop');}
    function back(){
      if(stack.length){route=stack.pop();render();}
      else if(!FarmNavigation.pop()){if(resume)resume();else if(route.id==='desktop')closeModal();else home();}
    }
    function link(html,fn,style=''){
      const n=actions.push(fn)-1;
      return '<button type="button" class="dx-'+style+'" data-dx="'+n+'">'+html+'</button>';
    }
    const btn=(label,fn,style)=>link(esc(label),fn,style);
    const travel=(id,label)=>btn(label,()=>FarmLife.open(id));
    const D={s,session,owner,go,swap,home,back,btn,link,travel,save,event,render,scene};
    function desktop(){
      const icons=owner==='ramya'?[['walkies','Walkies'],apps.find(([id])=>id==='recursive'),
        ...apps.filter(([id])=>id!=='recursive')]:apps;
      const unread=FarmDeskMail.unread(s);
      const home=oldHome()?btn('Old home · /home',()=>go('old-home'),'album'):'';
      return {title:'ix',body:home+'<div class="dx-sky"><canvas width="164" height="135" aria-hidden="true"></canvas><div class="dx-grid">'+
        icons.map(([name,label])=>link('<canvas width="20" height="20" aria-hidden="true"></canvas><span>'+label+(name==='mail'&&unread?' · '+unread:'')+'</span>',()=>go(name==='recursive'?'little':name),'icon')).join('')+
        '</div></div><div class="dx-status">'+btn('ix · '+FarmCorrespondence.host(s)+' ▴',()=>go('switchboard'),'identity')+
        btn(FarmCorrespondence.badge(s),()=>go('old-mail'),'identity')+'<span>'+esc(FarmDay.time().label)+'</span></div>',
        ready:root=>{scene(root.querySelector('canvas'),'landscape');root.querySelectorAll('.dx-icon canvas').forEach((c,i)=>drawIcon(c,icons[i][0]));}};
    }
    let mounted=false;
    function render(){
      actions=[];
      const {id,arg}=route;
      if(id==='walkies'&&owner==='ramya'){
        // The desk has already remembered the desktop in its own stack.
        return FarmRamyaApp.open(back,stack.length>0);
      }
      const screen=id==='desktop'?desktop():oldPage(D,id,arg)||FarmCorrespondence.page(D,id,arg)||FarmDeskMail.page(D,id,arg)||FarmDeskWork.page(D,id,arg)||machine(D,id,arg)||desktop();
      if(id==='forge')screen.body=FarmCorrespondence.tracker(D)+screen.body;
      if(id==='project'&&arg==='ancestral')screen.body=FarmCorrespondence.tracker(D)+screen.body;
      const bar=btn('‹',back,'back')+'<b>'+esc(screen.title)+'</b>'+(id!=='desktop'?btn('Desktop',home):'');
      if(mounted)FarmNavigation.replace();
      mounted=true;
      showModal(id==='little'?'Ancestral':'Laptop','farm-desk','<div class="dx"><div class="dx-title">'+bar+'</div>'+
        '<div class="dx-view '+(id==='desktop'?'dx-home':'')+'">'+screen.body+'</div><div class="dx-foot">'+(id==='desktop'?btn('Connections · ChatGPT & GitHub',()=>FarmConnections.open(),'accounts'):'')+'</div></div>',()=>screen.submit?.());
      const root=modal.querySelector('.dx');
      FarmNavigation.onBack(()=>{back();return true;},root);
      for(const b of root.querySelectorAll('[data-dx]'))b.onclick=actions[Number(b.dataset.dx)];
      root.querySelector('.dx-back').setAttribute('aria-label','Back');
      modal.scrollTop=0;
      screen.ready?.(root);
    }
    render();
  }

  // A deliberately small virtual disk. Every path starts at the same root.
  const builtins={
    '/readme':'Welcome to ix.\n\nThe entire machine fits inside this window. Open a file, make a change, or ask the terminal why.\n\nTry reading /drafts/actually-final.',
    '/drafts/final':'A computer is a machine that manipulates symbols according to instructions.',
    '/drafts/final2':'A machine follows instructions.',
    '/drafts/actually-final':'Do this.',
    '/desk/note':'Coffee. Power cable. Something to do while the computer boots.\n\nIt booted.',
    '/desk/monday':'8:59  Put the coffee down.\n9:00  Meeting.\n\nWhat would it take to get rid of the second line?',
    '/bin/why':'One word. An unreasonable amount of work to answer it.',
    '/bin/ancestral':'Ancestral\n  load the family\n  find a table\n  open the laptop\n  repeat'
  };
  const why=[
    'Because the program asked for it.',
    'Because I told it to.',
    'Because somebody needed to do this twice.',
    'Because I didn’t want to spend the morning doing it a third time.',
    'Because that morning belongs to somebody.',
    'Who?'
  ];
  const prefixes=['/','/bin','/desk','/drafts','/root','/media'];
  function path(cwd,v){
    const a=[];
    for(const bit of ((v.startsWith('/')?'':cwd+'/')+v).split('/')){
      if(!bit||bit==='.')continue;
      if(bit==='..')a.pop();else a.push(bit);
    }
    return '/'+a.join('/');
  }
  const parent=p=>p.slice(0,p.lastIndexOf('/'))||'/';
  const base=p=>p.slice(p.lastIndexOf('/')+1);
  function virtualDisk(s){
    const defaults={...builtins},media={};
    const mounted=FarmCorrespondence.volume(s);
    for(const [key,file] of Object.entries(mounted)){
      const name='/@/'+key;
      defaults[name]=file.text;media[name]=file.path;
    }
    if(oldHome())for(const page of oldFiles(s)){
      const path='/home/'+page.file;
      media[path]='old-page';
      defaults[path]=[page.title,...page.lines].join('\n\n');
    }
    if(s.savedPhoto)media['/media/coast.pix']='photo';
    if(s.savedSong)media['/media/parking-lot.tune']='song';
    for(const [p,kind] of Object.entries(media))defaults[p]??=kind==='photo'?'Picture · Coast, frame 2':'Music · Parking lot';
    for(const p of FarmDeskWork.projects)defaults['/root/'+p.id]=p.name+'\n\n'+p.need+'\n\n'+p.test;
    const docs={...defaults,...s.files},dirs=[...prefixes,'/@',...s.folders];
    if(oldHome())dirs.push('/home');
    function check(p){
      if(p==='/@'||parent(p)==='/@')return 'The local disk is read only. Save a copy in /desk.';
      if(p==='/home'||parent(p)==='/home')return 'This folder is read only.';
      if(parent(p)==='/media')return 'Keep copies here from an open letter.';
      if(!dirs.includes(parent(p)))return 'Open an existing folder first.';
      if(!/^[A-Za-z0-9_.-]{1,36}$/.test(base(p))||p.length>180)return 'Use a short name with letters, numbers, dots or dashes.';
      if(dirs.includes(p))return 'That’s a folder.';
      if(!Object.hasOwn(docs,p)&&Object.keys(s.files).length>=48)return 'The disk is full. Reuse an existing file.';
      return '';
    }
    function write(p,v){
      const error=check(p);
      if(error)return error;
      if(v.length>2400)return 'That file holds at most 2,400 characters.';
      if(docs[p]!==undefined&&docs[p]!==v)s.revisions[p]=[docs[p],...(s.revisions[p]||[])].slice(0,3);
      s.files[p]=docs[p]=v;
      return '';
    }
    function list(dir){
      return [...dirs.filter(d=>d!==dir),...Object.keys(docs)].filter(p=>parent(p)===dir).sort();
    }
    return {docs,dirs,write,list,check,media};
  }
  function machine(D,id,arg){
    const {s,session,go,swap,back,home,btn,link,travel,render,save,event}=D;
    if(id==='browser'){
      const sites=[['ld0.org','The Dynamic Linker','company'],['root','Root Enterprise','projects'],['books','Books & authors','royalties'],
        ['forge','The code forge','forge'],['mail','Gmail','mail'],['ihop','The corner booth','recursive']];
      function visit(){
        const field=modal.querySelector('#dx-url'),target=field.value.trim().replace(/^https?:\/\//,'').replace(/\/$/,'').toLowerCase();
        const site=sites.find(([address])=>address===target);
        if(site)go(site[2]);else modal.querySelector('#dx-info').textContent='Page not on this computer. Try a bookmark.';
      }
      return {title:'Web',body:'<div class="dx-bar"><input id="dx-url" aria-label="Local address" value="ld0.org">'+btn('Go',visit)+'</div>'+
        '<p id="dx-info" role="status"></p><h3>Bookmarks</h3>'+sites.map(([u,n,key])=>link('<b>'+n+'</b><small>'+u+'</small>',()=>go(key),'row')).join('')+
        '<div class="dx-bar">'+travel('library','Library')+travel('school','School')+'</div>',submit:visit};
    }
    if(id==='little')return little(D);
    if(id==='recursive')return recursive(D,Number.isInteger(arg)?arg:1);
    if(['gates','tape','star'].includes(id))return logic(D,id);
    if(!['editor','files','terminal'].includes(id))return null;
    const disk=virtualDisk(s);
    if(id==='files'){
      const dir=arg||'/';
      if(dir==='/home'&&oldHome())return oldPage(D,'old-home');
      return {title:dir,body:'<div class="dx-bar">'+(dir!=='/'?btn('Up',()=>swap('files',parent(dir))):'')+
        (dir==='/@'?btn('Swap laptop',()=>go('switchboard')):btn('New file',()=>go('editor',path(dir,'untitled'))))+btn('Terminal',()=>{session.cwd=dir;go('terminal');})+'</div>'+
        (dir==='/@'?'<small>Local to '+FarmCorrespondence.host(s)+' · shared work stays in /desk.</small>':'')+
        (dir==='/media'&&!disk.list(dir).length?'<p>You can keep pictures and music here from old letters.</p>'+btn('Gmail',()=>go('mail')):'')+
        disk.list(dir).map(p=>link('<b>'+esc(base(p))+(disk.dirs.includes(p)?'/':'')+'</b><small>'+esc(p==='/@'?FarmCorrespondence.host(s)+' · local disk':disk.dirs.includes(p)?'Folder':disk.media[p]?disk.docs[p].split('\n')[0]:disk.docs[p].length+' characters')+'</small>',
          ()=>go(disk.media[p]||(disk.dirs.includes(p)?'files':'editor'),p),'row')).join('')};
    }
    if(id==='editor'){
      const p=arg||'/desk/note',previous=s.revisions[p]||[];
      function commit(){
        const dest=path(parent(p),modal.querySelector('#dx-name').value.trim());
        const error=disk.write(dest,modal.querySelector('#dx-text').value);
        if(error){modal.querySelector('#dx-info').textContent=error;return;}
        save();event('desk-file','Saved a file on a computer inside a computer.');swap('editor',dest);
        modal.querySelector('#dx-info').textContent='Saved '+dest;
      }
      return {title:'Editor',body:'<label>File<input id="dx-name" maxlength="180" value="'+escAttr(p)+'" spellcheck="false"></label>'+
        '<textarea aria-label="File contents" id="dx-text" maxlength="2400" rows="9" spellcheck="false">'+esc(disk.docs[p]||'')+'</textarea>'+
        '<small id="dx-info" role="status">Change the path to save a copy.</small>'+
        '<div class="dx-bar">'+btn('Save',commit,'action')+btn('Files',()=>go('files',parent(p)))+
          (parent(p)==='/root'&&FarmDeskWork.projects.some(item=>item.id===base(p))?btn('Build',()=>go('project',base(p))):'')+'</div>'+
        (previous.length?'<details><summary>Earlier versions</summary>'+previous.map((v,i)=>btn('Copy version −'+(i+1)+' into editor',()=>{
          modal.querySelector('#dx-text').value=v;
          modal.querySelector('#dx-info').textContent='Save to restore this version.';
        },'wide')).join('')+'</details>':''),
        submit:commit};
    }
    const history=session.commands??=['ix on '+FarmCorrespondence.host(s)+' · Type help.'];
    const cwd=session.cwd||'/';
    const help='ls [folder]    cd folder    pwd\ncat file    edit file    mkdir name\necho words > file    why    simplify\nopen mail    open company    gates\nmake ancestral    whoami    clear\nsu    sudo -s    man time-travel\ngrep -r Piper @world    man grep\nhostname    use turing|kleene|gates\nls /@    open drawer    open forge';
    function run(given){
      const value=(given??modal.querySelector('#dx-command').value).trim();
      if(!value)return;
      const [op,...words]=value.split(/\s+/),arg=words.join(' '),target=path(cwd,arg);
      const out=v=>history.push(String(v));
      history.push(cwd+' $ '+value);
      const enter=(to,a)=>{save();go(to,a);};
      // Keep the original ix filesystem and its commands. The same local
      // shell handles root, the clock manual and /sbin on every computer.
      if(['su','sudo','time','/sbin/time','grep','/bin/grep'].includes(op)||op==='ls'&&/^\/sbin\/?$/.test(arg)||op==='man'&&(arg.startsWith('time')||arg==='grep')){
        save();return FarmTTY.open(()=>render(),false,value);
      }
      switch(op){
        case 'hostname':out(FarmCorrespondence.host(s));break;
        case 'use':
          if(!FarmCorrespondence.switchTo(D,arg))out('Available: turing, kleene, gates.');
          else out('ix on '+arg+' · /@ is the local disk.');
          break;
        case 'help':case 'man':out(help);break;
        case 'pwd':out(cwd);break;
        case 'whoami':out(FarmLife.profile?.name||'You');break;
        case 'ls':out(disk.dirs.includes(target)?disk.list(target).map(p=>base(p)+(disk.dirs.includes(p)?'/':'')).join('  ')||'(empty)':disk.docs[target]!==undefined?base(target):'No such folder.');break;
        case 'cd':if(disk.dirs.includes(target))session.cwd=arg?target:'/';else out('No such folder.');break;
        case 'cat':out(disk.docs[target]??'No such file.');break;
        case 'edit':return enter(disk.media[target]||'editor',arg?target:path(cwd,'untitled'));
        case 'mkdir':
          if(disk.check(target)||disk.docs[target]!==undefined||s.folders.length>=20)out('Cannot make that folder.');
          else s.folders.push(target);
          break;
        case 'echo':{
          const split=arg.indexOf('>');
          if(split<0)out(arg);else out(disk.write(path(cwd,arg.slice(split+1).trim()),arg.slice(0,split).trim())||'Saved.');
          break;
        }
        case 'why':
          s.why=(s.why||0)+1;out(why[(s.why-1)%why.length]);
          if(s.why===why.length)event('desk-why','The computer asked a question back.');
          break;
        case 'simplify':{
          const n=s.simplify||0;
          out(['First, remove the wizard.','Now remove the settings for the wizard.','Remove the installer for the settings.','Delete this command.'][n]||'simplify? No such command.');
          s.simplify=n+1;if(n===3)event('desk-simplify','The simplifier removed itself.');break;
        }
        case 'open':case 'make':
          if(arg==='drawer')return enter('old-mail');
          if(arg==='ancestral')return enter('recursive',1);
          if(apps.some(([key])=>key===arg))return enter(arg);
          if(FarmDeskWork.projects.some(p=>p.id===arg))return enter('project',arg);
          if(disk.docs[target]!==undefined)return enter(disk.media[target]||'editor',target);
          out('No such program.');break;
        case 'gates':return enter('gates');
        case 'clear':history.length=0;break;
        case 'exit':home();return;
        default:out('Unknown command. Try help.');
      }
      history.splice(0,Math.max(0,history.length-60));save();render();
      if(!given)modal.querySelector('#dx-command').focus();
    }
    return {title:FarmCorrespondence.host(s),body:'<pre id="dx-output" aria-live="polite">'+esc(history.join('\n'))+'</pre>'+
      '<div class="dx-bar"><input id="dx-command" aria-label="Command" maxlength="300" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="'+escAttr(cwd)+' $">'+btn('Run',()=>run(),'action')+'</div>'+
      '<div class="dx-bar">'+['help','ls','why','simplify'].map(c=>btn(c,()=>run(c))).join('')+btn('Laptops',()=>go('switchboard'))+btn('Sudocode',()=>FarmWeBooks.open('sudocode'))+'</div>',submit:run,
      ready:root=>{const box=root.querySelector('pre');box.scrollTop=box.scrollHeight;}};
  }
  function logic(D,id){
    const {s,session,btn,swap,render,save,event}=D;
    const bar='<div class="dx-bar">'+[['gates','NAND'],['tape','Turing'],['star','Kleene']].map(([k,label])=>
      btn(label,()=>swap(k),k===id?'action':'')).join('')+'</div>';
    if(id==='gates'){
      // A four-bit truth table fits in a nibble. The columns are the four
      // possible input pairs 00, 01, 10 and 11, in that order.
      const gates=s.gates??=[],wires=[3,5],name=i=>['A','B'][i]||'g'+(i-1);
      const row=n=>n.toString(2).padStart(4,'0').split('').map(n=>'<i class="dx-bit b'+n+'">'+n+'</i>').join('');
      const challenge=[['NOT A',12],['AND',1],['OR',7],['XOR',6]];
      const level=s.logic||0,[goal,target]=challenge[level%challenge.length];
      for(const [a,b] of gates)wires.push(15&~(wires[a]&wires[b]));
      const won=wires.at(-1)===target;
      function select(id){
        return '<select id="dx-wire-'+id+'" aria-label="Wire '+id+'">'+wires.map((_,i)=>'<option value="'+i+'"'+(i===wires.length-1?' selected':'')+'>'+name(i)+'</option>').join('')+'</select>';
      }
      const table='<div class="dx-circuit"><div><b>A B</b><small>00</small><small>01</small><small>10</small><small>11</small></div>'+
        wires.map((n,i)=>'<div><b>'+name(i)+(i<2?'':' ('+gates[i-2].map(name).join(',')+')')+'</b>'+row(n)+'</div>').join('')+
        '<div class="dx-goal"><b>'+goal+'</b>'+row(target)+'</div></div>';
      const add=()=>{
        if(gates.length>=12)return;
        gates.push([0,1].map(i=>Number(modal.querySelector('#dx-wire-'+i).value)));
        save();render();
      };
      return {title:'Logic bench',body:bar+'<p>Build '+goal+' using NAND gates. NAND gives 0 only when both inputs are 1.</p>'+table+
        (won?'<p>Every column matches.</p>'+btn(level===3?'Build again':'Next circuit',()=>{
          event('desk-gate-'+level,'Built '+goal+' from NAND gates.');s.logic=(level+1)%4;s.gates=[];save();render();
        },'action'):'<div class="dx-bar">'+select(0)+select(1)+(gates.length<12?btn('NAND',add,'action'):'')+'</div>')+
        (gates.length?btn('Undo',()=>{gates.pop();save();render();})+btn('Clear',()=>{s.gates=[];save();render();}):'')+
        '<details><summary>A hint</summary><p>'+['Use A twice.','Negate A NAND B by running that result into both inputs.','Negate A and B separately. Then use those two results.','Let C = A NAND B. Feed A,C and B,C through separate gates. Combine their outputs.'][level]+'</p></details>'};
    }
    if(id==='star'){
      const word=session.word??='',target=['','ABA','BAAA','BABABA','AABAABA'][s.starLevel||0];
      const append=part=>{if(word.length<12)session.word=word+part;render();};
      return {title:'Kleene star',body:bar+'<p>With tiles A and BA, how many words can you make? The star in {A, BA}* allows any number of tiles, including zero.</p>'+
        '<pre>Goal   '+(target||'ε')+'\nYours  '+(word||'ε')+'</pre><small>ε is the empty word.</small>'+
        '<div class="dx-bar">'+btn('A',()=>append('A'))+btn('BA',()=>append('BA'))+btn('Reset',()=>{session.word='';render();})+'</div>'+
        (target===word?btn(target?'Keep this word':'Keep the empty word',()=>{
          if(s.starLevel===4)event('desk-kleene','Made five words, including the empty one.');
          session.word='';s.starLevel=((s.starLevel||0)+1)%5;save();render();
        },'action'):'')};
    }
    // Two working states, a halt state, 15 visible cells and a bounded run.
    const initial=()=>({bits:'000011100000000'.split('').map(Number),head:4,state:0,count:0});
    const t=session.tape??=initial();
    const rules=s.rules??=[[1,1,2],[1,1,0],[0,-1,1],[0,-1,2]];
    function run(n){
      for(let i=0;i<n&&t.state<2&&!t.edge;i++){
        const [bit,step,next]=rules[2*t.state+t.bits[t.head]];
        t.bits[t.head]=bit;t.head+=step;t.state=next;t.count++;
        t.edge=t.head<0||t.head>=t.bits.length;
      }
      if(t.state===2&&t.bits.join('')==='000011110000000')event('desk-tape','Added one with a tape and a moving head.');
      render();
    }
    const cells=t.bits.map((bit,i)=>btn(bit,()=>{t.bits[i]^=1;render();},i===t.head?'head':'cell')).join('');
    return {title:'Turing machine',body:bar+'<p>Three ones. Make four, then halt. Tap any bit or rule to change it.</p>'+
      '<div class="dx-tape">'+cells+'</div><small>'+(t.edge?'At the edge of this tape':t.state===2?'Halted':'State '+'AB'[t.state])+' · '+t.count+' steps</small>'+
      '<div class="dx-bar">'+btn('Step',()=>run(1))+btn('Run 64',()=>run(64),'action')+btn('Reset tape',()=>{session.tape=initial();render();})+'</div>'+
      '<div class="dx-rules"><small>Read</small><small>Write</small><small>Move</small><small>Next</small>'+
      rules.map((row,i)=>'<b>'+'AB'[i>>1]+' · '+i%2+'</b>'+row.map((v,j)=>btn(j===0?v:j===1?(v>0?'Right':'Left'):'ABH'[v],()=>{
        row[j]=j===0?1-v:j===1?-v:(v+1)%3;save();render();
      })).join('')).join('')+'</div><small>H halts. Each run stops after at most 64 steps.</small>'+
      btn('Restore original rules',()=>{delete s.rules;session.tape=initial();save();render();})};
  }

  // A cartridge small enough to fit on Jason’s phone. Both machines remember
  // which window you lit. The computer on the table leads into the old diner.
  function little(D){
    const {s,session,btn,go,render,save,event}=D;
    const pair=D.owner==='ramya';
    const game=session.garden??={x:54,y:60,letter:false,line:pair?'Ramya and Jason are building this house twice. One copy fits in your pocket.':'Jason is making a game about this house.'};
    const lit=!!s.tinyLight;
    function visit(place){
      if(place==='desk'&&game.place==='desk')return go('recursive',1);
      game.place=place;
      if(place==='post'){
        game.letter=true;
        game.line=lit?'A drawing of the house. This time the windows are yellow.':'In crayon, “Daddy, leave a light on for me.”';
      }else if(place==='door'){
        if(!lit&&game.letter){
          s.tinyLight=true;save();
          event('tiny-light','Luna drew the house. You colored in the windows.');
          game.line='From inside, a little voice. “There you are!”';
        }else game.line=lit?'Luna is holding the drawing up against the real window.':'There’s a note sticking out of the mailbox.';
      }else game.line='“I just got the laptop working. The one on my laptop.”';
      render();
    }
    const desk=game.place==='desk';
    const body='<div class="dx-little"><canvas role="img" width="112" height="68" aria-label="The mailbox, the house and Jason working at his laptop"></canvas>'+
      '<p role="status">'+esc(game.line)+'</p><div class="dx-bar">'+btn('Mailbox',()=>visit('post'))+
      btn(game.letter&&!lit?'Light window':'Home',()=>visit('door'))+btn(desk?'Run Ancestral':'Laptop',()=>visit('desk'),'action')+'</div></div>';
    function ready(root){
      const c=root.querySelector('.dx-little canvas'),d=c.getContext('2d');
      const {rect:r,ellipse:e}=FarmArt.brush(d);
      const ink='#2a2039',gold='#ffdf81',pale='#fff2c3',green='#335945',dark='#233451';
      const at=({post:[23,51],door:[51,41],desk:[82,51]})[game.place]||[54,60];
      const guest=FarmLife.role==='ramya'?'ramya':FarmLife.role==='mei'?'mei':'jason';
      const avatars=Object.fromEntries([...new Set(['jason','luna',guest])].map(id=>[id,FarmSprites.create(AvatarMaker.namedPreset(id,id==='jason'?'Male':'Female'))]));
      function draw(id,x,y,w,face='down'){
        e(x,y,w>>1,1,'#191b3255');
        d.drawImage(avatars[id].frame(face),x-Math.floor(w/2),y-Math.round(w*4/3),w,Math.round(w*4/3));
      }
      d.imageSmoothingEnabled=false;
      let next=0,step=0;
      const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
      function frame(t){
        if(!c.isConnected||!modal.open)return;
        if(!still)requestAnimationFrame(frame);
        if(t<next)return;
        next=t+82;step++;
        [dark,'#57426a','#ad647a','#eb946c',gold].forEach((color,i)=>r(0,i*5,112,5,color));
        for(let i=0;i<15;i++)r(i*23%111,i*i%10,1,1,(step+i)%12===1?gold:pale);
        e(92,9,5,5,pale);e(94,7,4,4,'#57426a');
        for(let i=0;i<112;i++)r(i,Math.round(20+Math.sin(i*.17)*3),1,12,'#473e62');
        r(0,25,112,43,'#548952');r(0,38,112,30,'#75a353');
        r(45,38,13,30,'#d59a60');r(0,48,112,7,'#dbab6c');
        for(let i=0;i<85;i++)r((i*29)%112,38+i*i%30,2,1,i%2?'#fff0a438':'#713e3b26');
        for(const [x,y] of [[6,37],[17,32],[28,35],[74,31],[83,35],[106,36],[8,66],[103,66]]){
          r(x-1,y-12,3,13,ink);
          for(let i=0;i<3;i++){
            e(x,y-9-i*4,8-i*2,5,green);e(x-1,y-11-i*4,6-i*2,3,i===2?'#92b855':'#578e49');
          }
        }
        r(32,22,38,17,ink);r(34,23,34,14,'#cd7c47');
        for(let i=0;i<4;i++)r(34,26+i*3,34,1,'#9e503c');
        r(59,7,5,10,ink);r(60,7,3,9,'#93423a');
        for(let i=0;i<13;i++){
          r(39-i,10+i,24+2*i,1,ink);
          if(i>0&&i<12)r(41-i,10+i,20+2*i,1,i%3?'#b44334':'#ed7639');
        }
        r(46,25,10,14,ink);r(47,26,8,12,lit?gold:'#30605a');r(53,32,1,1,pale);
        for(const x of [36,58]){
          if(lit)e(x+4,29,8,6,'#ffd14855');
          r(x,25,8,8,ink);r(x+1,26,6,6,lit?gold:'#7195a1');
          r(x+4,26,1,6,ink);r(x+1,29,6,1,ink);
        }
        if(lit)draw('luna',58,42,7);
        r(16,41,2,7,ink);r(13,38,8,5,ink);r(14,38,6,4,'#b95042');r(19,36,1,5,gold);
        if(!game.letter)r(13,39,4,2,pale);
        draw('jason',91,43,10);r(84,42,15,5,ink);r(84,43,15,2,'#df8651');
        r(86,37,10,7,ink);r(87,38,8,5,'#64c2b9');r(88,41,6,2,green);
        r(90,39,3,2,'#dd7139');r(91,41,1,1,lit?gold:pale);
        r(85+step%2,41,1,2,gold);r(97-step%2,41,1,2,gold);
        const dx=at[0]-game.x,dy=at[1]-game.y;
        const inc=n=>still?n:Math.sign(n)*Math.min(Math.abs(n),5);
        game.x+=inc(dx);game.y+=inc(dy);
        draw(guest,game.x,game.y,10,Math.abs(dx)>4?dx>0?'right':'left':game.place?'up':'down');
        for(let j=0;j<6;j++)r((j*29+step%7)%110,37+(j*9+Math.floor(step/4))%30,1,1,(step+j)%4?gold:pale);
      }
      c.onclick=ev=>{const b=c.getBoundingClientRect(),x=(ev.clientX-b.left)/b.width;visit(x<.29?'post':x<.68?'door':'desk');};
      frame(0);
    }
    return {title:'Ancestral · a work in progress',body,ready};
  }

  function recursive(D,depth){
    const {session,go,btn,render,back,event,save}=D;
    const updates=D.s.drawer||{};
    const levels=session.levels??={};
    const me=FarmLife.role==='ramya'?'ramya':'jason',other=me==='jason'?'ramya':'jason';
    const at=levels[depth]??={x:135,y:205,txt:'The waitress brings a glass of water.'};
    const stations={
      booth:[98,164,['“You’re late.”','“You’re still here?”','“Didn’t we just have this conversation?”']],
      counter:[135,80,['“More coffee?”','“Did I bring you a coffee or was that the other you?”','“I can only charge one of you for the pancakes.”']],
      desk:[166,162,['The laptop is still warm.','There’s an open project called Ancestral.','The shift key is getting very small.']],
      spare:[92,164,['Jaimie  “That makes five of us. Who was talking to the people at the other table?”',
        'Daniel  “How do you know this is the other table?”',
        'A little voice  “Did you save my seat?”']]
    };
    function walk(key){
      const [x,y,lines]=stations[key];Object.assign(at,{x,y,txt:lines[depth-1],spot:key});
      if(key==='spare'){
        updates.chairsHeard=(updates.chairsHeard||0)|(1<<(depth-1));
        if(updates.chairsHeard===7){
          updates.heardAll=true;at.txt+=' A receipt slides out from under the saucer.';
          event('three-restaurants','The fifth chair was there in all three restaurants. The last one was just her size.');
        }
        save();
      }
      render();
    }
    function launch(){
      if(depth>=3){at.txt='Out of tables. Please close at least one IHOP before opening another.';event('desk-recursive','The laptop inside the laptop ran out of tables.');render();}
      else go('recursive',depth+1);
    }
    function ready(root){
      const c=root.querySelector('canvas'),d=c.getContext('2d'),p=FarmArt.brush(d),sprites=[];
      const room=FarmTown.make('ihop',{night:true});room.working=at.spot==='desk';
      room.paint(d,p,depth,{night:true},sprites);
      if(updates.installed){
        const {rect:r,ellipse:e}=p;
        e(92,166,10,3,'#819fa6');
        for(const x of [86,96])r(x,157,3,9,'#634543');
        r(82,153,20,8,'#453145');r(83,154,18,5,'#e7a956');r(83,154,18,2,'#ffde8e');
        r(100,144,3,16,'#553945');r(101,144,1,9,'#ffb457');
        e(92,143,4,4,'#ffefad');r(92,140,1,5,'#a85c40');r(90,142,5,1,'#a85c40');
      }
      for(const [who,x,y,face] of [[other,53,148,'down'],[me,at.x,at.y,at.spot==='counter'?'up':at.spot==='booth'?'left':'down']]){
        const person=FarmSprites.create(AvatarMaker.namedPreset(who,who==='jason'?'Male':'Female'));
        sprites.push({y,draw:()=>d.drawImage(person.frame(face),x-12,y-31)});
      }
      sprites.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());
      if(room.working){
        const r=p.rect;r(157,161,19,10,'#407998');r(159,162,15,2,'#d4e0ae');
        r(167,166,4,3,'#ad694c');r(167,165,3,1,'#342c39');r(160,165,4,2,'#f5ce75');
      }
      c.onclick=e=>{
        const b=c.getBoundingClientRect(),x=(e.clientX-b.left)*c.width/b.width,y=(e.clientY-b.top)*c.height/b.height;
        if(y>205)return back();
        if(updates.installed&&Math.abs(x-92)<15&&Math.abs(y-155)<21)return walk('spare');
        if(x>143&&y>137&&at.spot==='desk')launch();else walk(y<90?'counter':x<105?'booth':'desk');
      };
    }
    return {title:'IHOP · '+depth+' / 3',body:'<canvas class="dx-ihop" width="268" height="236" aria-label="IHOP at night"></canvas>'+
      '<p role="status">'+esc(at.txt)+'</p><div class="dx-bar">'+btn('Coffee',()=>walk('counter'))+btn(FarmLife.names[other],()=>walk('booth'))+
      (at.spot==='desk'?btn('Run Ancestral',launch,'action'):btn('Laptop',()=>walk('desk'),'action'))+
      (updates.installed?btn('Fifth chair',()=>walk('spare')):'')+'</div>'+
      (at.spot==='desk'&&updates.merged&&!updates.installed?btn(updates.built?'Install in game':'Build the new copy',()=>go(updates.built?'ruler':'inside'),'wide'):'')+
      (at.spot==='spare'&&updates.heardAll?btn('Read the receipt',()=>go('ruler')):'')+
      btn('Leave this IHOP',back),ready};
  }
  // Luna gets the same save, seen from the other side of an old monitor.
  // These pages are assembled from milestones, never from typed mail or files.
  function oldFiles(s){
    const {get}=FarmLife,finds=get('discoveries',[]),records=s.mail?.records||{};
    const shipped=FarmDeskWork.projects.filter(p=>s.projects[p.id]?.stage>=3);
    const failed=FarmDeskWork.projects.find(p=>s.projects[p.id]?.tried);
    const patch=FarmDeskWork.projects.find(p=>s.projects[p.id]?.triedPatch);
    const chair=s.byline?['','Both of us','The fifth guest','The restaurant'][s.byline]:null;
    const letter=records.late?.posts.some(m=>!m.mine)
      ?'There’s a reply. His friend was back in town. On a Thursday.'
      :records.late?.turn?'He did send it. The next line on the printout is blank.'
      :'There’s a coffee ring over the Send button. On paper. I wonder how long he left it there.';
    const morning=s.freeMorning
      ?'Week '+s.freeMorning+'. The first Monday their own work paid both salaries. Under nine o’clock somebody drew two little coffee cups.'
      :s.job?'There’s a contract clipped to the page. '+FarmDeskWork.summary(s).contract+'. At the bottom, Ramya counted the mornings they’d still have to work on their own things.'
      :'Two salaries and a column of small expenses. Somebody’s penciled in the number of books it would take to give them a Monday off.';
    const scraps=[
      get('schoolOpen')&&'The school opened. There’s a bicycle in the picture with a basket exactly the size of a lunch box.',
      finds.includes('desk-tape')&&'Four ones on a strip of paper. A little arrow pointing to the blank spot where the machine stopped.',
      finds.includes('desk-odd')&&'A square of dots in chalk. One new row, one new column and a single dot in the corner.',
      finds.includes('desk-recursive')&&'Three little pancake houses, each one small enough to sit on a table in the next one.',
      finds.includes('desk-why')&&'A printout. Somebody typed “why” until the computer asked “who?”'
    ].filter(Boolean);
    const files=[
      {file:'letters',title:'Thursday would be great',kind:'Letters',by:'Jason · 2020',to:'santabarbara',link:'Find his old office',lines:[
        'I meant to answer before Thursday. On Friday I had to explain about Thursday first. Now it’s next year and I’m writing an essay about how much I like this guy. I could just ask if he wants pancakes.',
        letter+' There are other threads like this. Mostly they start up again in the middle of a sentence.',
        records.student?.turn?'A student of his wrote a decade later about showing her child the dots. He wrote back.':'A student of his wrote a decade later. She was teaching her own kid something he’d drawn on the board.']},
      {file:'discoveries',title:'A napkin folded into quarters',kind:'Discoveries',by:'Jason · after dinner',to:'library',link:'Open their books',lines:[
        'Four people, one conversation. Five people, two. I told Ramya. She said, “Did you see it happen?” Yes. “Then which group were you in?” I don’t know. I was trying to listen to both.',
        chair?'On the back, under “Credit,” someone has written “'+chair+'.”':'Somebody’s put three possible bylines in the corner. One of the authors is a restaurant.',
        scraps.join('\n\n')||'A little diagram in the margin shows a sixth person coming over with the check.']},
      {file:'work',title:'The little square at nine',kind:'Work',by:'Ramya · LD',to:'years',link:'The diner in the Void',lines:[
        'This square on the calendar is an hour long. Lulu can get dressed, take everything off, put it all back on backwards, find an ant, lose it and find it again in this square. I’d like to buy a few of them back.',
        morning,
        shipped.length?'There are receipts in the fold for '+shipped.map(p=>p.name).join(', ')+'. The very first order was small enough to pay for lunch.':'Eight project folders. Every one of them has a note about a person who might need the thing.']},
      {file:'failures',title:'Keep this copy too',kind:'Failures',by:'Ramya · test run',to:'sudo',link:'Try the tiny computer',lines:[
        failed?'The test copy of '+failed.name+' came back with a note from the customer. “'+failed.miss+'”':
          patch?'The first patch for '+patch.name+' didn’t work. We kept the instructions for making it fail. They’re better than the instructions for using it.':
          'The program worked perfectly here. We took it to the kitchen. In the kitchen there’s no signal. The program drew a little circle and turned it round and round until dinner.',
        'She saved the bad version in the same folder as the good one. The dates are four minutes apart.',
        'In the margin, in Dad’s handwriting, “Do you remember how long those four minutes were?”']},
      {file:'notes',title:'Light coming in under the door',kind:'Notes',by:'Mei · 1:16 AM',to:'capsule',link:'Letters across time',lines:[
        'You woke up, sat up, pointed at the little green light and said, “I see you.” The whole time we thought you didn’t know what that light was for.',
        get('wrap')?'A thread from my old wrap is taped to this page. I used to find the rabbit by feel, with my eyes shut.':
          get('art')?'She put one of my drawings in here. A line runs off the edge of the page onto the next one.':'There’s a little drawing in the corner. Three heads squeezed together in front of a screen.',
        'A second note in the same hand. “All three of us said ‘I see you too’ at exactly the same time.”']}
    ];
    if(get('reels',[]).length||get('reelsDone',[]).length)files.push({
      file:'projector',title:'Two windows',kind:'Film',by:'Santa Barbara · kitchen table',to:'seminar',link:'Try the projector',
      lines:['I thought Dad had made this for me. There’s a list of his office hours written on the bottom, under the glue.',
        get('reels',[]).length?'There’s a film in here called “'+get('reels')[0].title+'”. The label is newer than the box.':'Two little windows. I used to put my finger through them.',
        'Somebody had to carry this thing all the way from California.']});
    const extra=FarmCorrespondence.relic(s);
    if(extra)files.push(extra);
    if(files.every(p=>s.openedAt28?.includes(p.file))){
      files.push({file:'morning',title:'Before anybody got up',kind:'An unsaved window',by:'Luna · 28',to:'capsule',link:'Write a letter of my own',lines:[
        'When I was little I thought my parents turned off when I went to bed. In the morning I’d open the door and there they’d be, three perfectly good parents.',
        'I’m older now than I thought they were then.',
        'I left the laptop open and went downstairs barefoot. The third step still makes exactly the same noise.']});
    }
    return files;
  }
  function oldPage(D,id,arg){
    if(!oldHome()||!['old-home','old-page'].includes(id))return null;
    const {s,go,back,link,btn,travel,save,event,render,session}=D;
    const pages=oldFiles(s);
    const opened=s.openedAt28??=[];
    if(id==='old-home'){
      const rows=pages.map(p=>link('<small>'+esc(p.kind)+(opened.includes(p.file)?' · read':'')+'</small><b>'+esc(p.title)+'</b>',
        ()=>go('old-page','/home/'+p.file),'relic')).join('');
      return {title:'/home · Luna, 28',body:'<h3>What they were doing while I slept</h3>'+
        '<canvas width="148" height="54" aria-label="A lamp, the old monitor, a pile of books and three mugs"></canvas>'+
        '<p>I plugged in the old family laptop. All the windows were still open.</p>'+link('<b>On Time</b><small>Dec 2016</small>',()=>FarmOnTime.front(render),'kept')+rows+
        '<div class="dx-bar">'+btn('Terminal',()=>{session.cwd='/home';go('terminal');})+
        travel('years','The diner in the Void')+'</div>',ready:root=>drawLamp(root.querySelector('canvas'))};
    }
    const p=pages.find(p=>p.file===base(arg||''))||pages[0];
    if(!opened.includes(p.file)){
      opened.push(p.file);save();
      event('old-'+p.file,'Luna opened the old computer. '+p.title+'.');
    }
    const over=session.turned===p.file;
    const body='<small>'+esc(p.kind)+' · '+esc(p.by)+'</small><h3>'+esc(p.title)+'</h3>'+
      (over?'<div class="dx-slip reverse"><small>Luna · 28</small>'+p.lines.slice(1).map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>':
        '<div class="dx-slip"><p>'+esc(p.lines[0])+'</p></div>')+
      '<div class="dx-bar">'+btn(over?'Front':'Turn it over',()=>{session.turned=over?'':p.file;render();},'action')+
      btn('Put it back',back)+'</div>'+travel(p.to,p.link);
    return {title:'/home/'+p.file,body};
  }
  function drawLamp(canvas){
    const {rect:r,ellipse:e,poly:f}=FarmArt.brush(canvas.getContext('2d'));
    const ink='#1b1c34',wood='#97554b',paper='#ffedb7';
    r(0,0,148,54,ink);r(0,39,148,15,wood);r(0,40,148,2,'#e59a60');
    r(0,50,148,4,'#583742');r(0,51,148,1,'#c27346');
    r(79,0,58,32,'#344364');r(79,23,58,9,'#2b3053');
    for(let i=0;i<15;i++)r(79+FarmArt.noise(i,1)%58,FarmArt.noise(i,7)%22,1,1,paper);
    for(let i=0;i<4;i++)r(79+18*i,0,3,32,ink);
    r(79,13,58,2,ink);r(77,32,62,2,'#644057');
    f([[13,17],[36,17],[65,44],[0,44],[0,32]],'#fdaf5650');
    r(23,10,3,32,'#bb7757');e(24,40,8,2,'#723d3d');
    f([[17,7],[32,7],[37,18],[12,18]],'#e78543');e(24,18,13,2,'#ffbf5e');e(24,19,6,2,paper);
    for(let n=0;n<4;n++){
      const x=34+n%2*4,y=38-n*4;
      r(x,y,26,4,n%2?'#5e4959':'#77463c');r(x+2,y+1,24,2,paper);
    }
    r(75,14,36,30,ink);r(76,15,34,28,'#817687');r(78,17,30,21,'#192948');
    r(79,18,28,19,'#287169');r(79,30,28,7,'#589779');e(87,28,5,4,'#c9e7aa');e(97,30,8,4,'#72bc84');
    r(86,28,3,1,'#317e70');r(80,19,2,2,'#d6ffa8');r(101,40,5,1,'#cef6b2');
    for(const [x,y,c] of [[8,35,'#eb8463'],[64,36,'#72c69e'],[118,33,'#cba3c6']]){
      e(x+9,y+4,4,4,c);e(x+9,y+4,2,2,ink);r(x,y,9,9,c);
      r(x+1,y+1,2,7,paper);r(x,y,9,2,paper);r(x+1,y,7,1,'#382746');
    }
  }

  FarmLife.register({'old-home':()=>open(oldHome()?'old-home':'desktop')});
  // Table seven works on a new page, even when a saved copy was used
  // on a previous visit. No path entered by the player is overwritten.
  function pagesForBooth(){
    if(!window.FarmBooth?.eligible())return [];
    return Object.entries(data().files).reverse().filter(([k,v])=>typeof v==='string'&&v.length<=2400)
      .map(([path,value])=>({path,value}));
  }
  function keepBoothCopy(body,serial){
    if(!window.FarmBooth?.eligible())return {error:'The laptop is closed.'};
    if(!body.trim())return {error:'There’s nothing to save yet.'};
    const base=data(),s={...base,files:{...base.files},revisions:{...base.revisions}};
    const disk=virtualDisk(s);
    for(let i=1;i<=49;i++){
      const path='/desk/booth-'+serial+(i===1?'':'-'+i)+'.txt';
      if(Object.hasOwn(disk.docs,path)||disk.dirs.includes(path))continue;
      const error=disk.write(path,body);
      if(error)return {error};
      if(!FarmLife.set('desk',s))return {error:'Storage full. This copy won’t survive a restart.'};
      return {path};
    }
    return {error:'There’s no room for another copy.'};
  }
  // The game phone mounts the laptop's existing disk. Use the same path,
  // capacity and read-only checks for both devices.
  function handset(){
    const state=data(),s={...state,files:{...state.files},folders:[...state.folders],revisions:{...state.revisions}};
    const disk=virtualDisk(s);
    function save(path,value){
      if(value===undefined){
        const error=disk.check(path);if(error)return error;
        if(Object.hasOwn(disk.docs,path))return 'A file already has that name.';
        if(s.folders.length>=20)return 'No space for another folder.';
        s.folders.push(path);
      }else{
        const error=disk.write(path,value);if(error)return error;
      }
      return FarmLife.set('desk',s)?'':'Storage full. Try a shorter note.';
    }
    return {...disk,save};
  }
  return {open,summary,pagesForBooth,keepBoothCopy,handset};
})();

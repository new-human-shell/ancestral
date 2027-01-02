// Installed at document start in the app's bundled main frame only.
(() => {
  'use strict';
  const send = (op, ...args) => window.webkit.messageHandlers.homestead.postMessage({op,args});
  // Only an explicit choice in Field notes asks UIKit to update the Home Screen.
  const validIcon = index => Number.isInteger(index) && index >= 0 && index <= 11;
  const iconRequest = async value => {
    try { return await window.webkit.messageHandlers.gameIcon.postMessage(value); }
    catch { return false; }
  };
  Object.defineProperty(window,'AncestralIconIOS',{value:Object.freeze({
    async gameIcon() {
      const current = await iconRequest('current');
      return validIcon(current) ? current : 0;
    },
    async setGameIcon(index) {
      return validIcon(index) && await iconRequest(String(index)) === true;
    }
  })});
  Object.defineProperty(window,'TubeFiles',{value:Object.freeze({
    request:raw=>send('tubes',raw)
  })});
  Object.defineProperty(window,'AncestralGPT',{value:Object.freeze({
    start:id=>send('gptStart',id),
    stop:(id,cancel)=>send('gptStop',id,cancel?'1':'0'),
    openEclipse:()=>send('openEclipse'),
    openFaceLink(kind){
      if((kind==='github'||kind==='root') && window.navigator?.userActivation?.isActive!==false)
        send('openFaceLink',kind);
    },
    playRecord:(source,start)=>send('playRecord',source,String(start)),
    recordFrame:(x,y,w,h)=>send('recordFrame',String(x),String(y),String(w),String(h)),
    stopRecord:()=>send('stopRecord'),
    openRecord:(source,start)=>send('openRecord',source,String(start)),
    compose(kind,text='',address=''){
      if(window.navigator?.userActivation?.isActive===false){
        window.toast?.('Tap the draft button to open it.');return;
      }
      send('gptCompose',kind,text,address);
    },
    copy:(text,launch)=>send('gptCopy',text,launch?'1':'0')
  })});
  Object.defineProperty(window,'PorchNative',{value:Object.freeze({
    request:(id,raw)=>send('porchRequest',id,raw),
    playerRead:name=>disk('playerRead',name),
    playerWrite:(name,value)=>disk('playerWrite',name,value)===true,
    reviewSignIn:code=>send('porchReview',code),
    checkout:url=>send('porchCheckout',url),
    openWhatLink(raw){
      if(window.navigator?.userActivation?.isActive===false||typeof raw!=='string'||raw.length>2048)return;
      try{
        const url=new URL(raw);
        if(url.protocol==='https:'&&!url.username&&!url.password&&!url.port&&url.href.length<=2048)
          send('openWhatLink',url.href);
      }catch{}
    },
    draft:(phone,text)=>send('porchDraft',phone,text),
    email:(address,text)=>send('porchEmail',address,text),
    share:message=>send('porchShare',message),
    copy:text=>send('porchCopy',text)
  })});
  const disk = (op,...args) => {
    const value = window.prompt('ancestral-family-store',JSON.stringify([op,...args]));
    return value === null ? null : JSON.parse(value);
  };
  Object.defineProperty(window,'AncestralFoosball',{value:Object.freeze({
    enabled:()=>disk('foosballEnabled')===true,
    configure(key,enabled,room){
      if(enabled===true && typeof key==='string' && /^[a-f0-9]{64}$/.test(key)
          && typeof room==='string' && /^(family|[a-f0-9]{32})$/.test(room))send('foosballConfigure',key,'1',room);
      else send('foosballConfigure','','0','family');
    },
    notify(id,kind){
      if(typeof id==='string' && /^[a-f0-9]{32}$/.test(id) &&
          ['invite','cancel','abc-invite','abc-cancel','tilt-invite','tilt-cancel','clear'].includes(kind))
        send('foosballNotify',id,kind);
    }
  })});
  Object.defineProperty(window,'AncestralMail',{value:Object.freeze({
    enabled:()=>disk('mailEnabled')===true,
    whatEnabled:view=>typeof view==='string' && disk('whatEnabled',view)===true,
    whatConfigure(view,player,latest=0){
      if(typeof view==='string' && typeof player==='string' && Number.isSafeInteger(latest) && latest>=0)
        send('whatConfigure',view,player,String(latest));
    },
    whatRefresh(view,player,latest,unread,inboxVisible=true,ids){
      if(typeof view==='string' && typeof player==='string' && Number.isSafeInteger(latest) && latest>=0)
        send('whatRefresh',view,player,String(latest),unread===true?'1':'0',inboxVisible===false?'0':'1',
          ...(typeof ids==='string'&&ids.length<=16384?[ids]:[]));
    },
    configure(key,lastRead,enabled){
      if(enabled===true && typeof key==='string' && /^[a-f0-9]{64}$/.test(key)
          && Number.isSafeInteger(lastRead) && lastRead>=0)send('mailConfigure',key,String(lastRead),'1');
      else send('mailConfigure','','0','0');
    }
  })});
  Object.defineProperty(window,'AncestralNative',{value:Object.freeze({
    platform:'ios',
    verifySpaceReceipt:(grant,sig,x,y,key)=>disk('spaceReceipt',grant,sig,x,y,key)===true,
    appPermissions:()=>send('appPermissions','list'),
    requestAppPermission:id=>send('appPermissions',id),
    appSettings:()=>send('appPermissions','settings'),
    bedtime:(action,plan)=>send('bedtime',action,plan),
    load:()=>disk('load') || '',
    save:family=>disk('save',family) === true,
    saveAgent:(expected,next)=>disk('saveAgent',expected,next) === true,
    canUndoAgent:()=>disk('canUndo') === true,
    undoAgent:expected=>disk('undo',expected) === true,
    exportBackup:family=>send('export','family',family),
    importBackup:()=>send('import','family'),
    pickContact:()=>send('contact'),
    inviteContacts:(token,field,query,action)=>send('inviteContacts',token,field,query,action),
    choosePeople:token=>send('people',token),
    openBook:url=>send('openBook',url),
    openWebsite:()=>send('website'),
    openWobot:prompt=>send('wobot',prompt),
    wobotVoices:text=>JSON.stringify(disk('wobotVoices',text)||{voices:[],interruptible:false}),
    wobotRead:(id,text,voiceID,interruptible)=>send('wobotRead',String(id),text,voiceID||'',interruptible?'1':'0'),
    wobotStop:id=>send('wobotStop',String(id)),
    openMaury:()=>send('maury'),
    openLuTube:()=>send('openLuTube'),
    openGithub:url=>send('github',url),
    githubRead:(id,page,token)=>send('githubRead',id,String(page),token),
    githubSetup:()=>send('githubSetup'),
    openSms:(phone,body)=>send('sms',phone,body),
    composeEmail(address,subject,body,id){
      if(id===undefined)return send('emailCompose',address);
      if(window.navigator?.userActivation?.isActive!==false)send('emailCompose',address,subject,body,id);
    },
    openDialer:phone=>send('phonePrompt',phone),
    openCamera:()=>send('camera'),
    catHaptic:()=>send('catHaptic'),
    clipPart:(ext,offset,size,raw)=>send('clipPart',ext,String(offset),String(size),raw),
    smsAccess:()=>JSON.stringify({read:false,send:false,roleAvailable:false,roleHeld:false,composerOnly:true}),
    mailRequest:(id,op,json)=>send('mail',id,op,json)
  })});
  let agentLabel='ChatGPT or OpenAI API',manual=false;
  window.addEventListener('plan-result',({detail})=>{
    if(typeof detail?.label==='string') agentLabel=detail.label;
    manual=detail?.manual===true;
  });
  Object.defineProperty(window,'Plan',{value:Object.freeze({
    cancelVoiceByID:true,
    get label(){return agentLabel;},get manual(){return manual;},command:(op,json)=>send('agent',op,json)
  })});
  Object.defineProperty(window,'Snippets',{value:Object.freeze({
    exportFile:json=>send('export','snippets',json),
    importFile:()=>send('import','snippets')
  })});
})();

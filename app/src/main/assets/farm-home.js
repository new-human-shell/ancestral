/* Household assignments are part of the family backup. The playable map is a view of that data. */
const Homestead = (() => {
  'use strict';
  const home = 'home';
  const ownHouse = id => 'kin:' + id;
  const kin = new Set(['spouse','wife','husband','child','kid','son','daughter','stepchild','stepson','stepdaughter']);
  const empty = () => ({version:1, names:Object.create(null), residence:Object.create(null)});
  const shortName = value => typeof value === 'string' ? value.trim().slice(0,80) : '';
  let farmThread = null;

  function inferred(person) {
    if (person.pet) return home;
    const relation = String(person.relation || '').trim().toLowerCase().replace(/^my\s+/, '').replace(/^step[-\s]+/, 'step');
    return kin.has(relation) ? home : ownHouse(person.id);
  }

  function normalized(raw, members) {
    if (!raw || raw.version !== 1) return null;
    const result = empty();
    if (Number.isInteger(raw.story) && raw.story>0 && raw.story<=5) result.story=raw.story;
    if (typeof raw.notebook === 'string') result.notebook=raw.notebook.slice(0,6000);
    if(Number.isSafeInteger(raw.coins)&&raw.coins>=0)result.coins=Math.min(raw.coins,1000000);
    if(Number.isSafeInteger(raw.quarters)&&raw.quarters>=0)result.quarters=raw.quarters;
    if(Array.isArray(raw.pantry))result.pantry=raw.pantry.filter(s=>typeof s==='string').map(s=>s.slice(0,100)).slice(-100);
    if(raw.refill&&/^\d{4}-\d{1,2}$/.test(raw.refill.month))result.refill={month:raw.refill.month,done:raw.refill.done===true};
    const ids = new Set(members.map(p => p.id));
    const validHouse = id => id === home || typeof id === 'string' && id.startsWith('kin:') && ids.has(id.slice(4));
    for (const [id, name] of Object.entries(raw.names || {})) {
      if (validHouse(id) && shortName(name)) result.names[id] = shortName(name);
    }
    for (const [personId, houseId] of Object.entries(raw.residence || {})) {
      if (ids.has(personId) && validHouse(houseId)) result.residence[personId] = houseId;
    }
    return result;
  }

  function layout(data = state) {
    const farm = normalized(data.farm, data.members) || empty();
    const occupied = new Map([[home, []]]);
    const occupants = id => {
      if (!occupied.has(id)) occupied.set(id, []);
      return occupied.get(id);
    };
    // Existing home assignments always win. Use the named households only
    // where the player has left the residence at the relationship default.
    const roles=FarmDay.cast(data.members);
    const parents=roles.susie||roles.mark;
    const together=parents && (farm.residence[roles.susie?.id] || farm.residence[roles.mark?.id] || ownHouse(parents.id));
    for (const p of data.members) {
      const key=FarmDay.role(p);
      const named=key&&roles[key]===p?(FarmDay.parents(key)?together:home):null;
      occupants(farm.residence[p.id] || named || inferred(p)).push(p);
    }
    for (const id of Object.keys(farm.names)) occupants(id);
    const house = (id, name) => ({id, name:farm.names[id] || name, residents:occupied.get(id)});
    const rabbit=FarmDay.homeKind({id:home,residents:occupied.get(home)},data.profile)==='rabbit';
    return [house(home, rabbit?'Rabbit’s Howse':'Our house'), ...data.members.filter(p => occupied.has(ownHouse(p.id))).map(p => {
      const id=ownHouse(p.id), pair=roles.mark&&roles.susie&&[roles.mark,roles.susie].every(person=>occupied.get(id).includes(person));
      return house(id, pair ? 'Susie & Mark’s house' : p.name + '’s house');
    })];
  }

  function settings(to = 'home', id = null) {
    farmThread = null;
    navigate(to, id);
  }

  // A first visit to the game on a blank install can start in the story
  // without renaming the person who owns the device or creating contacts.
  const storyKey='ancestral.story-player.v1';
  // This view lasts only until the story is resumed or the app closes.
  // Keep the last story choice intact. Only a fresh server response can
  // select this profile, and its account id never becomes a family role.
  let account=null;
  function useAccount(info){
    if(!info.linked||!/^[0-9a-f]{32}$/.test(info.as)||!info.profile?.name||!info.profile.appearance)return false;
    account={id:'account:'+info.as,invited:true,name:info.profile.name,sex:info.profile.sex,
      appearance:AvatarMaker.normalize(info.profile.appearance)};
    return true;
  }
  function leaveAccount(){account=null;}
  function resumeStory(){leaveAccount();open();}
  function newPlayer() {
    return state.profile.id==='self' && state.profile.name==='You' && !state.members.length && !FarmDay.role(state.profile);
  }
  function actor(role) {
    const custom=window.FarmJoin?.actor(role);
    if(custom)return custom;
    if(!Object.hasOwn(FarmLife.names,role))return state.profile;
    const sex=['jason','mark'].includes(role)?'Male':'Female';
    return {id:'story:'+role,story:true,name:FarmLife.names[role],sex,appearance:AvatarMaker.namedPreset(role,sex)};
  }
  function player() {
    if(window.FarmNameless?.active)return FarmNameless.traveler();
    if(account)return account;
    try {
      const mode=localStorage.getItem(storyKey);
      if(mode?.startsWith('file:'))return actor(mode.slice(5));
      if(newPlayer()&&mode==='jason')return actor('jason');
    }catch{}
    return state.profile;
  }
  function storyPlayer() {
    if(FarmLife.visiting)return;
    if(FarmTogether.active())return FarmTogether.menu();
    if(!FarmLife.profile?.story)return FarmKin.choose();
    localStorage.removeItem(storyKey);open();
  }
  // Playing the other part on a shared device never imports the owner's
  // contacts into that player's house.
  function forPlayer(p){
    return p.invited||p.story&&FarmDay.role(p)!==FarmDay.role(state.profile)?layout({profile:p,members:[]}):layout();
  }
  function open({restoring=false}={}) {
    if(!FarmFamilyKeys.authorized()&&!window.FarmNameless?.active)return;
    if (modal.open) closeModal();
    farmThread = null;
    tab = 'farm';
    detail = null;
    view = {};
    FarmDay.sync();
    const p=player();
    FarmGame.open({restoring,profile:p, houses:forPlayer(p), watch:FarmDay.showClock, enterSettings:() => settings(), talk, phone, manage, homes:p.story||p.invited?FarmDay.showClock:directory, controls});
    // The standalone game hands two-phone play back to the signed-in web
    // player. Consume just this request without pinning an in-game icon.
    if(window.AncestralNative?.platform==='web'&&location.search==='?play=telepathy'&&
       !location.hash&&FarmFamilyKeys.authorized()){
      history.replaceState(history.state,'',location.pathname);
      FarmTelepathy.open();
    }
  }

  function refresh() {
    if (FarmGame.isOpen()) FarmGame.refresh({profile:player(), houses:forPlayer(player())});
  }

  function chat(person, channel) {
    farmThread = person.id;
    navigate('messages', person.id, channel ? {channel} : {});
  }

  function back() {
    if (FarmGame.isOpen()) return Boolean(FarmGame.back());
    if ((farmThread && tab === 'messages' && detail === farmThread) || (tab === 'home' && !detail)) {
      open();
      return true;
    }
    return false;
  }

  function chooseHome(person, forNew = false) {
    const options = [['', person.pet?'Household default · lives with me':'Use relationship default'], [home, 'Lives with me'], ['@own', 'Their own house']];
    for (const house of layout()) {
      if (house.id !== home && (forNew || house.id !== ownHouse(person.id))) options.push([house.id, house.name]);
    }
    const current = state.farm?.residence?.[person.id] || '';
    return select('residence','Home on the farm',options,current === ownHouse(person.id) ? '@own' : current);
  }

  function assign(person, selection) {
    if (!selection && !state.farm) return;
    const farm = normalized(state.farm, state.members) || empty();
    if (!selection) delete farm.residence[person.id];
    else farm.residence[person.id] = selection === '@own' ? ownHouse(person.id) : selection;
    state.farm = farm;
  }

  const menuButton = (label, caption, action, id, person) =>
    '<button type="button" class="farm-menu-row" data-act="' + action + '" data-id="' + escAttr(id) + '">'
    + (person ? avatar(person, 'member-pic') : '') + '<span><strong>' + esc(label) + '</strong>'
    + (caption ? '<small>' + esc(caption) + '</small>' : '') + '</span><b aria-hidden="true">›</b></button>';

  function controls() {
    const guest=FarmLife.visiting, clock=guest||FarmLife.profile?.story||FarmLife.profile?.invited;
    const row = (key,word,description) =>
      '<div><dt><b>'+key+'</b></dt><dd><strong>'+word+'</strong>'+description+'</dd></div>';
    const card = [
      row('✚','Walk','Tap the ground or hold an arrow. Slide to turn.'),
      row('A','Talk or enter','Tap a person or a door. Or stand close and press A.'),
      row('B','Go back','Stop walking or leave a room.'),
      guest ? row('Y','Clock','See who’s around.') :
        row('Y','Use a tool','Tap a tool on your belt. Face what you want to use it on and press Y.')
    ].join('');
    const more = [
      !guest && row('L R','Switch tools','Move along the belt. Tap the phone to open your apps.'),
      row('X',clock?'Clock':'Homes',clock?'See the time and nearby places.':'See who lives where.'),
      row('Start','Settings','Change the sound, text speed or controls.'),
      row('Select',FarmSpaceTime.allowed()?'SpaceTime':'Phone',FarmSpaceTime.allowed()?'Find places, people and stories.':'Open your phone.'),
      row('−','Zoom out','Tap the magnifying glass to see more. Tap again for 100%.')
    ].filter(Boolean).join('');
    const desktop=window.FarmDesktop?.enabled;
    showModal('Farm controls','farm-controls',
      (desktop?FarmDesktop.guide(row,guest)+'<details><summary>Gamepad</summary>':'')+
      '<dl class="farm-controls-guide">'+card+'</dl>'+
      '<details><summary>More buttons</summary><dl class="farm-controls-guide">'+more+'</dl></details>'+
      (desktop?'</details>':'<details><summary>Keyboard</summary><p>Walk with the arrows or W A S D. Press Enter to talk or go inside. Press Esc to go back.</p>'+
      (guest?'':'<p>Use [ and ] to pick a tool and Y to use it. Press Tab to pick a nearby target.</p>')+
      '<p>Zoom with − and +. Press 0 to return to 100%.</p></details>')+
      '<button type="button" class="btn green" data-act="close-modal">Back to the game</button>',closeModal);
  }

  function directory() {
    const rows = layout().map(house => menuButton(house.name, house.residents.map(p => p.name).join(', ')
      || (house.id === home ? state.profile.name : 'Empty house'), 'farm-house',house.id)).join('');
    showModal('Homes on the farm','farm-directory','<div class="farm-menu">' + rows + '</div>',closeModal);
  }

  function persist(action) {
    const before = state.farm;
    state.farm = normalized(before, state.members) || empty();
    action(state.farm);
    if (!save()) {
      if (before === undefined) delete state.farm;
      else state.farm = before;
      return false;
    }
    refresh();
    return true;
  }

  function manage(houseId = home) {
    const house = layout().find(h => h.id === houseId);
    if (!house) return directory();
    const residents = house.residents.map(p => menuButton(p.name,p.relation,'farm-residence',p.id,p)).join('');
    const myself = house.id === home ? '<div class="farm-yourself">' + avatar(state.profile,'member-pic')
      + '<span>' + esc(state.profile.name) + '<small>Your home</small></span></div>' : '';
    showModal(esc(house.name),'farm-house',
      input('houseName','House name',house.name,'', 'text',true,80)
      + '<h3>Who lives here</h3><div class="farm-menu">' + myself + residents + '</div>'
      + (state.members.length > house.residents.length ? textBtn('Move someone here','farm-move-in',houseId) : '')
      + (state.members.length ? '' : textBtn('Add family member','farm-add'))
      + foot('Save house'), values => {
        const name = shortName(values.get('houseName'));
        if (!name) return toast('Enter a house name.');
        if (persist(farm => {farm.names[house.id] = name;})) {closeModal();render();toast('House saved');}
      });
  }

  function moveIn(houseId) {
    const house = layout().find(h => h.id === houseId);
    if (!house) return;
    const members = state.members.filter(p => !house.residents.some(r => r.id === p.id));
    if (!members.length) return manage(houseId);
    showModal('Move someone in','farm-move-in',select('member','Move to ' + house.name,
      members.map(p => [p.id,p.name]),members[0].id) + foot('Move here'), values => {
      const person = getPerson(values.get('member'));
      if (person && person.id !== 'self' && persist(farm => {farm.residence[person.id] = houseId;})) {
        closeModal();render();toast(person.name + ' moved to ' + house.name);
      }
    });
  }

  function residence(id) {
    const p = getPerson(id);
    if (!p || id === 'self') return;
    showModal(esc(p.name),'farm-residence',chooseHome(p) + foot('Save home'), values => {
      if (persist(() => assign(p, values.get('residence')))) {closeModal();render();toast('Home updated');}
    });
  }

  function phone() {
    if(newPlayer()&&!FarmLife.visiting&&!FarmLife.profile?.story)return FarmPage.show('Farm telephone',
      FarmPage.text('Choose who’s picking up the phone.'),
      [['Jason, Ramya or Mei',storyPlayer,'story'],['Open family settings',()=>settings('family'),'family']]);
    const coResidents = new Set(layout()[0].residents.map(p => p.id));
    const neighbors = state.members.filter(p => !p.pet && !coResidents.has(p.id));
    const rows = neighbors.map(p => menuButton(p.name, p.phone || 'Add a number in their profile',
      'farm-phone-person',p.id,p)).join('');
    showModal('Farm telephone','farm-phone',
      (rows ? '<div class="farm-menu">'+rows+'</div>' : '<p class="farm-message">People who live in other houses will appear here.</p>')
      + (!rows ? textBtn('Open family settings','farm-family') : ''), closeModal);
  }

  function talk(person) {
    const p = getPerson(person.id);
    if (!p) return;
    if (p.pet) { FamilyPets.greet(p);return; }
    showModal(esc(p.name),'farm-talk',
      '<div class="farm-speaker">' + avatar(p,'avatar big') + '<div><small id="farm-speech-kind">Farm greeting</small>'
      + '<p id="farm-speech" aria-live="polite"></p></div></div>'
      + '<p id="farm-mail-status" class="muted" role="status"></p>'
      + '<div class="actions"><button type="button" class="btn green" id="farm-read" hidden>Read message</button>'
      + btn('Message','farm-chat',p.id,'small')
      + '<button type="button" id="farm-teach" class="textbtn">Teach their voice</button></div>'
      + btn('Step away','close-modal','','dialogue-exit'), closeModal);
    const speech = $('#farm-speech'), kind = $('#farm-speech-kind'), status = $('#farm-mail-status'), read = $('#farm-read');
    const active = () => speech.isConnected && modal.open && dialogKind === 'farm-talk' && FarmGame.isOpen();
    const teach = $('#farm-teach');
    speech.textContent = FarmLines.greeting(p,currentAge(p));
    teach.onclick = () => FarmVoice.edit(p,talk);

    if (!native?.mailRequest || !p.phone) return;
    const checkMail = async () => {
      status.textContent = 'Checking Ancestral inbox…';
      try {
        const batch = await Inbox.farmMessages(p.phone, active);
        if (!active()) return;
        status.textContent = '';
        if (!batch || !batch.messages.length) return;
        let index = 0;
        if (batch.unread) {
          speech.textContent = 'I have something to tell you.';
          kind.textContent = 'New Ancestral message';
        }
        read.textContent = batch.unread ? 'Read message' : 'Read last message';
        read.hidden = false;
        read.onclick = () => {
          if (!active() || index >= batch.messages.length) return;
          const m = batch.messages[index++];
          speech.textContent = m.body;
          teach.hidden = true;
          kind.textContent = 'Ancestral message · ' + new Date(m.at).toLocaleString();
          if (batch.unread) Inbox.markFarmRead(batch.account,batch.peer,m.id);
          const reply = modalContent.querySelector('[data-act="farm-chat"]');
          if (reply) reply.textContent = 'Reply';
          if (index < batch.messages.length) read.textContent = 'Next message';
          else if (batch.more) {read.textContent = 'More messages';read.onclick = () => {read.hidden=true;checkMail();};}
          else read.hidden = true;
        };
      } catch {
        if (!active()) return;
        status.textContent = 'Inbox unavailable.';
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'textbtn';
        retry.textContent = 'Retry';
        retry.onclick = checkMail;
        status.append(' ',retry);
      }
    };
    checkMail();
  }

  function action(act, id) {
    switch (act) {
      case 'bedtime-settings': FarmDay.sync(); BedtimeAlerts.settings(); break;
      case 'farm-clock': if (!FarmGame.isOpen()) open(); FarmDay.showClock(); break;
      case 'back-to-farm': open(); break;
      case 'farm-houses': directory(); break;
      case 'farm-house': FarmAdmin.child(()=>manage(id)); break;
      case 'farm-move-in': FarmAdmin.child(()=>moveIn(id)); break;
      case 'farm-residence': FarmAdmin.child(()=>residence(id)); break;
      case 'farm-family': settings('family'); break;
      case 'farm-add': settings('family'); personEditor(); break;
      case 'farm-chat': case 'farm-phone-person': {
        const person = getPerson(id);
        if (person) chat(person,act === 'farm-chat' ? 'app' : null);
        break;
      }
      default: return false;
    }
    return true;
  }
  return {owner:()=>FarmDay.role(state.profile),actor,storyKey,normalized,layout,open,refresh,newPlayer,storyPlayer,back,action,chooseHome,assign,controls,phone,talk,
    useAccount,leaveAccount,resumeStory};
})();

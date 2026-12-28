const FamilyPets = (() => {
  'use strict';
  const presets = [
    {id:'solomon',name:'Solomon',species:'cat',breed:'orange-tabby'},
    {id:'golden',label:'Golden',species:'dog',breed:'golden-retriever'},
    {id:'black',label:'Black cat',species:'cat',breed:'black'},
    {id:'lop',label:'Bunny',species:'rabbit',breed:'holland-lop'}
  ];
  function presetPicker() {
    return '<div class="pet-presets" role="group" aria-label="Pet presets">'+presets.map(p=>
      '<button type="button" data-pet-preset="'+p.id+'" aria-pressed="false" title="'+PetArt.label(p)+'">'
      +'<img src="'+PetArt.portrait(p)+'" alt=""><span>'+(p.name||p.label)+'</span></button>'
    ).join('')+'</div>';
  }
  function portrait(pet,cl='avatar') {
    return '<img class="'+cl+' pet-portrait" src="'+PetArt.portrait(pet)+'" alt="">';
  }
  function editor(id='') {
    const current=id?getPerson(id):null;
    if (id && !current?.pet) return;
    const initial=current?.pet || {species:'dog',breed:'jack-russell'};
    const p=current || {id:'',notes:'',likes:''};
    const speciesChoices=Object.entries(PetArt.speciesNames);
    const look='<div class="pet-look">'+portrait(initial,'avatar big')+'<div>'
      +select('species','Animal',speciesChoices,initial.species)
      +select('breed',initial.species==='cat'?'Coat':'Breed',PetArt.breeds[initial.species],initial.breed)+'</div></div>';
    showModal(current?'Edit pet':'Add a pet','pet-editor',
      presetPicker() + input('name','Name',p.name||'','Pet’s name','text',true) + look
      + Homestead.chooseHome({...p,pet:initial},!current)
      + '<details class="pet-details"'+(current?' open':'')+'><summary>Birthday, favorites &amp; care notes</summary>'
      + input('birthday','Birthday (optional)',p.birthday||'','','date')
      + area('likes','Favorite things',p.likes,'Treats, toys, sunny spots…')
      + area('notes','Care notes',p.notes,'Little things to remember…') + '</details>' + foot(current?'Save changes':'Add to family'),
      values=>{
        const name=String(values.get('name')||'').trim();
        if (!name) return toast('Give your pet a name.');
        const pet=PetArt.normalize({species:values.get('species'),breed:values.get('breed')});
        const next=person({...p,pet,name,relation:PetArt.speciesNames[pet.species],birthday:values.get('birthday'),
          phone:'',likes:values.get('likes'),notes:values.get('notes')},id||uid());
        const prevFarm=state.farm?JSON.parse(JSON.stringify(state.farm)):undefined;
        const index=current?state.members.findIndex(member=>member.id===id):state.members.length;
        if(index<0) return toast('Reopen the pet profile to edit it.');
        state.members[index]=next;
        Homestead.assign(next,values.get('residence'));
        if (!save()) {
          if (current) state.members[index]=current;else state.members.splice(index,1);
          if (prevFarm===undefined) delete state.farm;else state.farm=prevFarm;
          return;
        }
        closeModal();navigate('family',next.id);toast(current?'Pet profile saved':name+' joined the family.');
      });
    const form=document.getElementById('editor');
    const species=form.elements.species,breed=form.elements.breed;
    form.elements.birthday.min='1800-01-01';form.elements.birthday.max=todayIso();
    form.elements.birthday.addEventListener('invalid',()=>{form.querySelector('.pet-details').open=true;});
    const name=form.elements.namedItem('name');
    const buttons=form.querySelectorAll('[data-pet-preset]');
    let suggested=false;
    name.addEventListener('input',()=>{suggested=false;});
    function preview() {
      form.querySelector('.pet-portrait').src=PetArt.portrait({species:species.value,breed:breed.value});
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(presets[i].breed===breed.value)));
      if (suggested && !presets.some(p=>p.name && p.breed===breed.value)) {
        name.value='';
        suggested=false;
      }
    }
    function coats(selected) {
      breed.replaceChildren(...PetArt.breeds[species.value].map(([value,label])=>new Option(label,value)));
      if(selected) breed.value=selected;
      breed.parentElement.querySelector('span').textContent=species.value==='cat'?'Coat':'Breed';
      preview();
    }
    buttons.forEach((button,i)=>button.addEventListener('click',()=>{
      const pet=presets[i];
      species.value=pet.species;
      coats(pet.breed);
      if (pet.name && !name.value.trim()) {
        name.value=pet.name;
        suggested=true;
      }
    }));
    species.addEventListener('change',()=>coats());
    breed.addEventListener('change',preview);
    preview();
  }
  function view(p){
    const household=Homestead.layout().find(h=>h.residents.some(member=>member.id===p.id));
    return btn('‹ All family','all-family','','small plain back')
      +'<div class="panel"><div class="card-top">'+portrait(p.pet,'avatar big')
      +'<div><h1>'+esc(p.name)+'</h1><p class="muted">'+esc(relationLabel(p))+'</p>'
      +(p.birthday?'<p class="muted">Birthday: '+esc(birthdayLabel(p))+'</p>':'')+'</div></div>'
      +'<div class="actions">'+btn('Edit pet','edit-pet',p.id,'green')+'</div></div>'
      +(household?'<div class="panel"><h2>Home on the farm</h2>'+textBtn(esc(household.name),'farm-house',household.id)+'</div>':'')
      +(p.likes?'<div class="panel"><h2>Favorite things</h2><p class="details">'+esc(p.likes)+'</p></div>':'')
      +(p.notes?'<div class="panel"><h2>Care notes</h2><p class="details">'+esc(p.notes)+'</p></div>':'')
      +btn('Remove pet','delete-person',p.id,'small danger');
  }
  const greetings = {
    dog:['leans into your hand, tail thumping against the floor.','drops a well-loved toy at your feet.','gives your palm a quick lick and settles beside you.','stretches both front paws out, ready to play.'],
    cat:['bumps your knuckles with a warm forehead.','circles your ankles before settling into a loaf.','blinks slowly at you, then starts to purr.','stretches one paw into the sunny patch beside you.'],
    rabbit:['nudges your shoe with a twitching nose.','flops onto one side and stretches out both hind feet.','bounds in a little circle and settles close to you.','tucks both front paws under a very round chest.']
  };
  const turns=new Map();
  function greet(p){
    const lines=greetings[p.pet.species],i=turns.get(p.id)??0;
    turns.set(p.id,(i+1)%lines.length);
    showModal(esc(p.name),'farm-pet','<div class="farm-speaker">'+portrait(p.pet,'avatar big')
      +'<div><small>'+esc(PetArt.label(p.pet))+'</small><p>'+esc(p.name+' '+lines[i])+'</p></div></div>'
      +'<div class="actions">'+btn('Pet again','farm-pet-again',p.id,'green')+btn('Done','close-modal')+'</div>',closeModal);
  }
  return {portrait,editor,view,greet};
})();

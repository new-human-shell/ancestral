/* Mobile and Linux use the same breed IDs, gait atlas and feet anchor. */
window.PetArt = (() => {
  'use strict';
  const breeds = {
    dog:[['jack-russell','Jack Russell Terrier'],['golden-retriever','Golden Retriever'],['pomeranian','Pomeranian']],
    cat:[['orange-tabby','Orange tabby'],['white','White cat'],['black','Black cat']],
    rabbit:[['holland-lop','Holland Lop'],['dutch','Dutch rabbit'],['angora','Angora rabbit']]
  };
  const speciesNames = {dog:'Dog',cat:'Cat',rabbit:'Rabbit'};
  const row = new Map(Object.values(breeds).flat().map(([id],i)=>[id,i]));
  const cached = new Map();
  const sheet = new Image();
  sheet.src = 'art/pet-walk.png';
  function normalize(raw) {
    if (!raw || !Object.hasOwn(breeds,raw.species)) return null;
    const options=breeds[raw.species];
    return {species:raw.species,breed:options.some(([id])=>id===raw.breed)?raw.breed:options[0][0]};
  }
  function frame(person,face,pose=0) {
    const pet=normalize(person.pet);
    if (!pet || !sheet.complete || !sheet.naturalWidth) return null;
    const direction=face==='up'?1:face==='left'||face==='right'?2:0;
    const step=Number.isInteger(pose)&&pose>=0&&pose<=4?pose:0;
    const key=[pet.breed,face,step].join('.');
    if (cached.has(key)) return cached.get(key);
    const canvas=document.createElement('canvas');canvas.width=24;canvas.height=32;
    const g=canvas.getContext('2d');
    if(face==='left'){g.translate(24,0);g.scale(-1,1);}
    g.drawImage(sheet,step*24,(row.get(pet.breed)*3+direction)*32,24,32,0,0,24,32);
    cached.set(key,canvas);
    return canvas;
  }
  function label(pet){return breeds[pet.species].find(([id])=>id===pet.breed)?.[1]||speciesNames[pet.species];}
  function portrait(pet){return 'art/pet-'+normalize(pet).breed+'.png';}
  return {breeds,speciesNames,normalize,label,portrait,frame,isPet:person=>!!normalize(person?.pet)};
})();

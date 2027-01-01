// Regional examples for Ancestral's compressed maps. Sources and geographic
// scope are in docs/field.md. A key belongs to a prop, independent of the day.
'use strict';
window.FarmField=(()=>{
  // The wood class is botanical. Some conifers drop their needles in winter.
  const broad=(name,color)=>({name,hardwood:true,shape:'broad',color});
  const conifer=(name,color,shape='conifer')=>({name,hardwood:false,shape,color});
  const stone=(name,mohs,color)=>({name,mohs,color}); // gameplay resistance
  const oak=broad('Coast live oak','#527441'),bay=broad('California bay laurel','#437243');
  const sycamore=broad('California sycamore','#87a449'),willow=broad('Arroyo willow','#88ac63');
  const fir=conifer('Douglas-fir','#316f54'),whitePine=conifer('Eastern white pine','#437d5b');
  const loblolly=conifer('Loblolly pine','#467a48'),cypress=conifer('Bald cypress','#638e55','column');
  const redOak=broad('Northern red oak','#709346'),plane=broad('London plane','#82a559');
  const camphor=broad('Camphor tree','#438446'),chinesePine=conifer('Chinese pine','#417649');
  const redPine=conifer('Korean red pine','#4b794a'),redwood=conifer('Dawn redwood','#65a55b','column');

  const limestone=stone('Limestone',3,'#cdbfa3'),dolostone=stone('Dolostone',4,'#bcaa92');
  const shale=stone('Shale',3,'#696777'),sandstone=stone('Sandstone',4,'#cd996c');
  const siltstone=stone('Siltstone',3,'#ac8276'),mudstone=stone('Mudstone',2,'#83675f');
  const conglomerate=stone('Conglomerate',5,'#ac8b77'),granite=stone('Granite',6,'#ba9c9d');
  const gneiss=stone('Gneiss',6,'#938a99'),granodiorite=stone('Granodiorite',6,'#9b99a3');
  const diorite=stone('Diorite',6,'#797c89'),tuff=stone('Volcanic tuff',4,'#cb9a89');

  const regions=new Map();
  function place(id,trees,rocks){
    regions.set(id,{trees,rocks});
  }
  // Western Canada and the Pacific.
  place('edmonton',[
    broad('Balsam poplar','#80a841'),conifer('White spruce','#407663'),broad('Trembling aspen','#9bb847')
  ],[sandstone,siltstone,shale,stone('Ironstone',5,'#ac6847')]);
  place('seattle',[
    fir,conifer('Western redcedar','#3f7762','column'),broad('Red alder','#82a14a')
  ],[sandstone,siltstone,stone('Quartzite',7,'#d0bfc1')]);
  place('bodega',[
    conifer('Coast redwood','#2f7154','column'),fir,bay
  ],[stone('Bodega quartz diorite',6,'#858895'),sandstone,stone('Chert',7,'#985354')]);
  place('santabarbara',[oak,sycamore,conifer('Italian stone pine','#477542')],[sandstone,shale,siltstone]);
  place('losangeles',[oak,bay,broad('Hollyleaf cherry','#376943')],[
    stone('Feliz granodiorite',6,'#a69990'),stone('Quartz diorite',6,'#898694')
  ]);
  place('pasadena',[sycamore,oak,broad('White alder','#769749')],[gneiss,granodiorite,diorite]);
  place('escondido',[broad('Engelmann oak','#78955d'),oak,sycamore],[granodiorite,stone('Tonalite',6,'#929399')]);
  place('carlsbad',[willow,sycamore,oak],[sandstone,siltstone]);
  place('lajolla',[conifer('Torrey pine','#637c3f'),oak,willow],[sandstone,mudstone,conglomerate]);
  place('sandiego',[oak,willow,sycamore],[conglomerate,sandstone,mudstone]);
  place('saltlake',[broad('Gambel oak','#778947'),broad('Bigtooth maple','#90a741'),fir],[
    stone('Quartzite',7,'#d0bfc1'),limestone,stone('Quartz monzonite',6,'#bbb0b7')
  ]);
  place('austin',[
    broad('Texas live oak','#597942'),broad('Pecan','#8da646'),broad('Cedar elm','#73a14c'),
    conifer('Ashe juniper','#43775a')
  ],[limestone,stone('Austin Chalk',2,'#e1d6ba'),stone('Chert',7,'#616475')]);

  // Great Lakes, Appalachians, Piedmont and Atlantic coastal plain.
  place('waterloo',[broad('Sugar maple','#8ba346'),broad('American beech','#709c4e'),whitePine],[dolostone,shale]);
  place('rockyriver',[
    broad('American sycamore','#83a040'),broad('Eastern cottonwood','#9eb652'),broad('Black willow','#86ab67')
  ],[stone('Cleveland shale',3,'#575465'),stone('Berea sandstone',4,'#c79b6d'),siltstone]);
  place('newyork',[plane,broad('Pin oak','#629047'),broad('Norway maple','#8da94c')],[
    stone('Manhattan schist',5,'#777489'),gneiss,stone('Marble',3,'#dbd5cd')
  ]);
  place('woodstock',[redOak,broad('Chestnut oak','#67833a'),broad('American basswood','#8fa945')],[limestone,dolostone,shale]);
  place('boone',[whitePine,conifer('Eastern hemlock','#3b7051'),broad('Sweet birch','#89aa55'),broad('Red maple','#7a9d45')],[
    gneiss,stone('Amphibolite',6,'#556865'),granite
  ]);
  place('charlotte',[broad('Willow oak','#81a052'),loblolly,broad('Swamp white oak','#658644')],[
    granite,diorite,stone('Gabbro',6,'#5e6868')
  ]);
  place('chapel',[broad('White oak','#709f56'),broad('Tulip poplar','#94ae55'),redOak,loblolly],[granite,granodiorite,diorite]);
  place('wilmington',[broad('Southern live oak','#537741'),loblolly,cypress],[
    stone('Coquina',2,'#e4be91'),stone('Castle Hayne limestone',3,'#d8c498')
  ]);
  place('greenville',[loblolly,broad('Sweetgum','#80a542'),broad('Swamp tupelo','#579048'),cypress],[
    stone('Shell limestone',3,'#d8b88d'),stone('Marl',2,'#ad9575')
  ]);

  // European streets and the strata beneath them.
  place('london',[plane,broad('English oak','#5c843c'),broad('Silver birch','#95ae51')],[
    stone('Chalk',2,'#e2dccb'),stone('Flint',7,'#666579')
  ]);
  place('paris',[plane,broad('Horse chestnut','#609044'),broad('Linden','#8bae4a')],[
    stone('Lutetian limestone',3,'#dac8a1'),stone('Gypsum',2,'#d9ced0')
  ]);

  // South and East Asia.
  place('hyderabad',[broad('Neem','#74a93c'),broad('Tamarind','#5a823a'),broad('Copperpod','#90b84e')],[
    granite,stone('Dolerite',6,'#565769')
  ]);
  place('yunnan',[conifer('Yunnan pine','#508454'),conifer('Chinese white pine','#437a66'),camphor],[
    limestone,dolostone,stone('Basalt',6,'#5f6377')
  ]);
  place('fujian',[broad('Chinese banyan','#35794a'),camphor,conifer('Masson pine','#598645')],[granite,tuff]);
  place('shanghai',[broad('Oriental plane','#82a652'),camphor,redwood],[
    stone('Rhyolite',6,'#c4837b'),tuff,stone('Volcanic breccia',5,'#936e66')
  ]);
  place('beijing',[broad('Chinese scholar tree','#8fb34e'),conifer('Oriental arborvitae','#4f8156','column'),chinesePine],[
    limestone,dolostone,granite
  ]);
  place('changchun',[chinesePine,conifer('Korean spruce','#397363'),broad('Siberian elm','#8eae4a'),broad('Manchurian ash','#7e9c47')],[
    mudstone,sandstone,shale
  ]);
  place('seoul',[redPine,broad('Yoshino cherry','#90af5a'),broad('Japanese zelkova','#619346')],[
    granite,stone('Banded gneiss',6,'#8b8494')
  ]);
  place('pyongyang',[broad('Weeping willow','#89ac56'),redPine,redwood,plane],[
    limestone,stone('Anthracite',3,'#444655')
  ]);

  // Campuses beyond the flight map. Keep their regional samples separate
  // from the player's last departure city.
  place('alumni-ilam',[
    conifer('Tōtara','#3c7558'),conifer('Kahikatea','#417d5c','column'),broad('Kōwhai','#86a443')
  ],[stone('Greywacke',5,'#8c8c8d'),stone('Basalt',6,'#5f6377')]);
  place('alumni-gw',[
    broad('Willow oak','#81a052'),broad('Black gum','#53874d'),broad('Japanese zelkova','#619346')
  ],[stone('Schist',5,'#837b8d'),gneiss]);
  place('alumni-hopkins',[
    broad('American beech','#709c4e'),broad('Black cherry','#407c43'),broad('American elm','#7da054')
  ],[gneiss,granite,stone('Gabbro',6,'#5e6868')]);
  place('alumni-miami',[
    broad('Southern live oak','#537741'),broad('West Indian mahogany','#418345'),broad('Gumbo limbo','#8fb34e')
  ],[stone('Miami oolite',2,'#e3d6b7'),stone('Bryozoan limestone',3,'#d8c8a5')]);
  place('alumni-sonoma',[
    conifer('Coast redwood','#2f7154','column'),broad('California black oak','#759346'),bay
  ],[stone('Basalt',6,'#5f6377'),tuff]);

  const other={trees:[broad('Broadleaf tree','#719648')],rocks:[stone('Fieldstone',4,'#948d8c')]};
  const all=id=>regions.get(id)||other;
  // Mix high bits back into the result so adjacent tile coordinates and
  // regular planting intervals do not always select the same option.
  function sample(items,key){
    const s=String(key);
    let h=0;
    for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
    h=Math.imul(h^(h>>>16),0x45d9f3b);
    return items[((h^(h>>>16))>>>0)%items.length];
  }
  return {all,tree:(id,key)=>sample(all(id).trees,key),rock:(id,key)=>sample(all(id).rocks,key)};
})();

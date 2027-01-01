// Regional fish records and the waters represented here are in docs/fish.md.
// Habitat describes the fishing spot. Even in a coastal town the park pond stays fresh.
'use strict';
window.FarmFish=(()=>{
  const sanDiegoLakes=['Bluegill','Largemouth bass','Channel catfish','Redear sunfish'];
  const laLakes=['Largemouth bass','Bluegill','Smallmouth bass'];
  const waters={
    edmonton:{fresh:['Walleye','Northern pike','Goldeye','Sauger','Mountain whitefish']},
    santabarbara:{
      fresh:['Rainbow trout','Bluegill','Smallmouth bass','Channel catfish'],
      salt:['Kelp bass','Barred surfperch','California halibut','Black perch']
    },
    escondido:{fresh:['Largemouth bass','Bluegill','Rainbow trout','Channel catfish']},
    austin:{fresh:['Bluegill','Largemouth bass','Channel catfish']},
    boone:{fresh:['Brook trout','Brown trout','Rainbow trout']},
    charlotte:{fresh:['White perch','Blue catfish','Channel catfish','Alabama bass']},
    wilmington:{
      fresh:['Bluegill','Largemouth bass','Blue catfish'],
      tidal:['Red drum','Spotted seatrout','Atlantic croaker'],
      salt:['Spanish mackerel','Bluefish','Red drum','Atlantic croaker']
    },
    losangeles:{fresh:laLakes,salt:['Yellowfin croaker','California corbina','Barred surfperch','California halibut']},
    seattle:{
      fresh:['Coastal cutthroat trout','Yellow perch','Smallmouth bass','Black crappie'],
      salt:['Chinook salmon','Coho salmon','Lingcod','Pink salmon','Chum salmon']
    },
    waterloo:{fresh:['Smallmouth bass','Northern pike','Walleye']},
    newyork:{
      fresh:['Pumpkinseed','Bluegill','Common carp','Largemouth bass'],
      tidal:['Striped bass','Bluefish','Summer flounder'],
      salt:['Tautog','Scup','Black sea bass','Summer flounder']
    },
    london:{
      fresh:['Common roach','Tench','European perch','Northern pike','Common rudd'],
      tidal:['European smelt','European flounder','European seabass']
    },
    paris:{fresh:['Zander','Wels catfish','European perch','Northern pike','Common carp']},
    seoul:{fresh:['Barbel steed','Pale chub','Wild goldfish','Common carp']},
    hyderabad:{fresh:['Rohu','Catla','Mrigal carp']},
    changchun:{fresh:['Bighead carp','Silver carp','Common carp','Grass carp']},
    // Tides reach up the Huangpu. The fish at the Bund differ from those offshore.
    shanghai:{
      fresh:['Common carp','Wild goldfish','Channel catfish'],
      tidal:['Japanese grenadier anchovy','Yellow catfish','Oriental weatherfish','Wild goldfish'],
      salt:['Big head croaker','Bombay duck','Indian perch']
    },
    fujian:{
      fresh:['Nile tilapia','Grass carp','Silver carp','Common carp'],
      salt:["Belanger's croaker",'Shortnose ponyfish','Burrowing goby']
    },
    yunnan:{fresh:['Oriental weatherfish','Topmouth gudgeon','Yellow catfish','Bighead carp']},
    beijing:{fresh:['Rosy bitterling','Topmouth gudgeon','Wild goldfish','Common carp']},
    carlsbad:{fresh:sanDiegoLakes,salt:['Spotfin croaker','Yellowfin croaker','California corbina','Walleye surfperch']},
    lajolla:{fresh:sanDiegoLakes,salt:['Kelp bass','California yellowtail','California halibut','Barred surfperch']},
    sandiego:{
      fresh:sanDiegoLakes,
      tidal:['Spotted sand bass','Diamond turbot','Northern anchovy','Barred sand bass'],
      salt:['California halibut','California corbina','Spotfin croaker','Kelp bass']
    },
    // Great Salt Lake's open brine is fishless in ordinary conditions.
    saltlake:{fresh:['Utah sucker','Common carp','Channel catfish']},
    pasadena:{fresh:laLakes},
    woodstock:{fresh:['Redbreast sunfish','Smallmouth bass','Rock bass','Pumpkinseed']},
    rockyriver:{fresh:['Walleye','Smallmouth bass','Rainbow trout','Freshwater drum']},
    chapel:{fresh:['White catfish','Black crappie','Largemouth bass']},
    greenville:{fresh:['Flier','Warmouth','Redbreast sunfish','Channel catfish','Largemouth bass']},
    pyongyang:{fresh:['Common carp','Amur catfish','Wild goldfish']},
    bodega:{salt:['Jacksmelt','Black rockfish','Shiner perch','Rubberlip seaperch']},
    'alumni-ilam':{fresh:['Upland bully','Common bully','Brown trout']},
    'alumni-gw':{fresh:['Bluegill','Largemouth bass','Black crappie']},
    'alumni-hopkins':{fresh:['Yellow bullhead','White sucker','Black crappie']},
    'alumni-miami':{fresh:['Butterfly peacock bass','Mayan cichlid','Jaguar guapote']},
    'alumni-sonoma':{fresh:['Threespine stickleback','California roach','Green sunfish']}
  };

  function list(townId,habitat='fresh'){
    const pool=waters[townId]?.[habitat];
    return Array.isArray(pool)?pool.slice():[];
  }
  function choose(townId,habitat){
    const pool=list(townId,habitat);
    return pool[Math.floor(Math.random()*pool.length)];
  }
  return {list,choose};
})();

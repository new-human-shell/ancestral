/* Offline journey estimates, not a live timetable. For future routes it is
   fine to estimate distances, block times and ordinary connections. Keep the
   one real minute per simulated hour scale and round only after combining
   the legs. No date changes for time zones or the International Date Line.

   Representative schedules consulted December 2026:
   https://www.directflights.com/ILM-CLT and /CLT-AUS, /SEA-LHR, /LAX-PEK,
   /SBA-LAX, /LHR-HYD, /PEK-CGQ and other pairs in the table.
   https://www.flightsfrom.com/CGQ-KMG and /XMN-KMG
   https://www.flightconnections.com/flights-from-ilm-to-aus and
   /flights-from-hyd-to-sea (their combined flight times exclude layovers).
   https://www.aircanada.com/pe/en/aco/home/book/routes-and-partners/landline.html
   The Kitchener–Toronto airport connection is a through-ticket motorcoach. */
'use strict';
window.FarmFlightTimes=(()=>{
  const ports={
    wilmington:'ILM',charlotte:'CLT',boone:'CLT',austin:'AUS',edmonton:'YEG',waterloo:'YKF',
    santabarbara:'SBA',losangeles:'LAX',escondido:'SAN',sandiego:'SAN',carlsbad:'SAN',lajolla:'SAN',seattle:'SEA',newyork:'JFK',
    saltlake:'SLC',pasadena:'BUR',woodstock:'IAD',rockyriver:'CLE',chapel:'RDU',greenville:'PGV',
    pyongyang:'FNJ',seoul:'ICN',london:'LHR',paris:'CDG',hyderabad:'HYD',beijing:'PEK',changchun:'CGQ',
    shanghai:'PVG',fujian:'XMN',yunnan:'KMG'
  };
  // Airport or metro, approximate position and country. New York includes
  // LaGuardia for the regional service, and Escondido uses San Diego.
  const places={
    ILM:['Wilmington',34.3,-77.9,'US'],CLT:['Charlotte',35.2,-80.9,'US'],
    AUS:['Austin',30.2,-97.7,'US'],JFK:['New York',40.6,-73.8,'US'],
    SBA:['Santa Barbara',34.4,-119.8,'US'],LAX:['Los Angeles',33.9,-118.4,'US'],
    SLC:['Salt Lake City',40.8,-112,'US'],BUR:['Burbank',34.2,-118.4,'US'],
    IAD:['Washington Dulles',39,-77.5,'US'],CLE:['Cleveland',41.4,-81.9,'US'],
    RDU:['Raleigh–Durham',35.9,-78.8,'US'],PGV:['Greenville',35.6,-77.4,'US'],
    SAN:['San Diego',32.7,-117.2,'US'],SEA:['Seattle',47.4,-122.3,'US'],
    YEG:['Edmonton',53.3,-113.6,'CA'],YKF:['Waterloo',43.5,-80.4,'CA'],
    LHR:['London',51.5,-.45,'GB'],CDG:['Paris',49,2.55,'FR'],HYD:['Hyderabad',17.2,78.4,'IN'],
    FNJ:['평양',39.22,125.67,'KP'],
    ICN:['Seoul',37.46,126.44,'KR'],PEK:['Beijing',40.1,116.6,'CN'],CGQ:['Changchun',44,125.7,'CN'],
    PVG:['Shanghai',31.1,121.8,'CN'],XMN:['Xiamen',24.5,118.1,'CN'],KMG:['Kunming',25,102.9,'CN'],
    // Additional hubs are only for calculating connections, never destinations.
    YYZ:['Toronto',43.7,-79.6,'CA'],YVR:['Vancouver',49.2,-123.2,'CA'],
    DEN:['Denver',39.9,-104.7,'US'],PHX:['Phoenix',33.4,-112,'US'],
    DFW:['Dallas',32.9,-97,'US'],ORD:['Chicago',42,-87.9,'US'],
    SFO:['San Francisco',37.6,-122.4,'US'],HKG:['Hong Kong',22.3,113.9,'HK'],
    FRA:['Frankfurt',50,8.6,'DE'],DOH:['Doha',25.3,51.6,'QA']
  };
  // Minutes in each direction, including taxi time. A short domestic leg
  // plus a longer one should cost less than two separately rounded tickets.
  const schedules=[
    ['ILM','CLT',75,70],['CLT','AUS',180,163],['ILM','JFK',115,118],
    ['ILM','DFW',208,167],['DFW','AUS',70,81],['ILM','ORD',171,143],['ILM','DEN',270,224],
    ['CLT','JFK',116,126],['CLT','LAX',323,281],['CLT','SEA',355,300],
    ['AUS','SEA',278,241],['AUS','JFK',221,254],['AUS','LAX',203,175],
    ['AUS','SAN',190,165],['AUS','PHX',157,134],['PHX','SBA',103,98],
    ['JFK','LAX',375,318],['JFK','SEA',376,324],['JFK','SAN',373,314],
    ['SEA','SBA',157,165],['SEA','LAX',166,178],['SEA','SAN',174,184],
    ['SBA','LAX',61,58],['SAN','LAX',62,59],['YEG','SEA',116,112],
    ['YKF','YEG',250,224],['YKF','YYZ',75,75],['YYZ','SEA',321,283],
    ['YYZ','JFK',103,114],['YEG','YVR',105,98],['YYZ','PEK',794,767],
    ['SFO','PEK',844,762],['ORD','PEK',825,807],
    ['JFK','LHR',431,488],['JFK','CDG',440,502],['AUS','LHR',562,643],
    ['LAX','LHR',628,682],['LAX','CDG',644,699],['CLT','LHR',478,540],
    ['CLT','CDG',500,548],['SEA','LHR',575,605],['SEA','CDG',600,622],
    ['LHR','CDG',80,83],['LHR','HYD',568,645],['FRA','HYD',529,598],
    ['DOH','HYD',235,273],['LAX','DOH',937,970],['SEA','DOH',885,927],
    ['JFK','DOH',761,875],['YYZ','DOH',770,870],
    ['LAX','PEK',846,740],['LAX','PVG',820,719],['LAX','XMN',905,740],
    ['SEA','PEK',766,684],['SEA','PVG',766,665],['JFK','PEK',1027,942],
    ['JFK','PVG',895,883],['YVR','PEK',760,668],['YVR','PVG',769,640],
    ['LHR','PEK',600,669],['LHR','PVG',684,785],['CDG','PEK',638,691],
    ['CDG','PVG',716,787],['HKG','HYD',358,316],['HKG','SEA',690,850],
    ['PEK','FNJ',115,115],
    ['PEK','CGQ',110,124],['PEK','KMG',226,213],['PEK','XMN',181,183],
    ['PEK','PVG',140,148],['PVG','CGQ',165,175],['PVG','XMN',121,114],
    ['PVG','KMG',217,190],['XMN','KMG',194,170],['XMN','CGQ',227,235],
    ['CGQ','KMG',320,285]
  ];
  const network=new Map(Object.keys(places).map(code=>[code,new Map()]));
  function connect(a,b,ab,ba){
    network.get(a).set(b,ab);
    network.get(b).set(a,ba);
  }
  for(const leg of schedules)connect(...leg);

  function estimate(a,b){
    const [,lat,lon]=places[a],[,other,east]=places[b],rad=Math.PI/180;
    const s=Math.sin((lat-other)*rad/2)**2+
      Math.cos(lat*rad)*Math.cos(other*rad)*Math.sin((lon-east)*rad/2)**2;
    const km=12742*Math.asin(Math.min(1,Math.sqrt(s)));
    // Short hops spend more of the journey climbing and descending.
    return Math.round(35+60*km/(km<1000?630:km<3500?770:827));
  }
  // Model representative one-stop and two-stop journeys, including from
  // smaller airports. Don't assume every pair has a nonstop flight.
  const connections={
    YYZ:'AUS CLT LAX SAN YEG LHR CDG PEK PVG FRA',
    YVR:'AUS LAX SAN SEA LHR CDG',DEN:'AUS CLT ILM SBA SEA YEG',
    PHX:'CLT SEA SAN YEG',DFW:'AUS CLT ILM SBA SEA YEG LHR CDG PVG DOH',
    ORD:'AUS CLT ILM SBA SEA YEG JFK LHR CDG PEK',
    SFO:'AUS CLT SBA SAN SEA YEG JFK LHR CDG PEK PVG',
    FRA:'AUS CLT JFK SEA LAX CDG LHR',HKG:'PEK PVG KMG XMN CGQ',
    SLC:'LAX SEA SAN DEN SFO PHX ORD DFW AUS JFK LHR CDG BUR',
    BUR:'SFO SEA DEN PHX DFW',IAD:'CLT JFK ORD LAX SEA SFO DEN LHR CDG FRA',
    CLE:'CLT ORD JFK DEN DFW IAD',RDU:'CLT ORD JFK IAD DFW AUS LAX LHR',PGV:'CLT',
    ICN:'LAX SFO SEA JFK DFW ORD LHR CDG PEK PVG CGQ HKG YVR',
    SAN:'CLT LHR',YEG:'LAX'
  };
  for(const [a,row] of Object.entries(connections)){
    for(const b of row.split(' ')){
      if(network.get(a).has(b))continue;
      const minutes=estimate(a,b);
      connect(a,b,minutes,minutes);
    }
  }
  function itinerary(start,end){
    const pending=[{at:start,minutes:0,via:[]}],seen=new Set();
    while(pending.length){
      pending.sort((a,b)=>b.minutes-a.minutes);
      const {at,minutes,via}=pending.pop();
      if(at===end)return {minutes,via};
      if(seen.has(at))continue;
      seen.add(at);
      for(const [next,duration] of network.get(at)){
        if(seen.has(next))continue;
        // A change between New York's LaGuardia and JFK takes longer
        // than staying within one airport. Prefer a same-airport path.
        const changeAirport=at==='JFK'&&(start==='ILM'||next==='ILM');
        const domestic=places[start][3]===places[at][3]&&places[at][3]===places[next][3];
        const wait=at===start?0:changeAirport?255:domestic?80:120;
        pending.push({at:next,minutes:minutes+wait+duration,via:at===start?via:[...via,places[at][0]]});
      }
    }
    // A newly added airport may not yet have any listed services.
    return {minutes:estimate(start,end),via:[]};
  }
  function plan(ticket){
    const a=ports[ticket?.from],b=ports[ticket?.to];
    if(a&&a===b&&ticket.from!==ticket.to)return {hours:0,ms:2600,via:''};
    if(!network.has(a)||!network.has(b)||a===b)return {hours:0,ms:0,via:''};
    const flight=itinerary(a,b);
    const hours=Math.max(1,Math.round(flight.minutes/60));
    return {hours,ms:hours*60000,via:flight.via.join(' · ')};
  }
  return {plan};
})();

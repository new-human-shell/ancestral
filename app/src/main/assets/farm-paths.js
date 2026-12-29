// Shared wayfinding for existing pages. Match stable choice IDs, never prose.
// take() moves each original button once. Unmatched/new actions stay reachable.
'use strict';
window.FarmPaths=(kind,buttons)=>{
  const left=new Set(buttons),g=FarmWays.group;
  const key=b=>b.dataset.choice||'';
  const has=id=>buttons.some(b=>key(b)===id);
  const take=ids=>{
    const match=typeof ids==='string'?k=>ids.split(' ').includes(k):k=>ids.test(k);
    return [...left].filter(b=>match(key(b))&&left.delete(b));
  };
  const at=(label,ids,hint)=>g(label,take(ids),hint);
  const list=(label,ids)=>{const items=take(ids);return g(label,items,items.map(b=>b.firstChild.textContent).join(' · '));};
  const nav=()=>at('On my way','guide map menu home book family back close leave present done');
  function plan(){
    // Put the experiment or invitation first. A second tap can change its
    // settings, revisit a keepsake or take a different route.
    if(kind==='life-neighbor'){
      // Regulars can bring an errand to the counter. Let them finish it
      // without looking through the newspaper or the lunch menu first.
      if(has('sip-club'))return [
        ...take('pots'),at('At the counter','sip-club blue-plate','Coffee and lunch'),
        at('Around the tables','table news chair')];
      if(has('five'))return [
        ...take('five'),at('At the counter','order blue-plate exchange'),at('In the booths','mara table')];
      if(has('class'))return [
        ...take('paper'),at('Pictures for the wall','hang draw'),at('Around the classroom','word class')];
      if(has('boat')||has('backroad'))return [
        ...take('boat hat read'),at('In the paper','paper backroad')];
    }
    if(kind==='life-page'){
      if(has('spool')&&has('step'))return [...take('run step'),at('Games & disks','play spool'),at('Keys, case & desks','word case child')];
      if(has('shape-a'))return [...take('go'),at('Change shapes','shape-a shape-b'),at('Weight & slope','mass incline'),...take('question')];
      if(has('weave')&&has('restart'))return [...take('pause restart step'),at('Chalk & loom','chalk weave')];
      if(has('language0'))return [at('Choose a language',/^language\d+$/,'English · Mandarin · Spanish · French'),at('Lulu’s words','diary words'),...take('lab')];
      if(has('water-organ'))return [at('Music & marbles','water-organ bell-run'),...take('moth-night cards lab')];
      if(has('night')&&has('record'))return [...take('now morning'),at('Hospital visits','day night visit'),at('Play a record','record mark'),...take('leave')];
      if(has('line')&&has('next'))return [at('Coffee & birds','pot bird dawnwatch dawn-sill'),...take('line next'),...take('')];
      if(has('letter')&&has('forget'))return [...take('save tell'),at('Other ideas',/^follow\d+$/),at('Before bed',/^(forget|nocturne|letter|)$/)];
    }
    if(kind==='life-neighbors'&&has('seeds')&&has('gate'))return [
      ...take('show gage campbell'),at('Plan the show','gate music prints'),at('In the garden','seeds yard')];
    if(kind==='life-jing'){
      if(has('room')&&has('meet'))return [...take('room'),at('Plan a visit','meet night home'),...take('folder leave')];
      if(has('listen')&&has('pause'))return [...take('listen pause'),at('More to watch','paw notes arch'),...take('leave')];
    }
    if(kind==='life-campus'&&has('rink')&&has('stars'))return [
      at('Snow & ice','winter rink path'),...take('stars'),at('Classroom & coast','summer dig shore')];
    if(kind==='life-papertrain'&&has('lines'))return [
      ...take('start'),at('Build a route','lines free'),at('At the station','station platform new'),at('Leave the train','cubbies present')];
    if(kind==='life-thursday'&&has('pier')&&has('row'))return [
      ...take(/^supper\d+$/),...take('tickets'),at('Go for a walk','pier row'),at('Head back','present leave')];
    if(kind==='life-winter'){
      if(has('market')&&has('calendar'))return [...take('market tram'),
        at('Christmas plans','morning calendar tags thread present')];
      if(has('years')&&has('dates'))return [...take('tram board'),
        at('Christmas visits','table dates carolina'),at('Other years','thread years tags present')];
    }
    if(kind==='life-off'){
      if(has('answer')&&has('contacts'))return [...take('answer'),at('Friends & plans','contacts saved past pause'),
        at('Ride the bus','yard garden lawn long-way'),at('Head back','off-leave off-present later')];
      if(has('row')&&has('line'))return [at('Along the tracks','row line'),at('Campus & bindery','noon paper'),
        ...take('yard'),at('Head back','off-phone off-leave off-present')];
    }
    if(kind==='life-along'&&has('both'))return [...take('both friends'),at('Walks & finds','guide tray past'),at('Head back','people present')];
    if(kind==='life-skysea'&&has('race')&&has('lesson'))return [...take('race lesson'),
      at('Courses & tips','about courses pennant'),at('Back to sea','chart sail')];
    if(kind==='life-sky'&&has('court0'))return [at('Choose a courtyard',/^court\d+$/),...take('present leave')];
    if(kind==='life-nc'&&has('stairs')&&has('paper'))return [
      ...take('next'),at('Make a film','arrange watch extra move'),at('Explore the roof','stairs paper shelf book'),at('Head back','leave present')];
    if(kind==='life-measure'){
      const S=FarmMeasureState;
      if(has('enter')&&has('intro'))return [...take('enter first next'),at('Visit the workshops','rooms map'),
        at('How to play','intro sound book guide')];
      if(has('bell')&&has('rooms')&&has('people'))return [...take('rooms bell people'),at('Guide & exit','book guide close')];
      if(has('rooms')&&has('ledger'))return [...take('next'),
        g('At the baths',[at('On shift','rooms jobs people'),at('At the workbench','lab tools ledger'),at('After closing','after ride time sound')]),
        at('Find my bearings','map intro book'),nav()];
      if(has('receipt')&&has('chimes'))return [
        at('By the windows','lantern windows chimes'),at('By the baths','bath round ride'),
        g('At the desk',[at('In the ledger','receipt notebook wall'),at('The night shift','bell duets time')]),nav()];
      if(has('wait-1'))return [at('Evening','wait-1 wait-2 wait-3'),at('After dark','wait-4 wait-5 wait-6'),at('Last watch','wait-7 wait-8'),g('Back to the baths',[at('People','people duets'),nav()])];
      const prefix=buttons.map(key).find(k=>/^(?:bench|make|note|tool|look|fault|order|plate|job|find)-/.test(k))?.split('-')[0];
      if(prefix&&S&&buttons.filter(b=>key(b).startsWith(prefix+'-')).length>3){
        const shops=S.tools.map((t,i)=>['job','find'].includes(prefix)?
          at(t.title,t.pair.map(p=>prefix+'-'+p).join(' '),t.pair.map(p=>p[0].toUpperCase()+p.slice(1)).join(' · ')):
          take(prefix+'-'+i)[0]);
        return [...take('next'),g('Seven workshops',[
          g('Terrace to drying room',shops.slice(0,3),'Steps, wheels and cloth'),
          g('Balcony & lift',shops.slice(3,5),'Music and motion'),
          g('By the waterwheel',shops.slice(5),'Rain and gears')]),
          at('The night shift','people time duets lab rooms tools ride wall round chimes after'),nav()];
      }
    }
    if(kind==='life-noon'&&has('tadeg'))return [
      list('At work','tadeg joel jami'),g('Hall & press',[list('The hall','danielle vanessa'),list('The press','tamsin chris')]),
      g('After work',[list('The club','jaimie daniel janelle'),list('The roof','andy amelie')]),at('Around campus','street bell campus back')];
    if(kind==='life-bindery'){
      if(has('charles'))return [list('Wire, editing & press','charles max tracy'),list('On the quay','eva kira linn'),list('The other end of the quay','kathy diana jenni'),at('The day board','tasks guide close')];
      if(has('almanac'))return [...take('current'),at('On the quay','people walk tram'),at('The desk','books mail tasks almanac'),nav()];
      if(has('ms-1'))return [at('First three manuscripts','ms-1 ms-2 ms-3'),at('Last three manuscripts','ms-4 ms-5 ms-0'),at('Back to the shelf','shelf guide close')];
    }
    if(kind==='life-along'&&has('thing-0'))return [
      g('Station Row & Green Line',[at('Station Row',/^thing-[0-2]$/),at('Green Line',/^thing-[3-6]$/)]),
      g('The arcade & the quay',[at('West arcade','thing-7 thing-8'),at('Bookbindery','thing-9 thing-10 thing-11')]),
      at('On the way home','thing-12 thing-13 thing-14 thing-15'),at('Carry on','along house present')];
    if(kind==='life-rivercity'){
      if(has('next')&&has('dig'))return [...take('next'),
        g('The streets',[at('A place to stay','home people map'),at('At the market','basket trade road'),at('By the river','water case')]),
        at('Old stories','scroll time dig'),at('Help & the road home','help we family close')];
      if(has('family-0'))return [at('Reeds, round walls & blue','family-0 family-1 family-2'),at('Three more houses','family-3 family-4 family-5'),
        at('At the assembly','scribe-0 scribe-1 case'),at('Into the street','nearby menu close')];
      if(has('trade-0'))return [at('Water, grain & fire','trade-0 trade-1 trade-2'),at('Cloth, stone & light','trade-3 trade-4 trade-5'),at('Business in town','basket case menu close')];
      if(has('street-ford'))return [at('By the water','street-ford street-market'),at('Uphill','street-ridge street-gate'),at('The houses','homes people'),nav()];
      if(has('hear-0'))return [at('Hear the case','hear-0 hear-1'),at('At work','work market'),at('Find a record','archive steps'),nav()];
      if(has('laws'))return [at('Written down','case laws words'),at('Older still','origin dig'),nav()];
    }
    if(kind==='life-hill'){
      if(has('name')&&has('default'))return [...take('name listen default'),at('Head back','writing close')];
      if(has('lodge')&&has('help'))return [...take('next'),g('In the village',[at('Find my way','people map'),at('Stay awhile','market lodge post')]),
        at('The museum','signs years album'),at('Help & the way back','help writing family close')];
      if(has('go-west'))return [at('Along the pass','go-west go-stone go-east'),at('In town','go-shop go-school go-lamp'),at('The trail','next people years'),nav()];
      if(has('sleep'))return [at('At the lodge','sleep wait album'),at('At the market','cloth goods market'),at('Back outside','walk menu close')];
      if(has('visit-0'))return [at('On the hill',/^visit-/),at('The village','post wait map'),nav()];
      if(has('order-0'))return [at('Open orders',/^order-/),at('Follow up','market years'),nav()];
    }
    if(kind==='life-dawn'&&has('to-wood'))return [
      at('Look & listen','glass light call'),g('Follow the trail',[at('Out the back door','to-porch to-wood to-bridge'),at('Beyond the reeds','to-reed to-hide'),at('Up the hill','to-hill to-orchard')]),
      at('Share the walk','company album'),at('Back outside','walk present')];
    if(kind==='life-nc'&&has('mei'))return [...take('next walk'),at('In the house','mei ramya paper book'),
      g('Out after dark',[at('Through the glass','frame glass scale'),at('Across the fields','patch road breath landing')]),nav()];
    if(kind==='life-skysea'&&has('to-port'))return [at('Nearby waters','to-port to-animal to-boat'),at('Farther out','to-bottle to-shell to-watch'),at('Chart table','atlas cup book log'),at('At the helm','home sail')];
    if(kind==='life-reach'&&has('dock'))return [at('Ferry & square','dock tram loft square'),at('Music & print','song hall press'),at('Under the stars','orchard summit clock')];
    if(kind==='life-on-three'){
      if(has('manual')&&has('move'))return [...take('move'),at('Practice & tips','pass manual ledger'),
        at('Truck & lift','yard car chairs')];
      if(has('help')&&has('doors'))return [at('Try a puzzle',/^test\d+$/),...take('help'),at('Other landings','prev next doors home')];
      if(has('floor0')||has('winch0')||has('log0')){
        const floor=prefix=>new RegExp('^(floor|winch|log)['+prefix+']$');
        return [g('Choose a floor',[at('Street to glass · 1–3',floor('012')),at('The platforms · 4–6',floor('345')),at('At the top · 7–8',floor('67'))]),
          at('Around the lift','flat winch rack chairs'),at('At the gate','car pass home leave')];
      }
      if(has('rest')&&has('erase'))return [at('Edit the tune','rest erase undo clear'),at('Listen','play stop duet sound'),at('Sheet music & exit','earlier later music back')];
      if(has('crossing0'))return [at('First turns','crossing0 crossing1 crossing2'),at('Last turns','crossing3 crossing4'),at('At the lift','doors pass home leave')];
    }
    if(kind==='life-midnight'){
      if(has('item0'))return [at('Drinks','item0 item1 item4 item5'),at('Food & stationery','item2 item3 item6 item7'),at('Shift & hours','slots guide leave')];
      if(has('routes'))return [...take('start'),at('Inside the store','store window bin'),...take('routes leave')];
    }
    if(kind==='life-paw'&&(has('pair-0')||has('chapter-0')))return [
      at('Opening · 1–3',/^(pair|chapter)-[0-2]$/),at('Middle · 4–6',/^(pair|chapter)-[3-5]$/),
      at('Finale · 7–8',/^(pair|chapter)-[6-7]$/),at('At the desk','programme trials desk')];
    if(has('slot1'))return [at('Local copies','slot1 slot2 slot3 undo'),...take('transfer'),at('Letters & keepsakes','file paper'),nav()];
    if(has('keep-place'))return [at('Catch up','bowl traces'),at('Keep a memory','remember keep-place '),at('Letters','letters on-time'),at('The high shelf','shelf back')];
    if(has('strip0')&&has('make'))return [at('Open the case',/^strip/),...take('make'),at('Outside','garden people')];
    if(has('q0')&&has('folder'))return [at('Ask Jing','q0 q1 q2'),at('The reading room','paw library folder'),at('Outside','meet leave')];
    if(has('cloth')&&has('scraps'))return [at('Make a cloth','studio draw solo'),at('On the loom','orders cloth scraps'),at('Elsewhere','school stay')];
    if(has('side0')&&has('future'))return [at('Four lights',/^side/),at('The story','future ride letters'),at('Back','years later-present')];
    if(has('jason')&&has('susie'))return [list('Downstairs','jason mei ramya'),...take('luna'),list('Across the lane','mark susie')];
    if(has('person-gage'))return [list('By the spokes','person-gage person-campbell'),list('Oven & last stop','person-oona person-ike person-clem'),...take('invite done')];
    if(has('age28')&&has('age3'))return [at('Little years','age3 age5 age8'),at('Later years','age15 age28'),nav()];
    if(has('future')&&has('ride')&&has('letters'))return [at('Four lights','future ride letters'),nav()];
  }
  const items=plan();
  if(!items)return null;
  const tail=[...left];
  return tail.length?[...items,g('Also here',tail)]:items;
};

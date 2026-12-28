"""Test the same invitation and redemption UI against a simulated relay.
No SMS or network messages are sent by this test."""
from pathlib import Path
import importlib.util, os
from playwright.sync_api import sync_playwright
spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec);spec.loader.exec_module(farm)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    p,errors=farm.household(b,23,40)
    p.evaluate("""()=>{window.mockPhone='+12025550101';window.mockRows=[];
      Inbox.houseRequest=async (op,data={})=>{
        if(op==='status')return {phone:mockPhone};
        if(op==='send'){mockRows.push({from:mockPhone,to:data.peer,body:data.body});return {};}
        if(op==='thread')return {messages:mockRows.filter(m=>m.from===data.peer&&m.to===mockPhone),nextBefore:null};
        throw Error(op)
      };
      state.members.find(x=>x.id==='mei').phone='+12025550102';
    }""")
    assert p.evaluate("FarmKeys.guestHours()") is False
    p.evaluate("FarmDay.visit()")
    p.evaluate("FarmGame.walkTo({kind:'door',id:'home'})")
    p.clock.run_for(3000)
    assert farm.data(p)['scene']=='outside'
    grant=p.evaluate("FarmKeys.issue(state.members.find(x=>x.id==='mei'))")
    assert grant['role']=='mei' and len(grant['token'])==32
    assert grant['token'] not in p.evaluate('mockRows[0].body')
    assert p.evaluate("""async g=>{try{await FarmKeys.redeem(g.sender,g.token);return false}catch{return true}}""",grant)
    p.evaluate("mockPhone='+12025550102'")
    assert p.evaluate("""async g=>{try{await FarmKeys.redeem(g.sender,'00000000000000000000000000000000');return false}catch{return true}}""",grant)
    assert p.evaluate("""g=>FarmKeys.redeem(g.sender,g.token)""",grant)['role']=='mei'
    p.evaluate("FarmDay.visit()")
    farm.walk(p,'door','home','rabbit')
    assert farm.data(p)['role']=='mei'
    assert 'visit:mei' not in farm.actors(p)
    assert p.evaluate("JSON.parse(localStorage.getItem('ancestral.farm.house-key.v1')).role")=='mei'
    assert not errors,errors
    b.close()
    print('PASS guest hours, private SMS proof, recipient binding, persistent key, nighttime household entry')

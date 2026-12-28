"""Exercise the in-flight purchase UI with a simulated Stripe handoff only."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal
import os,runpy
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(b):
    p,errors=farm['household'](b,10,12)
    p.set_default_timeout(3600)
    p.context.set_offline(True)
    ev=p.evaluate
    ev("""()=>{
      window.opened=[];
      window.PorchNative={checkout:url=>opened.push(url)};
      window.wallet={enabled:false,pass:false,nap:false};
      window.ops=[];
      FarmTogether.transport=async d=>{
        if(!d.air||d.key.length!==64||d.id.length!==32)throw Error('bad wallet');
        ops.push(d.op);
        if(d.op==='air-create'){
          wallet.pending=d.product;
          wallet.checkout='https://checkout.stripe.com/c/pay/simulated#sample';
        }
        if(d.op==='air-cancel')wallet.pending=null;
        if(d.op==='air-use'&&wallet.nap){wallet.nap=false;wallet.used=true;}
        return {code:200,body:{...wallet}};
      };
    }""")
    def tap(k):
        loc=p.locator('[data-choice="'+k+'"]')
        reveal(p,loc)
        loc.tap()
        p.clock.run_for(180)
        assert not errors,errors
    def board(id):
        ev("""id=>{
            FarmTowns.arrive('seattle');
            const now=Date.now();
            FarmLife.merge({activeFlight:{date:'2026-12-14',family:false,
              flightId:id.repeat(32),from:'seattle',to:'london',
              via:'',hours:10,startedAt:now,endsAt:now+600000}});
            FarmFlights.resume();
        }""",id)
        p.clock.run_for(110)
    board('a')
    tap('upgrades')
    assert 'shop is closed' in p.locator('#modal').inner_text()
    assert not p.locator('[data-choice=air-create]').count()
    ev("wallet.enabled=true")
    tap('air-refresh')
    tap('air-nap')
    assert ev('opened.length')==0
    tap('air-create')
    assert ev("opened.length===0 && FarmAirPass.pending()")
    ev("wallet.checkout='https://example.invalid/c/pay/bad'")
    tap('air-check')
    tap('air-pay')
    assert ev('opened.length')==0
    ev("wallet.checkout='https://checkout.stripe.com/c/pay/example#mock'")
    tap('air-check')
    tap('air-pay')
    assert ev('opened.length')==1
    ev("Object.assign(wallet,{nap:true,pending:null,checkout:null});window.dispatchEvent(new Event('focus'))")
    p.clock.run_for(260)
    # Leaving the shop open past arrival must preserve the paid nap.
    p.clock.fast_forward(600001)
    tap('air-use')
    assert ev("wallet.nap && !ops.includes('air-use') && FarmTowns.key==='london'")
    board('d')
    tap('upgrades')
    tap('air-use')
    assert ev("!FarmAirPass.pending() && ops.filter(k=>k==='air-use').length===1")
    p.clock.run_for(1800)
    assert ev("FarmTowns.key==='london'&&!FarmLife.get('activeFlight')")
    ev('wallet.used=false')
    board('b')
    tap('upgrades')
    tap('air-pass')
    tap('air-create')
    tap('air-cancel')
    assert not ev('FarmAirPass.premium()')
    tap('air-pass')
    tap('air-create')
    ev('Object.assign(wallet,{pass:true,pending:null})')
    tap('air-check')
    assert ev('FarmAirPass.premium()')
    tap('air-code')
    secret=p.locator('textarea').input_value()
    assert len(secret)==64 and not ev("s=>JSON.stringify(state).includes(s)",secret)
    tap('air-wallet')
    tap('air-skip')
    assert ev("FarmTowns.key==='london'&&!FarmLife.get('activeFlight')")
    board('c')
    tap('skip-flight')
    assert ev("FarmTowns.key==='london'&&!FarmLife.get('activeFlight')")
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium')) as b:run(b)
    print('PASS simulated checkout, disabled shop, rejected redirect, nap, cancellation, pass and private recovery code')

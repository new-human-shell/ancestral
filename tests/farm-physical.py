"""Exercise both phone bridges, with no hardware, network or real alarm."""
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
import os
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def run(browser):
    p, errors = farm["household"](browser, 12, 0, day=28)
    p.set_default_timeout(3000)
    p.context.set_offline(True)
    requests = []

    def weather(route):
        r = route.request
        url = urlsplit(r.url)
        args = parse_qs(url.query)
        requests.append((url.hostname, url.path, args, r.headers))
        if url.path == '/v1/search':
            result = {'results': [
                {'name': 'Wilmington', 'admin1': 'Delaware', 'country_code': 'US',
                 'latitude': 39.744, 'longitude': -75.549},
                {'name': 'Wilmington', 'admin1': 'North Carolina', 'country_code': 'US',
                 'latitude': 34.22451, 'longitude': -77.94546}
            ] if args['name'] == ['Wilmington'] else []}
        else:
            result = {'current': {'temperature_2m': 16, 'wind_speed_10m': 5, 'weather_code': 1},
                      'daily': {'temperature_2m_max': [18], 'temperature_2m_min': [7]}}
        route.fulfill(json=result, headers={'access-control-allow-origin': '*'})

    p.route('https://*.open-meteo.com/**', weather)
    ev = p.evaluate
    ev("""()=>{
      window.logs=[];window.locations=0;
      Object.defineProperty(navigator,'geolocation',{value:{
        getCurrentPosition:yes=>{locations++;yes({coords:{latitude:40.713923,longitude:-74.003912}});}
      }});
      const raw=window.fetch;
      window.fetch=(url,options)=>{
        logs.push([options.credentials,options.referrerPolicy,options.redirect,options.cache]);
        return raw(url,options);
      };
      FarmYahweh.open();
    }""")

    def tap(key):
        p.locator(f'[data-yh="{key}"]').tap()
        p.clock.run_for(75)
        assert not errors, errors

    def files(name, mime, data):
        with p.expect_file_chooser() as chooser:
            tap('pick')
        chooser.value.set_files({'name': name, 'mimeType': mime, 'buffer': data})
        p.locator('.yh-title').filter(has_text=name).wait_for()
        p.clock.run_for(75)
        assert not p.locator("input[type=file]:not(#backup-file)").count()

    tap('health')
    tap('real')
    tap('read')
    assert 'by hand' in p.locator('.yh-error').inner_text()
    tap('home')
    tap('weather')
    tap('real')
    assert not ev('locations') and not requests
    report = ev("FarmPhysical.weather({here:true})")
    assert report['lat'] == 40.71 and report['lon'] == -74 and report['temp'] == 16
    assert ev('locations') == 1
    assert requests[0][:2] == ('api.open-meteo.com', '/v1/forecast')
    assert requests[0][2]['latitude'] == ['40.71'] and requests[0][2]['longitude'] == ['-74']
    report = ev("FarmPhysical.weather({place:'Wilmington, NC'})")
    assert report['name'] == 'Wilmington, North Carolina, US' and report['high'] == 18
    assert requests[1][:2] == ('geocoding-api.open-meteo.com', '/v1/search')
    assert requests[2][2]['latitude'] == ['34.22'] and requests[2][2]['longitude'] == ['-77.95']
    assert ev("FarmPhysical.weather({lat:0,lon:0,name:'Local name'})")['name'] == 'Local name'
    assert 'name' not in requests[3][2]
    assert 'No match' in ev("FarmPhysical.weather({place:'Neverland'}).catch(e=>e.message)")
    assert 'location' in ev("FarmPhysical.weather({lat:95,lon:0}).catch(e=>e.message)")
    assert len(requests) == 5 and not any('referer' in r[3] or 'cookie' in r[3] for r in requests)
    assert all(row == ['omit', 'no-referrer', 'error', 'no-store'] for row in ev('logs'))

    tap('home')
    tap('alarm')
    tap('real')
    assert 'Keep' in p.locator('#modal').inner_text() or 'Leave it open' in p.locator('#modal').inner_text()
    p.locator('[name=hour]').fill('12')
    p.locator('[name=minute]').fill('1')
    p.locator('[name=label]').fill('Lunch <em>break</em>')
    tap('set')
    alarm, = ev("FarmPhysical.browserAlarms()")
    tap('cancel-' + str(alarm['id']))
    assert not ev("FarmPhysical.browserAlarms()")
    ev("FarmPhysical.alarm(721,'Lunch <em>break</em>')")
    tap('home')
    tap('files')
    tap('real')
    files('note.txt', 'text/plain', b'<b>private text</b>')
    assert '<b>private text</b>' in p.locator('#modal').inner_text() and not p.locator('.yh-paper b').count()
    files('big.txt', 'text/plain', b'z' * 65537)
    assert 'No text preview' in p.locator('#modal').inner_text()
    assert 'private text' not in ev('JSON.stringify(localStorage)')
    p.clock.fast_forward(60000)
    p.clock.run_for(100)
    assert 'Lunch <em>break</em>' in p.locator('.yh-alert').inner_text()
    assert not p.locator('.yh-alert em').count()
    p.locator('.yh-alert button').tap()
    assert not p.locator('.yh-alert').count() and not ev("FarmPhysical.browserAlarms()")
    assert p.locator('[data-yh=pick]').is_visible()
    ev("FarmPhysical.alarm(720,'Tomorrow')")
    assert ev("new Date(FarmPhysical.browserAlarms()[0].at).getUTCDate()") == 29
    ev("FarmPhysical.cancel(FarmPhysical.browserAlarms()[0].id)")
    assert 'valid time' in ev("FarmPhysical.alarm(1440,'Bad').catch(e=>e.message)")

    # Android happens to reply asynchronously, iOS may reply before dispatch returns.
    ev("""()=>{
        window.pending=[];
        AncestralNative.physical=(id,k,args)=>pending.push([id,k,JSON.parse(args)]);
        window.a=FarmPhysical.health();
        window.b=FarmPhysical.alarm(317,'Walk');
        window.c=FarmPhysical.files();
        window.d=FarmPhysical.weather({here:true});
      }""")
    assert ev("pending.every(([id])=>/^[a-z0-9]{6,40}$/.test(id))")
    assert ev("new Set(pending.map(row=>row[0])).size") == 4
    assert ev("pending.map(([id,k,args])=>[k,args])") == [
        ['health', {}], ['alarm', {'minutes': 317, 'label': 'Walk'}], ['files', {}], ['location', {}]]
    ev("""()=>{
        FarmPhysical.reply('unrelated',{error:'Ignore me'});
        FarmPhysical.reply(pending[2][0],{name:'Android.txt',size:3,type:'text/plain',text:'abc'});
        FarmPhysical.reply(pending[1][0],JSON.stringify({message:'Confirm in Clock'}));
        FarmPhysical.reply(pending[0][0],{steps:99,sleepMinutes:null});
        FarmPhysical.reply(pending[0][0],{error:'Already resolved'});
        FarmPhysical.reply(pending[3][0],{latitude:35.111,longitude:38.1234});
      }""")
    assert ev("window.a") == {'steps': 99, 'sleepMinutes': None}
    assert ev("window.b") == {'message': 'Confirm in Clock'}
    assert ev("window.c")['text'] == 'abc'
    assert ev("window.d")['lat'] == 35.11 and ev('locations') == 1
    assert len(requests) == 6 and requests[-1][2]['longitude'] == ['38.12']
    ev("""()=>{
        AncestralNative.ios=true;
        AncestralNative.physical=id=>FarmPhysical.reply(id,{error:'Permission denied'});
      }""")
    assert ev("FarmPhysical.health().catch(e=>e.message)") == 'Permission denied'
    files('ios.txt', 'text/plain', b'Here on iOS')
    assert 'Here on iOS' in p.locator('#modal').inner_text()
    ev("""()=>{
        AncestralNative.physical=()=>{};
        window.timeoutTest=FarmPhysical.alarm(3,'test').catch(e=>e.message);
        window.fetch=(url,opts)=>new Promise((ok,fail)=>opts.signal.onabort=()=>fail(Error()));
        window.forecastTimeout=FarmPhysical.weather({lat:1,lon:2}).catch(e=>e.message);
      }""")
    p.clock.fast_forward(121000)
    assert 'did not respond' in ev('timeoutTest') and 'unavailable' in ev('forecastTimeout')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None) as browser:
            run(browser)
    print('PASS offline physical bridges, alarms, private file reads and rounded, consent-based weather')

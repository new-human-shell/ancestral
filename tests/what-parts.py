"""Round-trip a video through FarmTogether.what and a local native bridge."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

family=runpy.run_path(str(Path(__file__).with_name('farm-family-cache.py')))


def run(browser):
    p,errors=family['farm']['household'](browser,14,0)
    p.add_init_script(family['fixture'])
    p.reload()
    p.context.set_offline(True)
    p.clock.run_for(200)
    ev=p.evaluate
    assert ev('join',['mei','1','a'])
    p.clock.resume()
    ev("""()=>{
      const relay=PorchNative.request;
      window.requests=[];window.saved=[];window.finished=[];window.replies=[];
      window.clip='data:video/mp4;base64,'+'abcD'.repeat(41000)+'EFGh'.repeat(75000);
      window.poster='data:image/jpeg;base64,'+'A'.repeat(40200);
      window.packet={room:'chat',nonce:'e'.repeat(24),body:'好'.repeat(4096),media:clip,poster};
      window.address={room:'chat',message:14};
      PorchNative.request=(token,raw)=>{
        const q=JSON.parse(raw);
        if(!['what-media','what-send'].includes(q.op))return relay(token,raw);
        requests.push(q);
        const reply=(body,code=200)=>porchResult(token,code,body);
        if(q.op==='what-send'){
          if(q.part===undefined){
            finished.push({packet:q,accepted:replies.length});
            return reply({room:'chat',id:14});
          }
          if(q.part===1 && window.failPart)return reply({error:'Interrupted'},503);
          saved[q.part]=q.media;
          // Finish several later slices before the first response.
          return setTimeout(()=>{replies.push(q.part);reply({ok:true});},q.part===0?80:2);
        }
        if(q.preview)return reply({content:poster});
        const part=q.part??0;
        setTimeout(()=>reply({content:saved[part],parts:saved.length,
          part:window.badPart&&part===2?1:part}),part===1?50:1);
      };
    }""")
    assert ev("FarmTogether.what('what-send',packet)")==dict(room='chat',id=14)
    assert ev("""saved.length===4 && saved.join('')===clip && replies[0]!==0 &&
      requests.length===5 && requests.every(q=>q.nonce===packet.nonce && q.room==='chat' &&
      q.accountId==='1'.repeat(32) && q.parts===4 && !q.poster &&
      new TextEncoder().encode(JSON.stringify(q)).length<=180224) &&
      finished.length===1 && finished[0].accepted===4 && finished[0].packet.media===poster""")
    assert ev("""async()=>{
      requests.length=0;
      const still=await FarmTogether.what('what-media',{...address,preview:true});
      return still.content===poster && requests.length===1 && requests[0].preview;
    }""")
    assert ev("""async()=>{
      requests.length=0;
      const file=await FarmTogether.what('what-media',address);
      return file.content===clip && requests.length===4 && requests.every(q=>q.message===14 && !q.preview);
    }""")
    # A duplicate reply cannot be spliced in for a missing part. A failed
    # upload must never send a final message, even if other replies arrive.
    assert ev("""async()=>{
      window.badPart=true;
      try{await FarmTogether.what('what-media',address);return false;}catch{}
      window.failPart=true;
      try{await FarmTogether.what('what-send',{...packet,nonce:'b'.repeat(24)});return false;}
      catch(e){return e.code===503;}
    }""")
    p.wait_for_timeout(120)
    assert ev('finished.length===1')
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium')) as browser:
            run(browser)
    print('PASS What? multipart upload, poster, out-of-order playback and failed transfers')

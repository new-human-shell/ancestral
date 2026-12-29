/* Reader for the two trusted, bundled, stored ZIP publications. Resolve the
   OPF spine, images and footnotes locally even on file:// WebViews. */
'use strict';
window.FarmWeEpub=(()=>{
  const parsed=new Map();
  function publication(parts){
    const raw=parts.map(s=>atob(s)).join('');
    const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)),view=new DataView(bytes.buffer);
    const word=i=>view.getUint16(i,true),long=i=>view.getUint32(i,true);
    const files=new Map(),decoder=new TextDecoder();
    for(let i=0;long(i)===0x04034b50;){
      if(word(i+8)!==0||word(i+6)&8)throw Error('Expected a stored EPUB entry');
      const end=i+30+word(i+26),start=end+word(i+28);
      files.set(raw.slice(i+30,end),[start,start+long(i+18)]);
      i=start+long(i+18);
    }
    const resolve=(base,rel)=>new URL(rel,'https://book.invalid/'+base).pathname.slice(1);
    const xml=path=>{
      const range=files.get(path);
      if(!range)throw Error('Missing book section '+path);
      const doc=new DOMParser().parseFromString(decoder.decode(bytes.subarray(...range)),'application/xml');
      if(doc.querySelector('parsererror'))throw Error('Unreadable book section '+path);
      return doc;
    };
    const path=xml('META-INF/container.xml').querySelector('rootfile').getAttribute('full-path');
    const opf=xml(path),items=new Map([...opf.querySelectorAll('manifest item')].map(el=>
      [el.id,resolve(path,el.getAttribute('href'))]));
    const pages=[...opf.querySelectorAll('spine itemref')].map(el=>{
      const file=items.get(el.getAttribute('idref')),doc=xml(file);
      for(const img of doc.querySelectorAll('img')){
        const src=resolve(file,img.getAttribute('src')),range=files.get(src);
        img.setAttribute('src','data:image/png;base64,'+(WePlates[src]||btoa(raw.slice(...range))));
      }
      return doc;
    });
    return pages;
  }
  function render(doc,container,verse=false){
    const clone=container.cloneNode(true);
    clone.querySelectorAll('aside,h1,.verse-reference').forEach(el=>el.remove());
    // Give each footnote a local target. Publisher note numbers span both chapters.
    const notes=[];
    clone.querySelectorAll('a.footnote-ref').forEach(link=>{
      const note=doc.getElementById(link.getAttribute('href').slice(1))?.cloneNode(true);
      if(!note)return;
      note.querySelectorAll('.footnote-back').forEach(b=>b.remove());
      const number=notes.push(note.innerHTML.replace(/^(\s*<p>)\.\s*/,'$1'));
      const tag=document.createElement('sup');
      tag.innerHTML='<button data-read="note" type="button" data-note="'+number+'" aria-label="Read note '+number+'">'+number+'</button>';
      link.replaceWith(tag);
    });
    clone.querySelectorAll('a').forEach(el=>{
      // Never navigate the WebView to an EPUB filename.
      const id=el.getAttribute('href')?.split('#')[1];
      if(id&&el.closest('.contents-list')){
        const link=document.createElement('button');
        link.type='button';
        link.dataset.read='section';
        link.dataset.section=id;
        link.textContent=el.textContent;
        el.replaceWith(link);
      }else el.replaceWith(...el.childNodes);
    });
    if(!verse){
      // The game's CSP blocks inline weights. Preserve the publisher's emphasis.
      clone.querySelectorAll('[style]').forEach(el=>{
        if(el.style.fontWeight==='700')el.classList.add('w-strong');
        if(el.style.fontWeight==='400')el.classList.add('w-regular');
        el.removeAttribute('style');
      });
      // Several archaic fonts encode glyphs in Latin slots. Use the publisher's
      // actual rendered alphabets without distributing the font programs.
      clone.querySelectorAll('.legend-label [lang=he]').forEach(el=>{
        const name=[...el.classList].find(c=>Object.hasOwn(WeSpecimens,c));
        const img=document.createElement('img');
        img.className='wr-specimen';
        img.alt=el.getAttribute('aria-label')||(/[א-ת]/.test(el.textContent)?el.textContent:'אבגדהוזחטיכלמנסעפצקרשת');
        img.lang='he';
        img.src=WeSpecimens[name];
        el.replaceWith(img);
      });
    }
    clone.querySelectorAll('.legend-entry,.translation-quote p').forEach(el=>el.setAttribute('data-mark',''));
    clone.querySelector('.verse-translation')?.classList.add('wr-en');
    clone.querySelector('.verse-commentary')?.classList.add('wr-comment');
    const head=verse?'<h4>'+container.querySelector('.verse-reference').textContent.trim()+'</h4>':'';
    return '<section data-mark class="'+(verse?'wr-verse':'wr-front')+'">'+head+clone.innerHTML+
      (notes.length?'<details><summary>'+notes.length+(notes.length===1?' note':' notes')+'</summary><ol>'+
       notes.map(s=>'<li tabindex="-1">'+s+'<button type="button" data-read="return" aria-label="Back to text">↩</button></li>').join('')+
       '</ol></details>':'')+'</section>';
  }
  function load(key,parts){
    if(parsed.has(key))return parsed.get(key);
    const docs=publication(parts),book=docs.find(d=>d.querySelector('.book-title .verse'));
    // The navigation document is EPUB metadata. The printed contents and
    // all ten opening pages are in the spine as individual XHTML sections.
    const front=[];
    for(const doc of docs){
      if(doc===book)break;
      const section=doc.querySelector('body > section.level1');
      if(!section)continue;
      const title=section.querySelector('.wtn-title-page'),h1=section.querySelector('h1');
      const image=section.querySelector('img');
      front.push({
        id:section.id,
        title:title?'Title page':h1.textContent.trim(),
        heading:!title&&!h1.classList.contains('visually-hidden'),
        image:image&&{src:image.getAttribute('src'),alt:image.getAttribute('alt')},
        notice:!!section.querySelector('.publication-notice'),
        html:image?'':render(doc,section)
      });
    }
    const chapters=[...book.querySelectorAll('section.chapter-title')].map(el=>({
      id:el.id,title:el.querySelector('h2').textContent.trim(),heading:true,
      html:[...el.querySelectorAll('.verse')].map(v=>render(book,v,true)).join('')
    }));
    const result={front,chapters};
    parsed.set(key,result);
    return result;
  }
  return {load};
})();

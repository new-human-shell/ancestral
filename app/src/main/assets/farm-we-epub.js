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
    clone.querySelectorAll('aside,h1,h2,.verse-reference').forEach(el=>el.remove());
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
    clone.querySelectorAll('a').forEach(el=>el.replaceWith(...el.childNodes));
    clone.querySelectorAll('.legend-script[aria-label]').forEach(el=>el.textContent=el.getAttribute('aria-label'));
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
    const docs=publication(parts),section=id=>docs.find(d=>d.getElementById(id));
    const book=docs.find(d=>d.querySelector('.book-title .verse'));
    const chapters=[...book.querySelectorAll('section.chapter-title')].map(el=>({
      title:el.querySelector('h2').textContent.trim(),
      html:[...el.querySelectorAll('.verse')].map(v=>render(book,v,true)).join('')
    }));
    const front=id=>{const d=section(id);return render(d,d.getElementById(id));};
    const plates=sel=>docs.flatMap(d=>[...d.querySelectorAll(sel+' img')].map(i=>i.getAttribute('src')));
    const result={chapters,front,alphabet:plates('.alphabet-history-page'),notices:plates('.publication-notice')};
    parsed.set(key,result);
    return result;
  }
  return {load};
})();

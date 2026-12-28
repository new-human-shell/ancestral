/* Real phone fields only. Compare destinations in international format.
   A short code, sender ID, extension or uncertain local number stays intact. */
'use strict';
window.FarmPhoneNumbers=(()=>{
  function decimal(c){
    // Unicode decimal digits occur in contiguous groups of ten.
    const cp=c.codePointAt(0);
    let start=cp;
    while(start>0&&/\p{Decimal_Number}/u.test(String.fromCodePoint(start-1)))start--;
    return String((cp-start)%10);
  }
  function canonical(value){
    if(typeof value!=='string'&&!Number.isSafeInteger(value))return '';
    let s=String(value).trim();
    if(!s||s.length>128)return '';
    s=s.replace(/^tel:\s*/i,'').replace(/[＋]/g,'+')
      .replace(/[（]/g,'(').replace(/[）]/g,')')
      .replace(/\p{Decimal_Number}/gu,c=>c<='9'?c:decimal(c))
      .replace(/[\s.．\p{Dash_Punctuation}\u2212\u200b\u200e\u200f\u2066-\u2069]/gu,'')
      .replace(/^(?:00|011)(?=[1-9])/,'+')
      // Optional national trunk prefix in common international spellings.
      // Do not strip Italy's significant leading zero or an unmarked zero.
      .replace(/^(\+(?:27|31|33|41|44|49|61|64|81|82|86|91))\(0\)/,'$1')
      .replace(/[()]/g,'');
    if(/^\+[1-9]\d{6,14}$/.test(s))return s;
    if(/^1\d{10}$/.test(s))return '+'+s;
    if(/^[2-9]\d{9}$/.test(s))return '+1'+s;
    return '';
  }
  function normalize(value){
    return canonical(value)||(typeof value==='string'?value.trim():Number.isSafeInteger(value)?String(value):'');
  }
  // Leave the caret alone while typing. Also normalize when saving since
  // Enter, pickers, paste and imported backups may all bypass focus changes.
  document.addEventListener('focusout',e=>{
    const el=e.target;
    if(el.matches?.('input[type="tel"]')&&!el.readOnly)el.value=normalize(el.value);
  });
  return {canonical,normalize};
})();

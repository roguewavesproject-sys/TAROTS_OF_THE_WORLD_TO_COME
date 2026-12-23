/* Rogue Waves — bilingual interface. Italian remains the default. */
(function(){
  var key='rw-language', lang='it', dictionary={}, englishDeckTitle='Tarots of the World to come';
  try { if(localStorage.getItem(key)==='en') lang='en'; } catch(e){}
  var originalTitle=document.title;
  var titleMeta=document.querySelector('meta[name="rw-title-en"]');
  var strings=Array.from(document.querySelectorAll('[data-en]')).map(function(el){return {el:el,it:el.textContent,en:el.getAttribute('data-en')};});
  var attributes=[];
  ['aria-label','alt'].forEach(function(attr){
    document.querySelectorAll('[data-en-'+attr+']').forEach(function(el){attributes.push({el:el,attr:attr,it:el.getAttribute(attr),en:el.getAttribute('data-en-'+attr)});});
  });
  function t(it,en){return lang==='en'?en:it;}
  function syncSound(){
    var btn=document.getElementById('soundToggle');
    if(!btn)return;
    var current=btn.textContent.trim();
    var match=current.match(/^(Suono|Sound|Audio)\s*:\s*(on|off|attivo|disattivo)$/i);
    if(!match)return;
    var on=/^(on|attivo)$/i.test(match[2]);
    var next=t('Suono: ','Sound: ')+(on?'on':'off');
    if(current!==next)btn.textContent=next;
  }
  function apply(){
    document.documentElement.lang=lang;
    strings.forEach(function(s){s.el.textContent=t(s.it,s.en);});
    attributes.forEach(function(s){s.el.setAttribute(s.attr,t(s.it,s.en));});
    document.querySelectorAll('.rw-language button').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-lang')===lang));});
    document.title=t(originalTitle,titleMeta?titleMeta.content:originalTitle);
    syncSound();
  }
  function setLang(value){
    if(value!=='it' && value!=='en')return;
    if(lang===value)return;
    lang=value;
    try{localStorage.setItem(key,lang);}catch(e){}
    apply();
    document.dispatchEvent(new Event('rw-language-change'));
  }
  document.querySelectorAll('.rw-language button').forEach(function(b){b.addEventListener('click',function(){setLang(b.getAttribute('data-lang'));});});
  var btn=document.getElementById('soundToggle');
  if(btn && window.MutationObserver)new MutationObserver(syncSound).observe(btn,{childList:true,characterData:true,subtree:true});
  var loading=null;
  function loadEnglish(){
    if(!loading)loading=fetch('./deck.en.json').then(function(r){if(!r.ok)throw Error('English deck unavailable');return r.json();}).then(function(data){
      englishDeckTitle=data.deck_name||englishDeckTitle;
      data.cards.forEach(function(c){dictionary[c.id]=c;});
      return true;
    }).catch(function(){return false;});
    return loading;
  }
  window.RW={
    t:t,
    lang:function(){return lang;},
    loadEnglish:loadEnglish,
    deckTitle:function(it){return t(it,englishDeckTitle);},
    card:function(c){
      var translated=lang==='en'?dictionary[c.id]:null;
      if(!translated)return c;
      return Object.assign({},c,{name:translated.name||c.name,description:translated.description||c.description,upright:translated.upright||c.upright,reversed:translated.reversed||c.reversed});
    }
  };
  apply();
})();

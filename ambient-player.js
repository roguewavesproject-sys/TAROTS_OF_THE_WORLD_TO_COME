(() => {
 const button = document.getElementById('soundToggle');
 const audio = new Audio('./assets/ambient.mp3');
 audio.loop = true; audio.preload = 'auto'; audio.volume = 0;
 const key = 'rogue-waves-ambient';
 let wanted = false, position = 0, timer, generation = 0;
 try { const saved = JSON.parse(sessionStorage.getItem(key) || '{}'); wanted = !!saved.on; position = Number(saved.time) || 0; } catch (_) {}
 function save(){try {sessionStorage.setItem(key, JSON.stringify({on:wanted,time:audio.readyState ? audio.currentTime : position}));} catch (_) {}}
 function paint(){const playing = wanted && !audio.paused; button.textContent = playing ? 'Suono: on' : wanted ? 'Suono: riprendi' : 'Suono: off'; button.classList.toggle('active',playing); button.setAttribute('aria-pressed',String(playing));}
 function fade(target, duration, done){clearInterval(timer);const start=audio.volume;let step=0;timer=setInterval(()=>{audio.volume=Math.max(0,Math.min(1,start+(target-start)*++step/40));if(step>=40){clearInterval(timer);if(done)done();}},duration/40);}
 audio.addEventListener('loadedmetadata',()=>{if(position>0 && Number.isFinite(audio.duration))audio.currentTime=position%audio.duration;},{once:true});
 async function start(){const token=++generation;wanted=true;clearInterval(timer);save();try{await audio.play();if(token!==generation)return;fade(.24,2500);}catch(_){}paint();}
 button.addEventListener('click',()=>{if(!wanted || audio.paused){start();}else{++generation;wanted=false;save();paint();fade(0,2200,()=>{audio.pause();audio.currentTime=0;position=0;save();});}});
 audio.addEventListener('playing',paint);audio.addEventListener('pause',paint);
 window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
 document.addEventListener('click',e=>{if(e.target.closest('a[href]'))save();},true);
 window.addEventListener('pageshow',e=>{if(e.persisted){try{const saved=JSON.parse(sessionStorage.getItem(key)||'{}');wanted=!!saved.on;position=Number(saved.time)||0;if(audio.readyState)audio.currentTime=position;}catch(_){}if(wanted)start();else{audio.pause();paint();}}});
 paint();if(wanted)start();
})();

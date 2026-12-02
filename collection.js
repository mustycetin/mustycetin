/* Shared behavior for the Creacet collection and Cat Stack Sort pilot. No dependencies. */
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  let language = ['tr', 'en'].includes(read('creacet-language')) ? read('creacet-language') : (navigator.language || '').toLowerCase().startsWith('tr') ? 'tr' : 'en';
  let paused = read('creacet-motion') ? read('creacet-motion') === 'paused' : motion.matches;
  const video = document.querySelector('.brand-film video');
  function motionText() {
    const control = document.querySelector('[data-motion]');
    const label = language === 'tr' ? (paused ? 'Hareketi aç' : 'Hareketi durdur') : (paused ? 'Play motion' : 'Pause motion');
    control.textContent = label;
    control.setAttribute('aria-pressed', String(paused));
    control.setAttribute('aria-label', label);
  }
  function setLanguage(lang, persist = false) {
    language = lang;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-en][data-tr]').forEach(el => { el.textContent = el.dataset[lang]; });
    document.querySelectorAll('[data-alt-en]').forEach(el => { el.alt = lang === 'tr' ? el.dataset.altTr : el.dataset.altEn; });
    document.querySelectorAll('[data-label-en]').forEach(el => { el.setAttribute('aria-label', lang === 'tr' ? el.dataset.labelTr : el.dataset.labelEn); });
    document.querySelectorAll('[data-lang]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.lang === lang)));
    document.querySelectorAll('img[data-shot-tr]').forEach(el => { el.src = lang === 'tr' ? el.dataset.shotTr : el.dataset.shotEn; });
    motionText();
    if (persist) write('creacet-language', lang);
  }
  document.querySelectorAll('[data-lang]').forEach(el => el.addEventListener('click', () => setLanguage(el.dataset.lang, true)));
  setLanguage(language);
  const ua = navigator.userAgent;
  const device = /Android/i.test(ua) ? 'android' : /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : 'desktop';
  document.documentElement.dataset.device = device;
  if (device === 'android') document.querySelectorAll('[data-direct-android]').forEach(a => { a.href = a.dataset.directAndroid; });
  if (device !== 'desktop') document.querySelectorAll('[data-stores]').forEach(group => {
    const preferred = group.querySelector(`[data-platform="${device}"]`);
    if (preferred) {
      group.prepend(preferred);
      group.querySelectorAll('.button').forEach(a => { a.classList.toggle('dark', a === preferred); a.classList.toggle('outline', a !== preferred); });
    }
  });
  async function applyMotion() {
    document.body.classList.toggle('motion-paused', paused);
    document.body.classList.toggle('motion-enabled', !paused);
    motionText();
    if (!video) return;
    if (paused || document.hidden) { video.pause(); return; }
    if (!video.getAttribute('src')) video.src = video.dataset.src;
    video.muted = true;
    try { await video.play(); video.classList.add('ready'); } catch { video.classList.remove('ready'); }
  }
  document.querySelector('[data-motion]').addEventListener('click', () => { paused = !paused; write('creacet-motion', paused ? 'paused' : 'playing'); applyMotion(); });
  motion.addEventListener('change', () => { paused = read('creacet-motion') ? read('creacet-motion') === 'paused' : motion.matches; applyMotion(); });
  document.addEventListener('visibilitychange', applyMotion);
  applyMotion();
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
  document.querySelectorAll('[data-gallery]').forEach(gallery => {
    const track = gallery.querySelector('.gallery-track');
    const cards = [...track.children];
    const prev = gallery.querySelector('[data-prev]');
    const next = gallery.querySelector('[data-next]');
    const count = gallery.querySelector('.gallery-count');
    const progress = gallery.querySelector('.gallery-progress span');
    const step = () => cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap);
    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      const position = Math.max(0, track.scrollLeft);
      prev.disabled = position < 2;
      next.disabled = position >= max - 2;
      count.textContent = `${Math.min(cards.length, Math.round(position / step()) + 1)} / ${cards.length}`;
      progress.style.width = `${max <= 0 ? 100 : Math.min(100, (position + track.clientWidth) / track.scrollWidth * 100)}%`;
    };
    const move = amount => track.scrollBy({ left: amount * step(), behavior: paused ? 'instant' : 'smooth' });
    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    track.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1); }
      if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); track.scrollTo({left: event.key === 'Home' ? 0 : track.scrollWidth, behavior: paused ? 'instant' : 'smooth'}); }
    });
    let drag = null;
    track.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      drag = {x: event.clientX, scroll: track.scrollLeft};
      track.setPointerCapture(event.pointerId);
      track.classList.add('dragging');
    });
    track.addEventListener('pointermove', event => { if (drag) track.scrollLeft = drag.scroll - (event.clientX - drag.x); });
    const end = () => { drag = null; track.classList.remove('dragging'); update(); };
    track.addEventListener('pointerup', end);
    track.addEventListener('pointercancel', end);
    track.addEventListener('lostpointercapture', end);
    track.addEventListener('scroll', update, {passive:true});
    new ResizeObserver(update).observe(track);
    update();
  });
})();

// A compact, deep-linkable collection: one product at a time, no desktop windows.
(() => {
  const collection = document.querySelector('#projects');
  if (!collection) return;
  const panels = [...collection.querySelectorAll('article')];
  const icons = { 'cat-stack-sort':'catstacksort/icon-current.png',blocks:'blocks/icon-current.png',astrocut:'astrocut/icon-current.png','loop-launcher':'loop-launcher/icon.png','loop-home':'loop-home-icon.png',numora:'numora/icon-current.png',sudoku:'sudoku/icon-current.png',lumenlock:'lumenlock/icon-current.png',nurseready:'nurseready/icon-current.png',remo:'remo/icon.jpg' };
  const tabs = document.createElement('div'); tabs.className='product-tabs'; tabs.setAttribute('role','tablist'); tabs.setAttribute('aria-label','Creacet apps');
  const stage = document.createElement('div'); stage.className='product-stage';
  collection.querySelector('.section-heading').after(tabs,stage);
  const buttons = panels.map((panel,index) => {
    const button=document.createElement('button'); button.type='button';button.id=`tab-${panel.id}`;button.setAttribute('role','tab');button.setAttribute('aria-controls',panel.id);
    const name=panel.id==='cat-stack-sort'?'Cat Stack Sort':panel.querySelector('.card-copy .eyebrow').textContent;
    const icon=document.createElement('img');icon.src=`assets/${icons[panel.id]}`;icon.alt='';icon.width=42;icon.height=42;
    const label=document.createElement('span'); label.textContent=name;button.append(icon,label);tabs.append(button);
    panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',button.id);panel.tabIndex=0;stage.append(panel);
    button.addEventListener('click',()=>select(index,true));
    button.addEventListener('keydown',e=>{let i=index;if(e.key==='ArrowRight')i=(index+1)%panels.length;else if(e.key==='ArrowLeft')i=(index+panels.length-1)%panels.length;else if(e.key==='Home')i=0;else if(e.key==='End')i=panels.length-1;else return;e.preventDefault();select(i,true);buttons[i].focus();});
    return button;
  });
  const select=(index,updateHash=false)=>{
    panels.forEach((p,i)=>{p.hidden=i!==index;buttons[i].setAttribute('aria-selected',String(i===index));buttons[i].tabIndex=i===index?0:-1;});
    if(updateHash)history.replaceState(null,'',`#app-${panels[index].id}`);
  };
  const fromHash=()=>{const id=location.hash.replace('#app-','');const i=panels.findIndex(p=>p.id===id);if(i>=0)select(i);};
  collection.classList.add('tabbed');collection.querySelector('.product-grid')?.remove();select(0);fromHash();window.addEventListener('hashchange',fromHash);
  // Repeat the subtle discovery cue whenever the mobile rail re-enters view.
  const hint=document.createElement('p');hint.className='tabs-swipe-hint';
  hint.dataset.en='Swipe to explore the apps';hint.dataset.tr='Uygulamaları keşfetmek için yana kaydır';
  const updateHint=()=>{hint.textContent=document.documentElement.lang==='tr'?hint.dataset.tr:hint.dataset.en;};
  updateHint();tabs.before(hint);
  new MutationObserver(updateHint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  const mobile=matchMedia('(max-width: 650px)');let armed=true;
  const stopCue=()=>tabs.classList.remove('tabs-nudge');
  const observer=new IntersectionObserver(entries=>{
    const entry=entries[0];
    if(!entry.isIntersecting){armed=true;stopCue();return;}
    if(entry.intersectionRatio<.65||!armed)return;
    armed=false;
    if(mobile.matches&&tabs.scrollWidth>tabs.clientWidth&&!document.body.classList.contains('motion-paused')){
      stopCue();void tabs.offsetWidth;tabs.classList.add('tabs-nudge');
    }
  },{threshold:[0,.65],rootMargin:'-90px 0px -24px 0px'});
  observer.observe(tabs);
  tabs.addEventListener('animationend',stopCue);
  tabs.addEventListener('pointerdown',stopCue,{passive:true});
  tabs.addEventListener('keydown',stopCue);
  mobile.addEventListener('change',()=>{armed=true;stopCue();});

})();

// The original AstroCut vector, with independent pupil tracking. Never intercepts input.
(() => {
  const mascot=document.querySelector('.astro-mascot');if(!mascot)return;
  const pupils=mascot.querySelector('.astro-pupils');const coarse=matchMedia('(pointer: coarse)');
  let x=innerWidth-110,y=innerHeight-130,tx=x,ty=y,frame=0,lastScroll=scrollY;
  const gaze=(dx,dy)=>{pupils?.setAttribute('transform',`translate(${Math.max(-5,Math.min(5,dx))} ${Math.max(-6,Math.min(6,dy))})`);};
  const paint=()=>{frame=0;if(document.body.classList.contains('motion-paused'))return;x+=(tx-x)*.085;y+=(ty-y)*.085;mascot.style.transform=`translate3d(${x}px,${y}px,0)`;if(Math.abs(tx-x)+Math.abs(ty-y)>.5)frame=requestAnimationFrame(paint);};
  const queue=()=>{if(!frame)frame=requestAnimationFrame(paint);};
  const park=()=>{x=tx=Math.max(0,innerWidth-100);y=ty=Math.max(90,innerHeight-145);mascot.style.transform=`translate3d(${x}px,${y}px,0)`;};
  park();
  window.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||coarse.matches||document.body.classList.contains('motion-paused'))return;tx=Math.max(0,Math.min(innerWidth-100,e.clientX+24));ty=Math.max(80,Math.min(innerHeight-110,e.clientY+24));gaze((e.clientX-x-50)/20,(e.clientY-y-45)/20);queue();},{passive:true});
  window.addEventListener('scroll',()=>{const delta=scrollY-lastScroll;lastScroll=scrollY;if(document.body.classList.contains('motion-paused'))return;if(coarse.matches||innerWidth<620){park();gaze(0,delta>0?6:-6);}},{passive:true});
  window.addEventListener('resize',park);coarse.addEventListener('change',park);
})();

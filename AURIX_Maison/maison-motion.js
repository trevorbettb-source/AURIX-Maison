/* AURIX Maison Motion System — cinematic, restrained, accessible */
(()=> {
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse=window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const root=document.documentElement;
  root.classList.add('ax-motion-ready');
  if(reduce){root.classList.add('ax-motion-reduced');return;}

  const revealSelector=[
    '.hero h1','.hero-copy h1','.collection-hero h1','.intro h1',
    '.scene-copy .chapter','.scene-copy h2','.scene-copy p','.hero-foot',
    '.story .chapter','.story h2','.story-body','.story-index',
    '.manifesto h2','.manifesto-copy','.type-eyebrow','.type-composition h2','.type-after',
    '.piece-card','.aurix-tier','.piece-image','.edition-panel',
    '.form-head','.section','.section-top','.ax-stage','.ax-preview',
    '.stephead','.choice','.summary','.aurix-collection-signoff'
  ].join(',');
  const targets=[...document.querySelectorAll(revealSelector)];
  targets.forEach((el,i)=>{
    el.classList.add('ax-motion-item');
    const siblings=el.parentElement?[...el.parentElement.querySelectorAll(':scope > .ax-motion-item')]:[];
    el.style.setProperty('--ax-delay',Math.min(siblings.indexOf(el),5)*95+'ms');
  });

  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('ax-in');
        observer.unobserve(entry.target);
      }
    });
  },{threshold:.12,rootMargin:'0px 0px -7% 0px'});
  targets.forEach(el=>observer.observe(el));

  const media=[...document.querySelectorAll('.scene video,.film-panel video,.bespoke-hero-film video,.collection-hero video')];
  const mediaObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      const v=entry.target;
      if(entry.isIntersecting){
        v.closest('.scene,.film-panel,.bespoke-hero-film,.collection-hero')?.classList.add('ax-media-live');
        if(!document.hidden) v.play?.().catch(()=>{});
      }else{
        v.closest('.scene,.film-panel,.bespoke-hero-film,.collection-hero')?.classList.remove('ax-media-live');
        v.pause?.();
      }
    });
  },{threshold:.16});
  media.forEach(v=>mediaObserver.observe(v));

  let queued=false;
  const paint=()=>{
    const vh=innerHeight||1;
    document.querySelectorAll('.scene,.story,.film-panel,.manifesto,.type-interlude,.closing,.collection-hero,.edition-panel').forEach(el=>{
      const r=el.getBoundingClientRect();
      if(r.bottom<0||r.top>vh) return;
      const p=Math.max(0,Math.min(1,(vh-r.top)/(vh+r.height)));
      el.style.setProperty('--ax-scroll',p.toFixed(3));
    });
    queued=false;
  };
  const requestPaint=()=>{if(!queued){queued=true;requestAnimationFrame(paint);}};
  addEventListener('scroll',requestPaint,{passive:true});
  addEventListener('resize',requestPaint,{passive:true});
  paint();

  if(!coarse){
    document.querySelectorAll('.piece-card,.aurix-tier,.choice,.ax-choice').forEach(card=>{
      card.addEventListener('pointermove',e=>{
        const r=card.getBoundingClientRect();
        const x=(e.clientX-r.left)/r.width-.5;
        const y=(e.clientY-r.top)/r.height-.5;
        card.style.setProperty('--ax-tilt-x',(-y*2.4).toFixed(2)+'deg');
        card.style.setProperty('--ax-tilt-y',(x*2.4).toFixed(2)+'deg');
        card.classList.add('ax-hovering');
      },{passive:true});
      card.addEventListener('pointerleave',()=>{
        card.style.setProperty('--ax-tilt-x','0deg');
        card.style.setProperty('--ax-tilt-y','0deg');
        card.classList.remove('ax-hovering');
      });
    });
  }

  // Soft full-screen veil for internal page changes; anchors and forms remain native.
  const veil=document.createElement('div');
  veil.className='ax-page-veil';
  veil.setAttribute('aria-hidden','true');
  document.body.appendChild(veil);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;
    const url=new URL(a.href,location.href);
    if(url.origin!==location.origin||url.pathname===location.pathname||url.hash&&url.pathname===location.pathname)return;
    if(!/\.html?$/.test(url.pathname))return;
    e.preventDefault();
    veil.classList.add('ax-leaving');
    setTimeout(()=>location.href=url.href,480);
  });
  addEventListener('pageshow',()=>veil.classList.remove('ax-leaving'));
})();

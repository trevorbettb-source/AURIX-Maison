/* AURIX Maison Motion System — cinematic, restrained, accessible */
(()=> {
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse=window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const root=document.documentElement;
  root.classList.add('ax-motion-ready');
  if(reduce){root.classList.add('ax-motion-reduced');return;}

  // Non-film pages: typography travels sideways with scroll and reverses naturally.
  // Keep the cinematic film/collection pages on their existing motion system.
  const isNonFilmPage=!!document.querySelector('.form-wrap, .progress');
  if(isNonFilmPage){
    const style=document.createElement('style');
    style.id='aurix-sideways-word-motion';
    style.textContent=\x60
      @supports (animation-timeline:view()) {
        .ax-side-scroll{animation:ax-sideways-word linear both!important;animation-timeline:view(block)!important;animation-range:entry 0% exit 100%!important;transition:none!important;will-change:transform,opacity;}
        @keyframes ax-sideways-word{
          0%{opacity:0;transform:translate3d(76px,0,0)}
          18%{opacity:1;transform:translate3d(0,0,0)}
          72%{opacity:1;transform:translate3d(0,0,0)}
          100%{opacity:0;transform:translate3d(-110px,0,0)}
        }
        .ax-side-scroll.ax-motion-item,.ax-side-scroll.ax-motion-item.ax-in{opacity:unset!important;filter:none!important;transform:unset!important;clip-path:none!important;}
      }
      @media(prefers-reduced-motion:reduce){.ax-side-scroll{animation:none!important;opacity:1!important;transform:none!important}}
    \x60;
    document.head.appendChild(style);
    const words=[...document.querySelectorAll('main h1,main h2,main h3,main p,main .eyebrow,main .stepno,main .stephead p,main .hint')];
    words.forEach(el=>el.classList.add('ax-side-scroll'));
  }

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
  let activeVideo=null;
  // Fetch each film only as it approaches the viewport; never decode several films at once.
  const loadFilm=(v)=>{
    if(v.dataset.axLoaded==='1')return;
    const source=v.querySelector('source[data-src]');
    if(source){source.src=source.dataset.src;source.removeAttribute('data-src');}
    v.dataset.axLoaded='1';
    v.preload='auto';
    v.load();
  };
  const preloadObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{if(entry.isIntersecting)loadFilm(entry.target);});
  },{rootMargin:'650px 0px',threshold:0});
  const playbackObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      const v=entry.target;
      const frame=v.closest('.scene,.film-panel,.bespoke-hero-film,.collection-hero');
      if(entry.isIntersecting){
        loadFilm(v);
        frame?.classList.add('ax-media-live');
        if(!document.hidden){
          if(activeVideo&&activeVideo!==v)activeVideo.pause();
          activeVideo=v;
          const start=()=>{if(activeVideo===v&&!document.hidden)v.play?.().catch(()=>{});};
          if(v.readyState>=2)start();
          else v.addEventListener('canplay',start,{once:true});
        }
      }else{
        frame?.classList.remove('ax-media-live');
        v.pause?.();
        if(activeVideo===v)activeVideo=null;
      }
    });
  },{threshold:.18});
  media.forEach(v=>{
    v.removeAttribute('autoplay');
    v.preload='none';
    v.addEventListener('loadeddata',()=>{
      v.closest('.film-panel')?.classList.add('ax-film-ready');
    },{once:true});
    v.addEventListener('error',()=>{
      v.closest('.film-panel')?.classList.add('ax-film-error');
    },{once:true});
    preloadObserver.observe(v);
    playbackObserver.observe(v);
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){activeVideo?.pause();activeVideo=null;}
    else{
      const visible=media.find(v=>{const r=v.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;});
      if(visible&&visible.dataset.axLoaded==='1'){activeVideo=visible;visible.play?.().catch(()=>{});}
    }
  });

  let queued=false;
  const paint=()=>{
    const vh=innerHeight||1;
    document.querySelectorAll('.scene,.story,.film-panel,.manifesto,.type-interlude,.closing,.collection-hero,.edition-panel').forEach(el=>{
      const r=el.getBoundingClientRect();
      if(r.bottom<0||r.top>vh) return;
      const p=Math.max(0,Math.min(1,(vh-r.top)/(vh+r.height)));
      el.style.setProperty('--ax-scroll',p.toFixed(3));
      if(el.classList.contains('film-panel')){
        // Continuous film reveal tied to scroll position, not a binary intersection toggle.
        const reveal=Math.max(0,Math.min(1,(vh*.96-r.top)/(vh*1.22)));
        const eased=reveal*reveal*(3-2*reveal);
        el.style.setProperty('--ax-film-reveal',eased.toFixed(3));
        el.style.setProperty('--ax-film-y',((1-eased)*7).toFixed(2)+'vh');
        el.style.setProperty('--ax-film-scale',(0.965+eased*0.035).toFixed(4));
        el.style.setProperty('--ax-film-clip',((1-eased)*13).toFixed(2)+'%');
        el.style.setProperty('--ax-film-video-scale',(1.075-eased*0.06).toFixed(4));
        el.style.setProperty('--ax-film-caption-opacity',Math.max(0,Math.min(1,(eased-.42)*1.9)).toFixed(3));
        el.style.setProperty('--ax-film-caption-y',((1-eased)*24).toFixed(2)+'px');
        el.style.setProperty('--ax-film-sheen-opacity',(eased*.72).toFixed(3));
        el.style.setProperty('--ax-film-sheen-x',(-110+eased*220).toFixed(2)+'%');
      }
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

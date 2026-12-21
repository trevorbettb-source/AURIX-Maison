/* AURIX — scroll becomes a physical journey between film windows. */
(()=> {
 const section=document.querySelector('#the-pieces');
 const stage=section?.querySelector('.film-stage');
 const track=section?.querySelector('.chapter-track');
 const chapters=[...section?.querySelectorAll('.chapter')||[]];
 if(!section||!stage||!track||!chapters.length||section.dataset.axFilmWindows==='ready')return;
 section.dataset.axFilmWindows='ready';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const mobile=matchMedia('(max-width:760px)').matches;
 const interfaceEl=document.createElement('div');
 interfaceEl.className='ax-film-interface';
 interfaceEl.innerHTML='<div class="ax-film-topline"><span>AURIX / MOVING IMAGE</span><span>SCROLL TO MOVE BETWEEN FILMS</span></div><div class="ax-film-track"></div><div class="ax-film-hint">Scroll upward to return to the film</div>';
 stage.append(interfaceEl);
 const rail=interfaceEl.querySelector('.ax-film-track');
 const items=chapters.map((chapter,i)=>{
   const title=['Essential','Signature','Bespoke'][i]||'AURIX';
   const tab=document.createElement('a');
   tab.className='ax-film-tab';
   tab.href='#ax-film-chapter-'+i;
   tab.setAttribute('aria-label','Explore '+title+' film');
   const video=document.createElement('video');
   video.muted=true;video.playsInline=true;video.loop=true;video.preload='none';
   video.src=chapter.dataset.video;
   const copy=document.createElement('span');
   copy.className='ax-film-tab-copy';
   copy.innerHTML='<small>0'+(i+1)+' / AURIX FILM</small><strong>'+title+'</strong>';
   tab.append(video,copy);rail.append(tab);
   chapter.id='ax-film-chapter-'+i;
   tab.addEventListener('click',e=>{e.preventDefault();chapter.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});});
   return {tab,video};
 });
 let raf=0,progress=0;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function update(){
   raf=0;
   const rect=section.getBoundingClientRect();
   const total=Math.max(1,section.offsetHeight-innerHeight);
   const p=clamp(-rect.top/total,0,1);
   progress=p;
   const zoom=clamp(p/.34,0,1);
   const slide=clamp((p-.28)/.72,0,1);
   const scale=1-zoom*(mobile?.34:.49);
   const x=slide*(mobile?-innerWidth*.22:-innerWidth*.28);
   const y=zoom*(mobile?-innerHeight*.035:-innerHeight*.055);
   const tilt=slide*(mobile?0:-5.5);
   stage.style.setProperty('--ax-stage-scale',scale.toFixed(4));
   stage.style.setProperty('--ax-stage-x',x.toFixed(1)+'px');
   stage.style.setProperty('--ax-stage-y',y.toFixed(1)+'px');
   stage.style.setProperty('--ax-stage-tilt',tilt.toFixed(2)+'deg');
   stage.style.setProperty('--ax-stage-radius',(zoom*12)+'px');
   stage.style.setProperty('--ax-frame-alpha',(zoom*.65).toFixed(3));
   interfaceEl.style.setProperty('--ax-tabs-opacity',clamp((p-.22)/.2,0,1).toFixed(3));
   const trackX=-(slide*(items.length-1)* (mobile?innerWidth*.76:innerWidth*.29));
   rail.style.setProperty('--ax-track-x',trackX.toFixed(1)+'px');
   section.classList.toggle('ax-film-tabs-open',p>.34);
   const active=Math.min(items.length-1,Math.floor(p*items.length*1.01));
   items.forEach((item,i)=>{
     item.tab.classList.toggle('is-current',i===active);
     item.tab.style.setProperty('--tab-scale',i===active?'1':'0.92');
     if(p>.2&&p<.99&&i>=active-1&&i<=active+1){
       if(item.video.preload==='none'){item.video.preload='metadata';item.video.load();}
       if(!reduce)item.video.play().catch(()=>{});
     }else item.video.pause();
   });
 }
 function request(){if(!raf)raf=requestAnimationFrame(update);}
 addEventListener('scroll',request,{passive:true});
 addEventListener('resize',request,{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)items.forEach(x=>x.video.pause());else request();});
 update();
})();
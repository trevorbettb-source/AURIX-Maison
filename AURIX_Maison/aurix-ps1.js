/* AURIX PS1 atmosphere — restrained low-poly sound geometry */
(()=> {
 if(window.__aurixPS1Ready)return;window.__aurixPS1Ready=true;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const coarse=matchMedia('(hover:none),(pointer:coarse)').matches;
 const scenes=[...document.querySelectorAll('.hero,.opening,.collection-hero,.film-chapter,.film-panel,.bespoke-hero-film,.chamber')];
 scenes.forEach((scene,index)=>{
   if(scene.querySelector('.ax-ps1-canvas'))return;
   const canvas=document.createElement('canvas');canvas.className='ax-ps1-canvas';canvas.setAttribute('aria-hidden','true');
   scene.prepend(canvas);
   if(index===0&&!scene.querySelector('.ax-ps1-hud')){
     const hud=document.createElement('div');hud.className='ax-ps1-hud';hud.innerHTML='<span>AURIX / SOUND SYSTEM&nbsp; 001</span><i aria-hidden="true"></i>';scene.append(hud);
   }
   const ctx=canvas.getContext('2d',{alpha:true});let w=0,h=0,dpr=1,frame=0,visible=true;
   const resize=()=>{const r=scene.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)};
   resize();const ro=new ResizeObserver(resize);ro.observe(scene);
   const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!reduce)draw(performance.now())},{threshold:0});io.observe(scene);
   const project=(x,y,z,rot,cx,cy,scale)=>{
     const xx=x*Math.cos(rot)-z*Math.sin(rot),zz=x*Math.sin(rot)+z*Math.cos(rot);
     const perspective=3.4/(3.4+zz*.42);
     return [cx+xx*scale*perspective,cy+y*scale*perspective];
   };
   function draw(now){
     if(!visible||!ctx)return;
     ctx.clearRect(0,0,w,h);
     const cx=w*(coarse?.69:.7),cy=h*.53,base=Math.min(w,h)*.18,rot=reduce?.25:now*.00013;
     const alpha=coarse?.42:.7;
     // Faceted orbital bands: a low-poly audio field, never a literal game HUD.
     for(let ring=0;ring<3;ring++){
       const radius=base*(.66+ring*.27),segments=ring===0?12:18;
       ctx.beginPath();
       for(let i=0;i<=segments;i++){
         const a=i/segments*Math.PI*2,beat=1+Math.sin(a*3+now*.0007+ring)*.035;
         const p=project(Math.cos(a)*radius*beat,Math.sin(a)*radius*.58*beat,Math.sin(a*2+rot)*base*.12,rot,cx,cy,1);
         if(i===0)ctx.moveTo(...p);else ctx.lineTo(...p);
       }
       ctx.closePath();ctx.strokeStyle='rgba(206,178,132,'+(alpha*(.34+ring*.1))+')';ctx.lineWidth=ring===1?1.15:.8;ctx.stroke();
     }
     // Angular waveform nodes around the orbit.
     const bars=coarse?22:30;
     for(let i=0;i<bars;i++){
       const a=i/bars*Math.PI*2,level=.035+Math.abs(Math.sin(i*1.71+now*.00065))*.11;
       const r=base*(1.03+level),p1=project(Math.cos(a)*r,Math.sin(a)*r*.58,0,rot,cx,cy,1);
       const p2=project(Math.cos(a)*(r+base*level*.55),Math.sin(a)*(r+base*level*.55)*.58,0,rot,cx,cy,1);
       ctx.beginPath();ctx.moveTo(...p1);ctx.lineTo(...p2);ctx.strokeStyle='rgba(220,194,151,'+(alpha*.68)+')';ctx.lineWidth=1.35;ctx.stroke();
       if(i%3===0){ctx.fillStyle='rgba(235,216,183,'+(alpha*.55)+')';ctx.fillRect(p2[0]-1,p2[1]-1,2,2)}
     }
     // A few deliberately chunky pixels give the geometry its PS1-era raster character.
     ctx.fillStyle='rgba(220,194,151,'+(alpha*.26)+')';
     for(let i=0;i<7;i++){const a=i*2.399+rot*1.8,r=base*(.88+(i%3)*.19),p=project(Math.cos(a)*r,Math.sin(a)*r*.58,0,rot,cx,cy,1);ctx.fillRect(Math.round(p[0]/3)*3,Math.round(p[1]/3)*3,3,3)}
     if(!reduce)frame=requestAnimationFrame(draw);
   }
   draw(performance.now());
   if(reduce){cancelAnimationFrame(frame);draw(performance.now())}
 });
 // Fine pixel-grid page change. Native links and the existing Maison transitions remain intact.
 const veil=document.createElement('div');veil.className='ax-ps1-transition';veil.setAttribute('aria-hidden','true');document.body.append(veil);
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;
   const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname===location.pathname||!(/\.html?$/.test(u.pathname)))return;
   if(reduce)return;e.preventDefault();veil.classList.add('is-active');setTimeout(()=>{veil.classList.add('is-out');setTimeout(()=>location.href=u.href,430)},120);
 });
 // Scroll reveals use small stepped motion rather than constant movement.
 const revealTargets=[...document.querySelectorAll('.section-pad,.story,.intro,.manifesto,.materials,.destinations,.archive,.closing,.film-chapter,.film-panel')];
 if(!reduce&&'IntersectionObserver'in window){
   const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('ax-ps1-in');observer.unobserve(entry.target)}}),{threshold:.12});
   revealTargets.forEach(el=>{if(!el.classList.contains('ax-ps1-watch')){el.classList.add('ax-ps1-watch');observer.observe(el)}});
 }
})();
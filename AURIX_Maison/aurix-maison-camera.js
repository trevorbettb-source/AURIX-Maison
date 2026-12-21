/* AURIX Maison camera — continuous movement, deliberate ruptures, reversible scroll. */
(()=> {
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduce)return;
 const hero=document.querySelector('#top.hero');
 const intro=document.querySelector('#philosophy');
 const manifesto=document.querySelector('.manifesto');
 const films=[...document.querySelectorAll('.film-chapter')];
 const material=document.querySelector('.material-image');
 const closing=document.querySelector('.closing');
 if(!hero)return;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 let raf=0;
 function update(){
  raf=0;
  const vh=innerHeight||1;
  const hp=smooth(-hero.getBoundingClientRect().top/vh);
  hero.style.setProperty('--ax-hero-scale',(1.025+hp*.19).toFixed(4));
  hero.style.setProperty('--ax-hero-x',(-hp*vh*.035).toFixed(1)+'px');
  hero.style.setProperty('--ax-hero-y',(hp*vh*.045).toFixed(1)+'px');
  hero.style.setProperty('--ax-copy-y',(-hp*vh*.16).toFixed(1)+'px');
  hero.style.setProperty('--ax-copy-x',(-hp*vh*.035).toFixed(1)+'px');
  hero.style.setProperty('--ax-copy-opacity',(1-hp*.58).toFixed(3));
  hero.style.setProperty('--ax-scroll-opacity',(1-hp*1.5).toFixed(3));
  hero.classList.toggle('ax-rupture',hp>.72);
  if(intro){
   const r=intro.getBoundingClientRect(),p=smooth((vh-r.top)/(vh+r.height));
   intro.style.setProperty('--ax-intro-x',((p-.5)*-Math.min(innerWidth*.12,150)).toFixed(1)+'px');
   intro.style.setProperty('--ax-intro-y',((p-.5)*-24).toFixed(1)+'px');
  }
  if(manifesto){
   const r=manifesto.getBoundingClientRect(),p=smooth((vh-r.top)/(vh+r.height));
   const breakMoment=smooth((p-.56)/.22);
   manifesto.style.setProperty('--ax-manifesto-clip',(breakMoment*5.5).toFixed(2)+'%');
   manifesto.style.setProperty('--ax-manifesto-x',((1-breakMoment)*-Math.sin(p*Math.PI)*innerWidth*.025).toFixed(1)+'px');
  }
  films.forEach(section=>{
   const r=section.getBoundingClientRect(),p=clamp((vh-r.top)/(vh+r.height),0,1);
   const reveal=smooth(p);
   section.style.setProperty('--ax-film-scale',(1.12-reveal*.16).toFixed(4));
   section.style.setProperty('--ax-film-clip',(Math.sin(p*Math.PI)*3.2).toFixed(2)+'%');
   section.style.setProperty('--ax-film-video-scale',(1.04+reveal*.09).toFixed(4));
   section.style.setProperty('--ax-film-video-x',(-Math.sin(p*Math.PI)*innerWidth*.025).toFixed(1)+'px');
  });
  if(material){
   const r=material.getBoundingClientRect(),p=(vh-r.top)/(vh+r.height);
   material.style.setProperty('--ax-material-y',((.5-p)*-44).toFixed(1)+'px');
   material.style.setProperty('--ax-material-scale',(1.06-smooth(p)*.045).toFixed(4));
   material.style.setProperty('--ax-material-rotate',((.5-p)*-.45).toFixed(2)+'deg');
  }
  if(closing){
   const r=closing.getBoundingClientRect(),p=clamp((vh-r.top)/(vh+r.height),0,1);
   closing.style.setProperty('--ax-closing-scale',(0.88+smooth(p)*.16).toFixed(4));
   closing.style.setProperty('--ax-closing-rotate',((p-.5)*-5).toFixed(2)+'deg');
  }
 }
 function request(){if(!raf)raf=requestAnimationFrame(update)}
 addEventListener('scroll',request,{passive:true});
 addEventListener('resize',request,{passive:true});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)request()});
 update();
})();
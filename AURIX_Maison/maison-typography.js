/* AURIX typographic choreography — words respond to the scroll, not a timer. */
(()=> {
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const headings=[...document.querySelectorAll('.hero h1,.story h2,.closing h2,.type-composition h2')];
  if(reduce||!headings.length)return;
  const wrapText=(node)=>{
    const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
    const nodes=[];while(walker.nextNode())if(walker.currentNode.nodeValue.trim())nodes.push(walker.currentNode);
    nodes.forEach(textNode=>{
      const fragment=document.createDocumentFragment();
      const parts=textNode.nodeValue.split(/(\s+)/);
      parts.forEach(part=>{
        if(!part)return;
        if(/^\s+$/.test(part)){fragment.append(document.createTextNode(part));return;}
        const span=document.createElement('span');span.className='ax-type-word';span.textContent=part;fragment.append(span);
      });
      textNode.parentNode.replaceChild(fragment,textNode);
    });
  };
  headings.forEach(h=>{
    wrapText(h);h.classList.add('ax-type-heading');
    const words=[...h.querySelectorAll('.ax-type-word')];
    words.forEach((word,i)=>word.style.setProperty('--ax-word-index',i));
    h.dataset.wordCount=words.length;
  });
  const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
  let raf=0;
  const update=()=>{
    const vh=innerHeight||1;
    headings.forEach(h=>{
      const r=h.getBoundingClientRect(),count=Number(h.dataset.wordCount)||1;
      const progress=clamp((vh*.88-r.top)/(vh*.88+r.height));
      h.style.setProperty('--ax-type-progress',progress.toFixed(3));
      h.querySelectorAll('.ax-type-word').forEach((word,i)=>{
        const stagger=i/Math.max(1,count)*.34;
        const reveal=clamp((progress-stagger)*2.8);
        const fade=clamp((1.18-progress)*1.5,.28,1);
        const opacity=.12+reveal*.88;
        const y=(1-reveal)*24-(1-fade)*9;
        const blur=(1-reveal)*5;
        const rotate=(1-reveal)*3;
        word.style.setProperty('--ax-word-opacity',(opacity*fade).toFixed(3));
        word.style.setProperty('--ax-word-y',y.toFixed(1)+'px');
        word.style.setProperty('--ax-word-blur',blur.toFixed(2)+'px');
        word.style.setProperty('--ax-word-rotate',rotate.toFixed(2)+'deg');
      });
    });
    document.querySelectorAll('.film-panel').forEach(panel=>{
      const r=panel.getBoundingClientRect();
      const progress=clamp((vh-r.top)/(vh*.82+r.height));
      panel.style.setProperty('--ax-film-progress',progress.toFixed(3));
    });
    raf=0;
  };
  const request=()=>{if(!raf)raf=requestAnimationFrame(update);};
  addEventListener('scroll',request,{passive:true});
  addEventListener('resize',request,{passive:true});
  update();
})();
(()=>{
  const logo=document.getElementById('brandRotationMark');
  const title=document.getElementById('brandWaveTitle');
  if(!logo||!title||typeof logo.animate!=='function')return;
  const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rotation=null, waves=[];
  function spin(){
    if(reduced())return;
    if(rotation)rotation.cancel();
    rotation=logo.animate([{transform:'rotate(0deg)'},{transform:'rotate(720deg)'}],{duration:2000,easing:'cubic-bezier(.2,.65,.3,1)'});
  }
  function wave(){
    if(reduced())return;
    waves.forEach(a=>a.cancel());
    const original=title.textContent;
    if(!title.querySelector('.brand-wave-letter')){
      title.replaceChildren(...Array.from(original,c=>{const s=document.createElement('span');s.className='brand-wave-letter';s.textContent=c;s.setAttribute('aria-hidden','true');return s;}));
    }
    const accent=getComputedStyle(title).getPropertyValue('--brand-wave-color').trim();
    const color=getComputedStyle(title).color;
    // Resolve CSS custom property references using the actual theme accent.
    const highlight=accent.startsWith('var(')?getComputedStyle(title).getPropertyValue('--accent').trim():accent;
    waves=Array.from(title.children,(s,i)=>s.animate([{transform:'translateY(0)',color},{transform:'translateY(-10px)',color:highlight||color,offset:.4},{transform:'translateY(0)',color}],{duration:750,delay:i*65,easing:'ease-in-out'}));
    const batch=waves;
    Promise.all(batch.map(a=>a.finished.catch(()=>{}))).then(()=>{if(waves===batch){title.textContent=original;waves=[];}});
  }
  function bind(el,fn){el.addEventListener('click',fn);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)fn();}});}
  bind(logo,spin);bind(title,wave);
  requestAnimationFrame(()=>requestAnimationFrame(spin));
})();

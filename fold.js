// Animate real layout height, not a visual transform, so following rows move naturally.
let foldBusy=false;
const foldDuration=380,foldEase='cubic-bezier(.25,.8,.25,1)';
async function foldMotion(el,opening,anchor,restoreTop=false){
 if(!el||!el.isConnected)return;
 if(opening)el.hidden=false;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!el.animate){if(!opening)el.hidden=true;return;}
 const rect=el.getBoundingClientRect(),cs=getComputedStyle(el),full={height:rect.height+'px',marginTop:cs.marginTop,marginBottom:cs.marginBottom,paddingTop:cs.paddingTop,paddingBottom:cs.paddingBottom,borderTopWidth:cs.borderTopWidth,borderBottomWidth:cs.borderBottomWidth,opacity:1},zero={height:'0px',marginTop:'0px',marginBottom:'0px',paddingTop:'0px',paddingBottom:'0px',borderTopWidth:'0px',borderBottomWidth:'0px',opacity:0};
 const oldBox=el.style.boxSizing;el.style.boxSizing='border-box';el.classList.add('fold-moving');document.documentElement.classList.add('fold-active');
 const startTop=anchor?.getBoundingClientRect().top, startY=window.scrollY;
 const animation=el.animate(opening?[zero,full]:[full,zero],{duration:foldDuration,easing:foldEase,fill:'both'});
 let running=true;
 function track(){if(!running)return;if(anchor?.isConnected&&Number.isFinite(startTop)){
  if(restoreTop&&startTop<12){const progress=animation.effect.getComputedTiming().progress??0;const desired=startTop+(12-startTop)*progress;window.scrollBy(0,anchor.getBoundingClientRect().top-desired);}
  else if(startTop>=0&&startTop<innerHeight)window.scrollBy(0,anchor.getBoundingClientRect().top-startTop);
 }requestAnimationFrame(track)}
 if(!opening)requestAnimationFrame(track);
 try{await animation.finished}catch{}finally{running=false;if(!opening)el.hidden=true;animation.cancel();el.style.boxSizing=oldBox;el.classList.remove('fold-moving');document.documentElement.classList.remove('fold-active');}
}
async function toggleFold(el,opening,anchor,after){if(foldBusy)return;foldBusy=true;try{await foldMotion(el,opening,anchor,!opening);after?.()}finally{foldBusy=false}}
async function rankFold(a,b){if(foldBusy)return;foldBusy=true;try{
 const sector=!!(a.e||a.close),old=sector?document.querySelector('#rank .stockpanel'):document.querySelector('#rank .stockdetail');
 const key=sector?(a.e||a.close):(a.s||a.jps||selected||jpSelected),selector=sector?'[data-e="'+key+'"]':(jpTab?'[data-jps="':'[data-s="')+key+'"]';
 const closing=sector?!!a.close||expanded===key:!!a.stockfold||(jpTab?jpSelected:selected)===key;
 const anchor=document.querySelector(selector);
 if(old){if(sector){const oldButton=old.closest(".rankitem")?.querySelector(".rank");oldButton?.setAttribute("aria-expanded","false");}await foldMotion(old,false,anchor,closing);}
 if(sector){expanded=closing?'':key;selected=jpSelected=''}else if(jpTab){jpSelected=closing?'':key}else{selected=closing?'':key}
 render();
 if(!closing){const next=sector?document.querySelector('#rank .stockpanel'):document.querySelector('#rank .stockdetail');const nextAnchor=document.querySelector(selector);if(sector){const mark=nextAnchor?.querySelector(".rankmark");if(mark?.animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches)mark.animate([{transform:"rotate(0deg)"},{transform:"rotate(120deg)"}],{duration:foldDuration,easing:foldEase});}await foldMotion(next,true,nextAnchor);}
 }finally{foldBusy=false}}


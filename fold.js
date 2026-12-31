// Animate real layout height, not a visual transform, so following rows move naturally.
let foldBusy=false;
const foldDuration=380,foldEase='cubic-bezier(.25,.8,.25,1)';
async function foldMotion(el,opening,anchor,restoreTop=false){
 if(!el||!el.isConnected)return;
 if(opening)el.hidden=false;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!el.animate){if(!opening){el.hidden=true;if(restoreTop)foldReturn(anchor)}return;}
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
 try{await animation.finished}catch{}finally{running=false;if(!opening)el.hidden=true;animation.cancel();el.style.boxSizing=oldBox;el.classList.remove('fold-moving');document.documentElement.classList.remove('fold-active');if(!opening&&restoreTop)foldReturn(anchor);}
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


// Shared footer and native details adapter. Preserve descendants and their state.
function foldFooter(button){button.classList.add('foldFooter');button.type='button';button.setAttribute('aria-label',button.getAttribute('aria-label')||'折りたたむ');button.innerHTML=foldIcon;return button;}
function foldReturn(anchor){if(!anchor?.isConnected)return;const r=anchor.getBoundingClientRect();if(r.top<12||r.bottom>innerHeight)anchor.scrollIntoView({block:'start',behavior:'instant'});}
function prepareFolds(){
 document.querySelectorAll('.sectionbody').forEach(body=>{if(body.id==='navOperationSettings'||body.id==='navTradingRules')return;let b=body.querySelector(':scope > [data-blockfold]');if(!b){b=document.createElement('button');b.dataset.blockfold=body.id.replace('blockbody','');body.append(b)}if(!b.classList.contains('foldFooter'))foldFooter(b)});
 document.querySelectorAll('button.closepanelbottom,button.oppClose').forEach(b=>{if(!b.classList.contains('foldFooter'))foldFooter(b)});
 document.querySelectorAll('#analysispage details,#settingspage details,#operationpage details').forEach(d=>{if(d.classList.contains('foldNative'))return;const summary=d.querySelector(':scope > summary');if(!summary)return;d.classList.add('foldNative');const body=document.createElement('div');body.className='foldNativeBody';while(summary.nextSibling)body.append(summary.nextSibling);d.append(body);const b=foldFooter(document.createElement('button'));b.classList.add('nativeFoldFooter');body.append(b);});
}
async function nativeFold(d){if(foldBusy)return;const a=d.querySelector(':scope > summary'),body=d.querySelector(':scope > .foldNativeBody');if(!body)return;foldBusy=true;try{if(d.open){await foldMotion(body,false,a,true);d.open=false;body.hidden=false;foldReturn(a)}else{d.open=true;await foldMotion(body,true,a)}}finally{foldBusy=false}}
document.addEventListener('click',e=>{const a=e.target.closest('summary,.nativeFoldFooter');if(!a)return;const d=a.closest('details.foldNative');if(!d)return;e.preventDefault();nativeFold(d)});
let foldQueued=false;const foldObserver=new MutationObserver(()=>{if(foldQueued)return;foldQueued=true;queueMicrotask(()=>{foldQueued=false;prepareFolds()})});
prepareFolds();foldObserver.observe(document.body,{childList:true,subtree:true});

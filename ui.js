document.addEventListener('click',e=>{if(e.target.closest('.modal65'))return;let b=e.target.closest('button');if(!b)return;let a=b.dataset;if(foldBusy)return;if(a.blockfold){document.querySelector('.sectiontoggle[aria-controls="blockbody'+a.blockfold+'"]').click();return}if(a.e||a.close||a.s||a.jps||a.stockfold){rankFold(a,b);return}if(a.p){if(a.scope==='1')chartPeriod=a.p;else p=a.p}else if(a.rw){rWeeks=Number(a.rw);rrg();return}else if(a.rz!==undefined){rZoom=a.rz==='1';rrg();return}else if(a.rt)ractive.has(a.rt)?ractive.delete(a.rt):ractive.add(a.rt);else if(b.id==='rall')ractive=new Set(S.map(s=>s[0]));else if(b.id==='rnone')ractive.clear();else if(a.t)active.has(a.t)?active.delete(a.t):active.add(a.t);else if(a.jptab!==undefined){jpTab=a.jptab==='1';selected=jpSelected=''}else if(a.jps){jpSelected=jpSelected===a.jps?'':a.jps}else if(a.e){expanded=expanded===a.e?'':a.e;selected=jpSelected='' }else if(a.s)selected=selected===a.s?'':a.s;else if(a.stockfold){selected=jpSelected=''}else if(a.compare){if(a.compare==='spy')showSpy=!showSpy;else showSector=!showSector}else if(a.close){expanded=selected='';render();document.querySelector('[data-e="'+a.close+'"]').scrollIntoView({block:'nearest'});return}else if(b.id==='all')active=new Set(S.map(s=>s[0]));else if(b.id==='none')active.clear();else return;render()});function applyTheme(name,saveChoice=false){if(!['black','navy','graphite','light','lightblue','lightpink','lightgreen','lightorange'].includes(name))name='black';document.documentElement.dataset.theme=name;document.querySelectorAll('.colorpick').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.color===name)));document.querySelector('meta[name="theme-color"]').content=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();S.forEach((s,i)=>s[2]=(['light','lightblue','lightpink','lightgreen','lightorange'].includes(name)?lightSectorColors:originalSectorColors)[i]);if(saveChoice){try{defaultSaveUser('sr125-theme',name)}catch{alert('テーマ設定を保存できません')}render()}}

// Switch visibility only: preserve inputs, running requests and results.
function uiSelectTab(buttons,selected,panelFor){Array.from(buttons).forEach((b,i)=>{const on=b===selected;b.setAttribute('aria-selected',String(on));panelFor(b,i).hidden=!on;});}
for(const b of document.querySelectorAll('[data-ghtab]'))b.addEventListener('click',()=>uiSelectTab(document.querySelectorAll('[data-ghtab]'),b,x=>$('gh-'+x.dataset.ghtab)));

// Display-only file selection feedback. Existing import handlers retain ownership.
function uiFileName(input,name){name.textContent=input.files[0]?.name||'ファイル未選択'}
for(const [id,nameId] of [['masterFile','masterFileName'],['qualityImportFile','qualityImportFileName'],['file','csvName']]){const input=$(id),name=$(nameId);if(input&&name)input.addEventListener('change',()=>uiFileName(input,name),true)}

// 058-08: shared asynchronous confirmation; reject overlapping requests.
let appConfirmPending=false;
function appConfirm({title,message,confirmLabel,danger=false}){
 if(appConfirmPending)return Promise.resolve(false);
 const d=$('appConfirmDialog'),previous=document.activeElement;
 $('appConfirmTitle').textContent=title;$('appConfirmMessage').textContent=message;$('appConfirmYes').textContent=confirmLabel;d.dataset.danger=String(danger);
 $('appConfirmIcon').textContent=danger?'⚠':'?';d.returnValue='cancel';
 return new Promise(resolve=>{appConfirmPending=true;const finish=()=>{appConfirmPending=false;document.documentElement.classList.remove('appConfirmOpen');if(previous?.isConnected)previous.focus({preventScroll:true});resolve(d.returnValue==='yes')};d.addEventListener('close',finish,{once:true});try{d.showModal();document.documentElement.classList.add('appConfirmOpen');$('appConfirmNo').focus()}catch(e){d.removeEventListener('close',finish);appConfirmPending=false;resolve(false)}});
}

async function appDataConfirm(options){if(locked()||appConfirmPending)return false;busy=true;try{return await appConfirm(options)}finally{busy=false}}

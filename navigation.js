// 062-01 navigation foundation; page bindings are installed in the relocation stage.
const navigationState={active:'operation',scroll:Object.create(null)};
let navigationBindings=null;
function navigationBlocked(){return !!((typeof signalSaving!=='undefined'&&signalSaving)||(typeof appConfirmPending!=='undefined'&&appConfirmPending)||(typeof navigationDataLock!=='undefined'&&navigationDataLock));}
async function navigationSelect(page,bindings){if(!bindings[page]||navigationBlocked()||(typeof foldBusy!=='undefined'&&foldBusy))return false;const old=navigationState.active;if(old===page){window.scrollTo(0,0);return true;}if(old==='holdings'&&!await holdingsLeave())return false;if(navigationState.active!==old)return false;navigationState.scroll[old]=window.scrollY;for(const [key,node] of Object.entries(bindings)){node.hidden=key!==page;node.inert=key!==page;}navigationState.active=page;if(page==='holdings')holdingsRefresh();if(page==='operation')virtualRender();if(page==='analysis'&&dashboardDirty)dashboardRefresh();for(const b of $('fixedNav').querySelectorAll('[data-page]')){if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}window.scrollTo(0,navigationState.scroll[page]||0);return true;}
function navigationBind(bindings){navigationBindings=bindings;if(!['operation','holdings','analysis','research','settings'].every(k=>bindings[k]))throw Error('Navigation page missing');for(const [key,node] of Object.entries(bindings)){node.hidden=key!==navigationState.active;node.inert=key!==navigationState.active;}for(const b of $('fixedNav').querySelectorAll('[data-page]'))b.onclick=()=>navigationSelect(b.dataset.page,bindings);$('fixedNav').hidden=false;document.documentElement.classList.add('fixedNavReady');}
// Preserve original research DOM and IDs; move existing nodes, never clone controls.
function navigationMount(){
 const research=$('analysispage'),settings=$('settingspage'),main=research.parentNode;
 const operation=document.createElement('div');operation.id='operationpage';
 const analysis=document.createElement('div');analysis.id='dashboardpage';
 const holdings=document.createElement('div');holdings.id='holdingspage';main.insertBefore(holdings,research);holdingsMount(holdings);main.insertBefore(operation,research);main.insertBefore(analysis,research);
 operation.append($('masterSetupNotice'),$('signalSection'));operation.classList.add('qsStrategy');$('signalSection').hidden=false;const heading=document.createElement('div');heading.className='operationHeading';heading.innerHTML='<h2>売買シグナル</h2>';$('signalMarkets').after(heading);
 const tabs=$('rasrSignalTab').parentNode;tabs.hidden=true;$('rasrSimPanel').hidden=false;
 const body=$('signalSettings').querySelector('.rasrSettingsBody');
 const parts=[...body.children];
 function settingSection(title,id,nodes){
 const section=settings.querySelector(':scope > section.analysisblock').cloneNode(true);
 const button=section.querySelector('.sectiontoggle'),content=section.querySelector('.sectionbody');
 button.setAttribute('aria-controls',id);button.setAttribute('aria-expanded','false');button.querySelector('.sectionname').textContent=title;
 section.classList.add('collapsed');content.id=id;content.hidden=true;content.classList.add('rasrSettingsBody');content.replaceChildren(...nodes);
 button.addEventListener('click',()=>{if(foldBusy)return;const open=button.getAttribute('aria-expanded')==='true';button.setAttribute('aria-expanded',String(!open));section.classList.toggle('collapsed',open);toggleFold(content,!open,button);});
 const footer=foldFooter(document.createElement('button'));footer.onclick=()=>button.click();content.append(footer);return section;
 }
 const op=settingSection('運用設定','navOperationSettings',[parts[1],parts[2]]);
 const ruleBody=parts[3].querySelector('.rasrSubBody');
 const rules=settingSection('モデル','navTradingRules',[ruleBody]);
 op.classList.add('navRelocatedSettings');rules.classList.add('navRelocatedSettings');
 settings.prepend(op,rules);setupRules65(rules,parts[4].querySelector('.rasrOverview'));$('signalSettings').hidden=true;
 $('settings').hidden=true;
 // Dashboard population is a separate stage (062-03).
 dashboardMount(analysis); dashboardRefresh();
 const viewport=window.visualViewport; if(viewport){const keyboard=()=>{const focused=document.activeElement;document.documentElement.classList.toggle('navKeyboard',!!focused?.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),textarea')&&window.innerHeight-viewport.height>120);};viewport.addEventListener('resize',keyboard);keyboard();document.addEventListener('focusin',keyboard);document.addEventListener('focusout',()=>requestAnimationFrame(keyboard));}
 navigationBind({operation,holdings,analysis,research,settings});signalHint77(true);
}
// 065: shared modal shell, independent from fold controller.
function openInfo65(title,html){let d=$('info65Dialog');if(!d){d=document.createElement('dialog');d.id='info65Dialog';d.className='modal65';d.innerHTML='<header><b tabindex="-1" autofocus></b><button type="button" aria-label="閉じる">×</button></header><div class="modal65Body"></div><button type="button" class="modal65Close">閉じる</button>';document.body.append(d);d.querySelector('header button').addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen')e.preventDefault();});d.querySelector('header button').onclick=d.querySelector('.modal65Close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}};d.addEventListener('close',()=>{d.querySelector('.modal65Body').replaceChildren();document.documentElement.classList.remove('modal65Open');});}d.classList.toggle('reason69',title==='カード発生理由');d.querySelector('header b').textContent=title;d.querySelector('.modal65Body').onclick=null;d.querySelector('.modal65Body').innerHTML=html;document.documentElement.classList.add('modal65Open');if(!d.open){d.showModal();d.querySelector('header b').focus({preventScroll:true});}d.scrollTop=0;return d.querySelector('.modal65Body');}
function setupRules65(root,overview){const body=root.querySelector('.rasrSubBody'),head=[...body.querySelectorAll(':scope > h4.rasrTopic')];if(head.length!==2||!overview)return;const buy=document.createElement('div'),sell=document.createElement('div'),nav=document.createElement('nav');nav.className='rasrTabs modelTabs73';nav.setAttribute('role','tablist');nav.setAttribute('aria-label','モデル');let dest=buy;for(const n of [...body.children]){if(n===head[1])dest=sell;if(n===head[0]||n===head[1]||n.matches('.rasrRuleDivider,.rasrTrust,.rasrRuleConditions'))continue;dest.append(n);}const panels=[buy,sell,overview];['購入ルール','売却ルール','概要'].forEach((label,i)=>{const b=document.createElement('button');b.type='button';b.id='modelTab73-'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls','modelPanel73-'+i);b.textContent=label;nav.append(b);panels[i].id='modelPanel73-'+i;panels[i].setAttribute('role','tabpanel');panels[i].setAttribute('aria-labelledby',b.id);b.onclick=()=>select(i);});function select(i){panels.forEach((p,j)=>{p.hidden=i!==j;nav.children[j].setAttribute('aria-selected',String(i===j));});}body.replaceChildren(nav,...panels);select(0);}

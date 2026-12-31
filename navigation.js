// 062-01 navigation foundation; page bindings are installed in the relocation stage.
const navigationState={active:'operation',scroll:Object.create(null)};
let navigationBindings=null;
function navigationBlocked(){return !!((typeof appConfirmPending!=='undefined'&&appConfirmPending)||(typeof navigationDataLock!=='undefined'&&navigationDataLock));}
function navigationSelect(page,bindings){if(!bindings[page]||navigationBlocked()||(typeof foldBusy!=='undefined'&&foldBusy))return false;const old=navigationState.active;if(old===page){window.scrollTo(0,0);return true;}navigationState.scroll[old]=window.scrollY;for(const [key,node] of Object.entries(bindings)){node.hidden=key!==page;node.inert=key!==page;}navigationState.active=page;if(page==='analysis'&&dashboardDirty)dashboardRefresh();for(const b of $('fixedNav').querySelectorAll('[data-page]')){if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}window.scrollTo(0,navigationState.scroll[page]||0);return true;}
function navigationBind(bindings){navigationBindings=bindings;if(!['operation','analysis','research','settings'].every(k=>bindings[k]))throw Error('Navigation page missing');for(const [key,node] of Object.entries(bindings)){node.hidden=key!==navigationState.active;node.inert=key!==navigationState.active;}for(const b of $('fixedNav').querySelectorAll('[data-page]'))b.onclick=()=>navigationSelect(b.dataset.page,bindings);$('fixedNav').hidden=false;document.documentElement.classList.add('fixedNavReady');}
// Preserve original research DOM and IDs; move existing nodes, never clone controls.
function navigationMount(){
 const research=$('analysispage'),settings=$('settingspage'),main=research.parentNode;
 const operation=document.createElement('div');operation.id='operationpage';
 const analysis=document.createElement('div');analysis.id='dashboardpage';
 main.insertBefore(operation,research);main.insertBefore(analysis,research);
 operation.append($('masterSetupNotice'),$('signalSection'));$('signalSection').hidden=false;
 const tabs=$('rasrSignalTab').parentNode;tabs.hidden=true;$('rasrSimPanel').hidden=false;
 const body=$('signalSettings').querySelector('.rasrSettingsBody');
 const parts=[...body.children];
 function settingSection(title,id,nodes){const section=document.createElement('section');section.className='analysisblock settingsblock';const details=document.createElement('details');details.id=id;const summary=document.createElement('summary');summary.textContent=title;details.append(summary,...nodes);section.append(details);return section;}
 const op=settingSection('運用設定','navOperationSettings',parts.slice(1,3));
 op.querySelector('details').append(parts[4]);
 const rules=settingSection('売買ルール','navTradingRules',parts.slice(3,4));
 settings.prepend(op,rules);$('signalSettings').hidden=true;
 $('settings').hidden=true;
 // Dashboard population is a separate stage (062-03).
 dashboardMount(analysis); dashboardRefresh();
 const viewport=window.visualViewport; if(viewport){const keyboard=()=>{const focused=document.activeElement;document.documentElement.classList.toggle('navKeyboard',!!focused?.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),textarea')&&window.innerHeight-viewport.height>120);};viewport.addEventListener('resize',keyboard);document.addEventListener('focusin',keyboard);document.addEventListener('focusout',()=>requestAnimationFrame(keyboard));}
 navigationBind({operation,analysis,research,settings});
}

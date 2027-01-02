const startupTimes=[];
let startupLast=0;
function startupMark(label){const now=performance.now();startupTimes.push(label+'：'+Math.round(now-startupLast)+' ms');startupLast=now;}
function startupFinish(error){
  startupMark(error?'初期化失敗':'初期化完了');
  $('startupTiming').textContent=startupTimes.join('\n')+'\n合計：'+Math.round(startupLast)+' ms（GitHub更新を除く）';
  console.info($('startupTiming').textContent);
  if(error){if(SR_DEMO&&document.getElementById('srWelcome')){const c=$('srWelcomeContent');c.textContent='起動に失敗しました：'+error.message;const b=document.createElement('button');b.textContent='再試行';b.onclick=()=>location.reload();c.append(b);}document.documentElement.dataset.startup='error';$('startupStatus').textContent='起動に失敗しました：'+error.message+'\nアプリを再起動してください。';return;}
  $('analysispage').inert=false;$('settingspage').inert=false;$('startupStatus').hidden=true;delete document.documentElement.dataset.startup;navigationMount();
}
applyTheme(defaultTheme());
srSetupExport();
document.querySelectorAll('.colorpick').forEach(b=>b.onclick=()=>{if(document.documentElement.dataset.startup)return;applyTheme(b.dataset.color,true)});
startupMark('HTML・スクリプト・設定準備');
try{
  let q=indexedDB.open(SR_DB,1);
  q.onupgradeneeded=()=>q.result.createObjectStore('data');
  q.onsuccess=async()=>{
    db=q.result;startupMark('IndexedDB接続');
    try{
      let [h,d,old,m,jp,jpd]=await Promise.all(['historical','daily','current','master','jpHistorical','jpDaily'].map(readStored));
      startupMark('DB・マスタ読込');
      if(SR_DEMO){if(!srStandalone()){srGuide();return}if(!srDataReady([m,h,d,jp,jpd])||!srStorage.getItem('demoConfigApplied')){srStartScreen();return}if(sessionStorage.getItem('demo:initialTransition')){srWelcome();navigationState.active='analysis'}}
      jpRecord=jp||null;if(m){validateMaster(m);applyMaster(m)}
      jpDailyRecord=jpd||(jpRecord?jpDailySlice(jpRecord):null);
      if(!jpd&&jpDailyRecord)await writeStored({jpDaily:jpDailyRecord});
      startupMark('マスタ検証・適用');
      await loadSnapshotMeta();startupMark('スナップショット情報読込');
      if(d)activateRecords(h,d);else if(old)await persistRecords(old,dailySlice(old));else if(masterState)await initialDemo(false);else{let r={data:sample(),openPrices,demo};activateRecords(r,dailySlice(r))}
      startupMark('株価統合・分析描画');
      masterUI();startupMark('メニュー確定');
      startupFinish();startSync();if(SR_DEMO&&sessionStorage.getItem('demo:initialTransition'))await srFinishWelcome();
    }catch(e){msg('DB初期化失敗：'+e.message);startupFinish(e)}
  };
  q.onerror=()=>startupFinish(Error('端末保存を利用できません'));
  q.onblocked=()=>{$('startupStatus').textContent='端末保存の接続待ちです。他の画面を閉じてください。'};
}catch(e){startupFinish(e)}
if('serviceWorker'in navigator)navigator.serviceWorker.register('./service-worker.js?v='+APP_VERSION,{updateViaCache:'none'}).catch(()=>{});

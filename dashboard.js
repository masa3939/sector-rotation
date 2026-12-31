// 062-03: read-only projections of existing US analysis data. No independent model.
let dashboardDirty=true;
function dashboardMount(root){
 root.innerHTML='<p id="dashDate" class="dashDate"></p><section class="dashCard"><h2>市場環境</h2><div id="dashMarket"></div></section><section class="dashCard"><h2>セクター相対動向</h2><div id="dashGraphMeta" class="dashGraphMeta"></div><div id="dashGraph"></div></section><section class="dashCard"><h2>セクター相対期待値ランキング</h2><div id="dashOpp"></div></section><section class="dashCard"><h2>セクター騰落率</h2><nav id="dashPeriods"></nav><nav id="dashMode"></nav><div id="dashReturns"></div></section>';
 $('dashPeriods').onclick=e=>{const b=e.target.closest('[data-dash-period]');if(b){p=b.dataset.dashPeriod;dashboardRefresh();}};
 $('dashMode').onclick=e=>{const b=e.target.closest('[data-dash-mode]');if(b){dashboardRelative=b.dataset.dashMode==='relative';dashboardRefresh();}};
}
let dashboardRelative=true;
function dashboardGraph(h){dashboardDirty=true;if($('dashGraph')&&navigationState.active==='analysis'){$('dashGraph').innerHTML=h;dashboardGraphMeta();}}
function dashboardGraphMeta(){$('dashGraphMeta').textContent='対S&P500 ／ '+rWeeks+'週間';}
function dashboardBar(v,max){const w=Number.isFinite(v)&&max>0?Math.min(50,Math.abs(v)/max*50):0;return `<div class="dashBar" aria-hidden="true"><i class="${v<0?'negative':'positive'}" style="width:${w}%;${v<0?'right':'left'}:50%"></i></div>`;}
function dashboardSector(s){return `<span class="dashSector">${s[1]}<small>${s[0]}</small></span>`;}
function dashboardMarket(m){const states=['強気相場','悪化中','弱気相場','改善中'],colors=['var(--sg)','var(--sy)','var(--sr)','var(--sb)'],paths=['M3 17l7-7 4 4 7-8m-6 0h6v6','M3 7l7 7 4-4 7 8m-6 0h6v-6','M5 5l14 14m-8 0h8v-8','M5 19L19 5m-8 0h8v8'];const i=states.indexOf(m);$('dashMarket').replaceChildren();const title=document.createElement('div');title.className='dashMarketTitle';title.textContent=m;if(i>=0){title.style.color=colors[i];title.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[i]}"/></svg>`);}$('dashMarket').append(title);const track=document.createElement('div');track.className='dashMarketTrack';track.innerHTML=states.map((x,j)=>`<span class="${i===j?'current':''}" style="--state-color:${colors[j]}">${x==='強気相場'?'強気':x==='弱気相場'?'弱気':x}</span>`).join('');$('dashMarket').append(track);}
function dashboardTable(rows,head){return '<table class="dashTable"><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>';}
function dashboardRefresh(){
 dashboardDirty=true;if(!$('dashDate')||navigationState.active!=='analysis')return;
 if(!masterState||!data?.SPY){$('dashDate').textContent='初期マスタ・データを登録してください。';for(const id of ['dashMarket','dashGraph','dashGraphMeta','dashOpp','dashReturns','dashPeriods','dashMode'])$(id).replaceChildren();dashboardDirty=false;return;}
 const ds=Object.keys(data.SPY).sort();$('dashDate').textContent=(demo?'架空デモデータ ／ ':'')+'株価基準日：'+(ds.at(-1)||'')+(analysisWarning?' ／ '+analysisWarning:'');
 $('dashGraph').innerHTML=$('rrg').innerHTML;dashboardGraphMeta();
 let market='データ不足';if(!demo&&!analysisWarning){try{const ctx=virtualContext(),cur=ctx.pick(ctx.ds.length-1);market=cur?.state||'データ不足';}catch(e){market='判定不可：'+e.message;}}dashboardMarket(market);
 const rows=oppRows(oppH),maxOpp=Math.max(0,...rows.map(r=>Math.abs(r.mean)).filter(Number.isFinite));$('dashOpp').innerHTML=rows.length===11?'<small>'+oppH+'営業日先・単位：pt</small>'+dashboardTable([...rows].sort((a,b)=>a.mean-b.mean).reverse().map((r,i)=>[i+1,dashboardSector(S.find(s=>s[0]===r.k)),dashboardBar(r.mean,maxOpp),`<span style="color:${color(r.mean)}">${r.mean>0?'+':''}${r.mean.toFixed(2)}</span>`,'−'+r.risk.toFixed(2)]),['順位','セクター','分布','期待値','劣後幅']):'分析に必要な実データが不足しています。';
 $('dashPeriods').innerHTML=Object.keys(periods).map(v=>`<button data-dash-period="${v}" class="${p===v?'on':''}">${v}</button>`).join('');$('dashMode').innerHTML=['relative','absolute'].map(v=>`<button data-dash-mode="${v}" class="${dashboardRelative===(v==='relative')?'on':''}">${v==='relative'?'対S&P500':'絶対'}</button>`).join('');
 const days=dates(p),base=raw('SPY',days).at(-1);const returns=S.map(s=>{const v=raw(s[0],days).at(-1);return [s,Number.isFinite(v)&&(!dashboardRelative||Number.isFinite(base))?v-(dashboardRelative?base:0):NaN];}).sort((a,b)=>(Number.isFinite(b[1])?b[1]:-Infinity)-(Number.isFinite(a[1])?a[1]:-Infinity));
 const maxReturn=Math.max(0,...returns.map(r=>Math.abs(r[1])).filter(Number.isFinite));$('dashReturns').innerHTML=dashboardTable(returns.map(([s,v],i)=>[i+1,dashboardSector(s),dashboardBar(v,maxReturn),Number.isFinite(v)?`<span style="color:${color(v)}">${v>=0?'+':''}${v.toFixed(2)}${dashboardRelative?'pt':'%'}</span>`:'—']),['順位','セクター','分布','騰落率']);dashboardDirty=false;
}

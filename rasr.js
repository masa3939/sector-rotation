let virtualContextCache=null;
function virtualContext(){if(virtualContextCache?.prices===data&&virtualContextCache?.opens===openPrices)return virtualContextCache;let ds=Object.keys(data.SPY).sort(),series=Object.fromEntries(S.map(s=>[s[0],forecastSeries(s[0],ds)])),e50=virtualEMA(ds,data,50),e200=virtualEMA(ds,data,200),prices=data,cache=new Map();let raw=i=>{if(!cache.has(i))cache.set(i,virtualPick(ds,prices,series,e50,e200,i));return cache.get(i)};return virtualContextCache={prices,opens:openPrices,ds,series,pick:engineK72(ds,openPrices,raw)}}
function simulateVirtual(ctx,start,hold=1,rank=0,cost=0,gap=null,capital=10000,model=1,purchase=1){let base=ctx.pick;return engineSimulateUS({...ctx,pick:i=>rasrPurchase(base(i),purchase)},start,hold,rank,cost,gap,capital,openPrices,top1Ticker,model)}
function jpRASR(ctx,start,hold,rank,cost,gap,capital,model=1,purchase=1){
 if(!jpRecord?.rawCSV)throw Error('日本株Historical DBを更新してください。');
 const prepare=()=>{
 if(ctx.jpBatch&&ctx.jpBatchPrepared)return ctx.jpBatchPrepared;
 const rules=qualityRules('JP'), rows=new Map(), dates=new Set(), lines=jpCombinedRaw().trim().split(/\r?\n/), h=lines.shift().split(','), ix=Object.fromEntries(h.map((x,i)=>[x,i]));
 for(const l of lines){let a=l.split(','),d=a[ix.date],t=a[ix.symbol];if(qualityClosed('JP',d))continue;dates.add(d);let r={};for(let f of ['open','close','volume']){let v=Number(a[ix[f]]),x=rules.get(t+' '+d+' '+f);if(x&&!qualityMatch(v,x))throw Error('補正前価格不一致 '+t+' '+d);r[f]=qualityValue(v,x)}rows.set(t+' '+d,r)}
 return ctx.jpBatch?(ctx.jpBatchPrepared={rows,dates}):{rows,dates};};
 const ticker=(k,d)=>{if(k==='SPY')return '1306';let y=+d.slice(0,4)-(d.slice(5,7)<'03'?1:0),t=masterState.overrides.JP?.[y]?.[k]||masterState.top1.JP?.[y]?.[k];if(!t)throw Error('日本株代表銘柄不足 '+d+' '+k);return t};
 return engineSimulateJP(ctx,start,hold,rank,cost,gap,capital,prepare,ticker,model,purchase);
}

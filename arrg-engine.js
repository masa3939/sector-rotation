function engineRaw(prices,s,ds){let m=prices[s]||{},b=m[ds[0]];return ds.map(d=>b&&m[d]?100*(m[d]/b-1):null)}
function engineRHistory(s,ds,weeks=6,prices){const ratio=i=>{let d=ds[i],v=prices[s[0]]?.[d],b=prices.SPY[d];return v>0&&b>0?v/b:NaN};return Array.from({length:weeks+1},(_,j)=>{let i=ds.length-1-(weeks-j)*5,x=100*(ratio(i)/ratio(i-20)-1),y=x-100*(ratio(i-5)/ratio(i-25)-1);return Number.isFinite(x)&&Number.isFinite(y)?{x,y,d:ds[i]}:null})}
function rMove(u,v){if(!u||!v)return null;let dx=v.x-u.x,dy=v.y-u.y;return {dx,dy,m:Math.hypot(dx,dy),angle:Math.atan2(-dy,dx)*180/Math.PI}}
function rRank(m){if(!m)return 5;if(m.m<.00001)return 2;if(m.dx>=0&&m.dy>=0)return 0;if(m.dx<=0&&m.dy<=0)return 4;return m.dx>0?1:3}
// === セクター星評価ルール v2：変更はこのブロックに集約 ===
const STAR_RULES = Object.freeze({weeks:2, tradingDays:21});
function engineSectorStars(sector, ds, prices, dailyPrices){
 const history=engineRHistory(sector,ds,STAR_RULES.weeks,prices), latest=history.at(-1);
 const moves=history.slice(1).map((v,i)=>rMove(history[i],v));
 const window=ds.slice(-(STAR_RULES.tradingDays+1));
 const absolute=engineRaw(dailyPrices,sector[0],window).at(-1), benchmark=engineRaw(dailyPrices,'SPY',window).at(-1);
 const checks=[
  {label:'改善中または先導（モメンタム0以上・必須）', pass:latest?latest.y>=0:null},
  {label:`直近${STAR_RULES.weeks}週連続で右上（↗）`,pass:moves.every(Boolean)?moves.every(m=>rRank(m)===0):null},
  {label:'1M絶対騰落率・対S&P500ともにプラス',pass:window.length===STAR_RULES.tradingDays+1&&Number.isFinite(absolute)&&Number.isFinite(benchmark)?absolute>0&&absolute-benchmark>0:null}
 ];
 // 必須条件：モメンタムが負またはデータ不足なら星なし。
 return {checks,score:checks[0].pass===true?checks.filter(c=>c.pass===true).length:0};
}
// === 星評価ルールここまで ===
// === 弱気評価ルール v1：強気とは独立して変更可能 ===
const BEAR_RULES = Object.freeze({weeks:2,tradingDays:21});
function engineSectorBearish(sector,ds, prices, dailyPrices){
 const history=engineRHistory(sector,ds,BEAR_RULES.weeks,prices),latest=history.at(-1);
 const moves=history.slice(1).map((v,i)=>rMove(history[i],v));
 const window=ds.slice(-(BEAR_RULES.tradingDays+1));
 const absolute=engineRaw(dailyPrices,sector[0],window).at(-1),benchmark=engineRaw(dailyPrices,'SPY',window).at(-1);
 const checks=[
  {label:'弱体化または出遅れ（モメンタム0未満・必須）',pass:latest?latest.y<0:null},
  {label:`直近${BEAR_RULES.weeks}週連続で左下（↙）`,pass:moves.every(Boolean)?moves.every(m=>rRank(m)===4):null},
  {label:'1M絶対騰落率・対S&P500ともにマイナス',pass:window.length===BEAR_RULES.tradingDays+1&&Number.isFinite(absolute)&&Number.isFinite(benchmark)?absolute<0&&absolute-benchmark<0:null}
 ];
 return {checks,score:checks[0].pass===true?checks.filter(c=>c.pass===true).length:0};
}
// === 弱気評価ルールここまで ===
function engineForecastSeries(sec,ds,prices){let q=ds.map(d=>{let a=prices[sec]?.[d],b=prices.SPY[d];return a>0&&b>0?a/b:NaN}),out=[],g=0,l=0,n=0,ema=NaN,en=0,es=0;for(let i=0;i<q.length;i++){let z=q[i]-q[i-1];if(!Number.isFinite(z)){g=l=n=0}else if(n<14){g+=Math.max(z,0);l+=Math.max(-z,0);if(++n===14){g/=14;l/=14}}else{g=(g*13+Math.max(z,0))/14;l=(l*13+Math.max(-z,0))/14}let r=n>=14?(g+l===0?50:l===0?100:100-100/(1+g/l)):NaN,x=100*(q[i]/q[i-20]-1),y=x-100*(q[i-5]/q[i-25]-1);if(!Number.isFinite(q[i])){ema=NaN;en=0;es=0}else if(en<50){es+=q[i];if(++en===50)ema=es/50}else{ema+=(q[i]-ema)*2/51;en++}let prev=out[i-5]?.ema,t=en>=55&&prev>0?100*(ema/prev-1):NaN;out.push({x,y,r,ema,t})}return out}

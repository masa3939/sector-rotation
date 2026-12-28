// M4: daily complete cross-sections, annual frozen fit, population standardization.
let ridgeCache=new WeakMap();
function ridgeFit(ds,prices,series,h,last){
 const year=ds[last].slice(0,4),id=h+':'+year;let cache=ridgeCache.get(series);if(!cache){cache=new Map();ridgeCache.set(series,cache)}if(cache.has(id))return cache.get(id);
 const keys=Object.keys(series),rows=[];let cutoff=ds.findIndex(d=>d.startsWith(year));
 const lower=String(Number(year)-5)+'-01-01',first=ds.findIndex(d=>d>=lower);
 for(let i=Math.max(0,first);i+1+h<cutoff;i++){let fs=keys.map(k=>{let p=series[k][i];return [p.t,p.x,p.y,p.r]}),rs=keys.map(k=>100*(prices[k]?.[ds[i+1+h]]/prices[k]?.[ds[i+1]]-1));if(keys.length!==11||!fs.every(f=>f.every(Number.isFinite))||!rs.every(Number.isFinite))continue;let avg=rs.reduce((a,b)=>a+b,0)/11;fs.forEach((f,j)=>rows.push({f,y:rs[j]-avg}));}
 if(!rows.length){cache.set(id,null);return null}let n=rows.length,mu=[0,1,2,3].map(j=>rows.reduce((a,r)=>a+r.f[j],0)/n),sd=mu.map((m,j)=>Math.sqrt(rows.reduce((a,r)=>a+(r.f[j]-m)**2,0)/n)||1),ym=rows.reduce((a,r)=>a+r.y,0)/n,A=Array.from({length:4},(_,i)=>Array.from({length:5},(_,j)=>i===j?100:0));
 for(let r of rows){let z=r.f.map((v,j)=>(v-mu[j])/sd[j]);for(let i=0;i<4;i++){for(let j=0;j<4;j++)A[i][j]+=z[i]*z[j];A[i][4]+=z[i]*(r.y-ym)}}
 for(let i=0;i<4;i++){let d=A[i][i];for(let j=i;j<5;j++)A[i][j]/=d;for(let k=0;k<4;k++)if(k!==i){let v=A[k][i];for(let j=i;j<5;j++)A[k][j]-=v*A[i][j]}}
 let model={mu,sd,ym,b:A.map(r=>r[4])};cache.set(id,model);return model;
}
function ridgePredict(model,f){return model.ym+f.reduce((a,v,j)=>a+(v-model.mu[j])/model.sd[j]*model.b[j],0)}
let ridgeErrorCache=new WeakMap();
function ridgeInterval(ds,prices,series,h,last){
 let cache=ridgeErrorCache.get(series);if(!cache){cache=new Map();ridgeErrorCache.set(series,cache)}
 let state=cache.get(h);if(!state){state={next:0,days:[],sorted:[],count:0};cache.set(h,state)}
 const keys=Object.keys(series),limit=last-1-h;
 for(;state.next<=limit;state.next++){let i=state.next,fs=keys.map(k=>{let p=series[k][i];return [p.t,p.x,p.y,p.r]}),rs=keys.map(k=>100*(prices[k]?.[ds[i+1+h]]/prices[k]?.[ds[i+1]]-1));if(keys.length!==11||!fs.every(f=>f.every(Number.isFinite))||!rs.every(Number.isFinite))continue;let model=ridgeFit(ds,prices,series,h,i);if(!model)continue;let pred=fs.map(f=>ridgePredict(model,f)),pm=pred.reduce((a,b)=>a+b,0)/11,rm=rs.reduce((a,b)=>a+b,0)/11;state.days.push({i,errors:rs.map((r,j)=>r-rm-pred[j]+pm)});}
 let days=state.days.filter(d=>d.i<=limit);if(days.length<63)return null;
 if(state.count!==days.length){state.sorted=days.flatMap(d=>d.errors).sort((a,b)=>a-b);state.count=days.length}let a=state.sorted,q=p=>{let x=(a.length-1)*p,i=Math.floor(x);return a[i]+(a[Math.min(i+1,a.length-1)]-a[i])*(x-i)};return [q(.1),q(.9)];
}
function oppCompute(ds,prices,series,h,asof=ds.length-1,prepared=null){
 const keys=Object.keys(series),last=asof===-1?ds.length-1:asof,feature=p=>p?[p.t,p.x,p.y,p.r]:[],valid=f=>f.length===4&&f.every(Number.isFinite),pool=prepared?prepared.filter(p=>p.mature<=last):[];
 if(!prepared)for(let i=0;i+1+h<=last;i+=5){let base=keys.map(k=>prices[k]?.[ds[i+1]]);if(!base.every(v=>Number.isFinite(v)&&v>0))continue;let paths=keys.map(()=>[]),ok=true;for(let j=1;j<=h;j++){let r=keys.map((k,n)=>100*(prices[k]?.[ds[i+1+j]]/base[n]-1));if(!r.every(Number.isFinite)){ok=false;break}let avg=r.reduce((a,b)=>a+b,0)/keys.length;r.forEach((v,n)=>paths[n].push(v-avg))}if(!ok)continue;keys.forEach((k,n)=>{let f=feature(series[k][i]);if(valid(f))pool.push({mature:i+1+h,f,r:paths[n].at(-1),risk:-Math.min(0,...paths[n])})})}
 if(asof===-1)return pool;if(pool.length<60)return [];let model=ridgeFit(ds,prices,series,h,last);if(!model)return [];let scales=[0,1,2,3].map(j=>{let m=pool.reduce((a,p)=>a+p.f[j],0)/pool.length;return Math.sqrt(pool.reduce((a,p)=>a+(p.f[j]-m)**2,0)/pool.length)||1});let mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
 let rows=keys.flatMap(k=>{let f=feature(series[k][last]);if(!valid(f))return [];let near=pool.map(p=>({p,d:p.f.reduce((a,v,j)=>a+((v-f[j])/scales[j])**2,0)})).sort((a,b)=>a.d-b.d).slice(0,60).map(v=>v.p),r=near.map(p=>p.r).sort((a,b)=>a-b),q=p=>{let x=(r.length-1)*p,i=Math.floor(x);return r[i]+(r[Math.min(i+1,r.length-1)]-r[i])*(x-i)};return [{k,mean:ridgePredict(model,f),risk:mean(near.map(p=>p.risk)),lo:q(.1),hi:q(.9),trend:f[0],n:near.length}]});
 if(rows.length!==11)return [];let center=mean(rows.map(r=>r.mean)),interval=ridgeInterval(ds,prices,series,h,last);for(let r of rows){r.mean-=center;r.lo=interval?r.mean+interval[0]:null;r.hi=interval?r.mean+interval[1]:null;}return rows;
}


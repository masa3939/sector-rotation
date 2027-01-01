// 079-50: display-only weekly abstraction, fixed data bounds, view-dependent fit.
function sector3d69(canvas,rows,index,mode,selection,angle,tilt){
 const w=canvas.clientWidth;if(!w)return;const h=Math.round(w*.88),dpr=Math.min(3,devicePixelRatio||1);canvas.style.height=h+'px';canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const c=canvas.getContext('2d');c.scale(dpr,dpr);
 const css=getComputedStyle(canvas),fg=css.getPropertyValue('--fg').trim(),grid=css.getPropertyValue('--muted').trim(),window=rows.slice(Math.max(0,index-59),index+1),scale=rows.slice(-119);
 const sx=Math.max(.5,...scale.flatMap(r=>r.xy.filter(Boolean).map(p=>Math.abs(p.x)))),sy=Math.max(.5,...scale.flatMap(r=>r.xy.filter(Boolean).map(p=>Math.abs(p.y)))),sz=Math.max(.1,...scale.map(r=>Math.abs(r[mode])).filter(Number.isFinite));
 const a=angle*Math.PI/180,b=tilt*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),sb=Math.sin(b),cb=Math.cos(b),k=Math.min((w-28)/(2*(Math.abs(ca)+Math.abs(sa))),(h-30)/(2*((Math.abs(sa)+Math.abs(ca))*sb+1.2*cb)));
 const p=(x,y,z)=>[w/2+k*(x*ca-y*sa),h/2-k*((x*sa+y*ca)*sb+z*cb)];
 function line(u,v,color,alpha=1,width=1){c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(...u);c.lineTo(...v);c.stroke();c.globalAlpha=1;}
 function poly(points,col,alpha=1){c.globalAlpha=alpha;c.fillStyle=col;c.beginPath();c.moveTo(...points[0]);points.slice(1).forEach(q=>c.lineTo(...q));c.closePath();c.fill();c.globalAlpha=1;}
 const current=rows[index];if(!Number.isFinite(current[mode])){c.fillStyle=fg;c.font='13px sans-serif';c.fillText('市場強度のデータ不足',12,20);return;}const z=current[mode]/sz;
 for(const [x0,y0,x1,y1,q] of [[-1,0,0,1,1],[0,0,1,1,2],[-1,-1,0,0,3],[0,-1,1,0,4]])poly([[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(v=>p(...v,z)),css.getPropertyValue('--q'+q).trim(),.65);
 if(tilt!==90)for(const zz of [-1,0,1])for(const n of [-1,0,1]){line(p(n,-1,zz),p(n,1,zz),grid,.18);line(p(-1,n,zz),p(1,n,zz),grid,.18);}
 line(p(0,0,-1.2),p(0,0,1.2),fg,.55);line(p(-1,0,z),p(1,0,z),fg,.5);line(p(0,-1,z),p(0,1,z),fg,.5);
 const label=(q,text,col)=>{c.fillStyle=col;c.font='11px sans-serif';c.fillText(text,Math.max(2,Math.min(w-c.measureText(text).width-2,q[0]+4)),Math.max(12,Math.min(h-3,q[1]-5)));};
 // Convex quadratic smoothing in 3D; endpoints exact, no future points.
 function drawRun(run,col){if(!run.length)return;const sampled=run.filter((_,i)=>i===0||(run.length-1-i)%5===0);const pts=[sampled[0]];for(let j=1;j<sampled.length-1;j++){const u=sampled[j-1],v=sampled[j],t=sampled[j+1],start=j===1?u:u.map((n,i)=>(n+v[i])/2),end=v.map((n,i)=>(n+t[i])/2);for(let m=1;m<=6;m++){const f=m/6;pts.push(start.map((n,i)=>(1-f)**2*n+2*f*(1-f)*v[i]+f*f*end[i]));}}if(sampled.length>1)pts.push(sampled.at(-1));const q=pts.map(v=>p(...v));for(let j=1;j<q.length;j++){const t=j/(q.length-1);line(q[j-1],q[j],col,.12+.75*t,.6+4*t);}const tip=q.at(-1);let base=q.slice(0,-1).reverse().find(v=>Math.hypot(tip[0]-v[0],tip[1]-v[1])>3);if(base){const d=Math.atan2(tip[1]-base[1],tip[0]-base[0]);poly([tip,[tip[0]-11*Math.cos(d-.48),tip[1]-11*Math.sin(d-.48)],[tip[0]-11*Math.cos(d+.48),tip[1]-11*Math.sin(d+.48)]],col);}else{c.fillStyle=col;c.beginPath();c.arc(...tip,3,0,Math.PI*2);c.fill();}}
 S.forEach((s,j)=>{if(!selection.has(s[0]))return;const col=sectorColor(s[0]);let run=[];for(const r of window){const xy=r.xy[j];if(xy&&Number.isFinite(r[mode]))run.push([xy.x/sx,xy.y/sy,r[mode]/sz]);else{drawRun(run,col);run=[];}}drawRun(run,col);if(run.length)label(p(...run.at(-1)),s[1],col);});
 const center=p(0,0,z);c.fillStyle=fg;c.beginPath();c.arc(...center,3.5,0,Math.PI*2);c.fill();label(center,'S&P500',fg);
 if(tilt===90)for(const [x,y,t] of [[-.82,.9,'改善中'],[.55,.9,'先導'],[-.82,-.85,'出遅れ'],[.55,-.85,'弱体化']])label(p(x,y,z),t,fg);
}

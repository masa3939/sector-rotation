// 079-50: display-only weekly abstraction, fixed data bounds, view-dependent fit.
function sector3d69(canvas,rows,index,mode,selection,angle,tilt,sharedScale,mini=false){
 const actual=canvas.clientWidth;if(!actual)return;const w=mini?360:actual;const h=Math.round(w*.88),dpr=Math.min(3,devicePixelRatio||1);const ratio=actual/w;canvas.style.height=Math.round(h*ratio)+'px';canvas.width=Math.round(actual*dpr);canvas.height=Math.round(h*ratio*dpr);const c=canvas.getContext('2d');c.scale(dpr*ratio,dpr*ratio);
 if(!mini){c.fillStyle='#F0F2F5';c.fillRect(w*30/360,w*15/360,w*300/360,w*270/360);}
 const fg='#475569',grid='#94A3B8',axis='#64748B',quadrants=['#dce9fa','#d9f0e5','#f5dce3','#f6ebd2'],window=Array.from({length:Math.min(20,Math.floor(index)+1)},(_,j)=>replaySample72(rows,index-Math.min(19,Math.floor(index))+j)),scale=rows.slice(-119);
 const {sx,sy}=sharedScale,sz=Math.max(.1,...scale.map(r=>Math.abs(r[mode])).filter(Number.isFinite));
 const a=angle*Math.PI/180,b=tilt*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),sb=Math.sin(b),cb=Math.cos(b),k=Math.min((w-28)/(2*(Math.abs(ca)+Math.abs(sa))),(h-30)/(2*((Math.abs(sa)+Math.abs(ca))*sb+1.2*cb)));
 const p=(x,y,z)=>[w/2+k*(x*ca-y*sa),h/2-k*((x*sa+y*ca)*sb+z*cb)];
 function line(u,v,color,alpha=1,width=1){c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(...u);c.lineTo(...v);c.stroke();c.globalAlpha=1;}
 function poly(points,col,alpha=1){c.globalAlpha=alpha;c.fillStyle=col;c.beginPath();c.moveTo(...points[0]);points.slice(1).forEach(q=>c.lineTo(...q));c.closePath();c.fill();c.globalAlpha=1;}
 const current=replaySample72(rows,index);if(!Number.isFinite(current[mode])){c.fillStyle=fg;c.font='13px sans-serif';if(!mini)c.fillText('市場強度のデータ不足',12,20);return;}const z=current[mode]/sz;
 for(const [x0,y0,x1,y1,q] of [[-1,0,0,1,1],[0,0,1,1,2],[-1,-1,0,0,3],[0,-1,1,0,4]])poly([[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(v=>p(...v,z)),quadrants[q-1],1);
 if(tilt!==90)for(const zz of [-1,0,1])for(const n of [-1,0,1]){line(p(n,-1,zz),p(n,1,zz),grid,1,1);line(p(-1,n,zz),p(1,n,zz),grid,1,1);}
 line(p(0,0,-1.2),p(0,0,1.2),axis,1,1.4);line(p(-1,0,z),p(1,0,z),axis,1,1);line(p(0,-1,z),p(0,1,z),axis,1,1);
 const label=(q,text,col)=>{if(mini)return;c.fillStyle=col;c.font='11px sans-serif';c.fillText(text,Math.max(2,Math.min(w-c.measureText(text).width-2,q[0]+4)),Math.max(12,Math.min(h-3,q[1]-5)));};
 // Convex quadratic smoothing in 3D; endpoints exact, no future points.
 // Smooth the weekly anchors in 3D, then form a single screen-space ribbon.
 function drawRun(run,col){if(!run.length)return;const anchors=run.filter((_,i)=>i===0||(run.length-1-i)%5===0);let sm=anchors;for(let pass=0;pass<3;pass++)sm=sm.map((v,i)=>i===0||i===sm.length-1?v:v.map((n,j)=>.2*n+.4*sm[i-1][j]+.4*sm[i+1][j]));
 const projected=[];for(let i=1;i<sm.length;i++){const a=sm[i-1],b=sm[i],u=sm[i-2]||a,v=sm[i+1]||b;for(let j=0;j<=24;j++){const t=j/24,f=1-t,q=a.map((n,k)=>f*f*f*n+3*f*f*t*(n+(b[k]-u[k])/6)+3*f*t*t*(b[k]-(v[k]-a[k])/6)+t*t*t*b[k]);const pt=p(...bound(q));if(!projected.length||Math.hypot(pt[0]-projected.at(-1)[0],pt[1]-projected.at(-1)[1])>.001)projected.push(pt);}}
 const shape=trail(projected);if(!shape){const tip=p(...bound(run.at(-1)));c.fillStyle=col;c.beginPath();c.arc(...tip,2,0,Math.PI*2);c.fill();return;}
 const {q,lengths,total,tip,base,head}=shape,left=[],right=[];for(let i=0;i<q.length;i++){const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=lengths[i]/total,r=.15+3.1*t;left.push([q[i][0]-(b[1]-a[1])/d*r,q[i][1]+(b[0]-a[0])/d*r]);right.push([q[i][0]+(b[1]-a[1])/d*r,q[i][1]-(b[0]-a[0])/d*r]);}
 const dx=tip[0]-base[0],dy=tip[1]-base[1],d=Math.hypot(dx,dy)||1,hw=Math.min(6,head*.65);const outline=[...left,[base[0]-dy/d*hw,base[1]+dx/d*hw],tip,[base[0]+dy/d*hw,base[1]-dx/d*hw],...right.reverse()];
 const first=q[0],last=tip;let fill=col;if(Math.hypot(last[0]-first[0],last[1]-first[1])>1){fill=c.createLinearGradient(...first,...last);const rgba=(a)=>{const hex=col.match(/^#([0-9a-f]{6})$/i);return hex?`rgba(${parseInt(hex[1].slice(0,2),16)},${parseInt(hex[1].slice(2,4),16)},${parseInt(hex[1].slice(4,6),16)},${a})`:col;};fill.addColorStop(0,rgba(.08));fill.addColorStop(1,rgba(.85));}poly(outline,fill);
 }
 // Out-of-range points use a radial boundary indicator, not a changed data value.
 function bound(q){const f=Math.min(1,1/(Math.abs(q[0])||1e-9),1/(Math.abs(q[1])||1e-9));return [q[0]*f,q[1]*f,q[2]];}

 S.forEach((s,j)=>{if(!selection.has(s[0]))return;const col=sectorColor(s[0]);let run=[];for(const r of window){const xy=r.xy[j];if(xy&&Number.isFinite(r[mode]))run.push([xy.x/sx,xy.y/sy,r[mode]/sz]);else{drawRun(run,col);run=[];}}drawRun(run,col);if(run.length)label(p(...bound(run.at(-1))),s[1],col);});
 if(tilt<89){const tip=p(0,0,1.2);line([tip[0]-4,tip[1]+7],tip,axis,1,1.4);line([tip[0]+4,tip[1]+7],tip,axis,1,1.4);label([tip[0],tip[1]+12],'市場強度',fg);}const center=p(0,0,z);c.fillStyle=fg;c.beginPath();c.arc(...center,3.5,0,Math.PI*2);c.fill();label(center,'S&P500',fg);
 if(tilt===90)for(const [x,y,t] of [[-.82,.9,'改善中'],[.55,.9,'先導'],[-.82,-.85,'出遅れ'],[.55,-.85,'弱体化']])label(p(x,y,z),t,fg);
}

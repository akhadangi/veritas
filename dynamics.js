/* Descriptive dynamics on the observed annual citation graph. Calendar-year units. */
(function(root){'use strict';
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
function observations(series,year){return [...new Map(series.filter(p=>Number.isInteger(p.year)&&p.year<year&&Number.isFinite(p.count)&&p.count>=0).map(p=>[p.year,p.count]))].sort((a,b)=>a[0]-b[0]).map(([x,y])=>({x,y}));}
function linear(p){if(p.length<2)return null;const x=mean(p.map(q=>q.x)),y=mean(p.map(q=>q.y)),xx=p.reduce((s,q)=>s+(q.x-x)**2,0);if(!xx)return null;const slope=p.reduce((s,q)=>s+(q.x-x)*(q.y-y),0)/xx;const predict=t=>y+slope*(t-x);const sst=p.reduce((s,q)=>s+(q.y-y)**2,0),sse=p.reduce((s,q)=>s+(q.y-predict(q.x))**2,0);return {slope,r2:sst>0?Math.max(0,Math.min(1,1-sse/sst)):null,n:p.length,start:p[0].x,end:p.at(-1).x,points:[{x:p[0].x,y:predict(p[0].x)},{x:p.at(-1).x,y:predict(p.at(-1).x)}]};}
function analyze(series,year){const points=observations(series,year),map=new Map(points.map(p=>[p.x,p.y])),annual=[],jerk=[],smooth=[],smoothJerk=[],turns=[];for(const p of points){const a=map.get(p.x-1),b=map.get(p.x-2);if(a!==undefined){annual.push({x:p.x,y:p.y-a});if(b!==undefined)jerk.push({x:p.x,y:p.y-2*a+b});}const w=[-2,-1,0,1,2].map(d=>map.get(p.x+d));if(w.every(Number.isFinite)){// OLS quadratic v(t+d)=b0+b1*d+b2*d² on symmetric five-year window
 const slope=(-2*w[0]-w[1]+w[3]+2*w[4])/10;const second=(2*w[0]-w[1]-2*w[2]-w[3]+2*w[4])/7;
 smooth.push({x:p.x,y:slope});smoothJerk.push({x:p.x,y:second});}}
 for(let i=1;i<smooth.length;i++){const a=smooth[i-1],b=smooth[i];if(b.x!==a.x+1)continue;if(a.y>0&&b.y<0||a.y<0&&b.y>0)turns.push({year:a.x+a.y/(a.y-b.y),kind:a.y>0?'Estimated local maximum':'Estimated local minimum'});}
 // A zero derivative plateau between opposite signs is a turning interval; gaps break detection.
 for(let i=1;i<smooth.length-1;i++){if(smooth[i].y!==0||smooth[i-1].y===0)continue;let j=i;while(j+1<smooth.length&&smooth[j+1].x===smooth[j].x+1&&smooth[j+1].y===0)j++;const a=smooth[i-1],b=smooth[j+1];if(b&&smooth[i].x===a.x+1&&b.x===smooth[j].x+1&&a.y*b.y<0)turns.push({year:(smooth[i].x+smooth[j].x)/2,from:smooth[i].x,to:smooth[j].x,kind:a.y>0?'Estimated local maximum':'Estimated local minimum'});i=j;}
 turns.sort((a,b)=>a.year-b.year);
 const horizons=[2,3,5,10,'all'].map(w=>{const selected=w==='all'?points:Array.from({length:w},(_,i)=>({x:year-w+i,y:map.get(year-w+i)}));const fit=selected.every(p=>Number.isFinite(p.y))?linear(selected):null;return {window:w,label:w==='all'?'Career acceleration':w===2?'Annual acceleration':`${w}-year acceleration`,fit};});
 const peak=points.length?Math.max(...points.map(p=>p.y)):null,peakYears=points.filter(p=>p.y===peak).map(p=>p.x),latest=map.get(year-1),latestJerk=jerk.find(p=>p.x===year-1)?.y??null;
 return {points,annual,jerk,smooth,smoothJerk,turns,horizons,peak,peakYears,latestJerk,retention:peak>0&&latest!==undefined?100*latest/peak:null};}
const api={observations,linear,analyze};if(typeof module!=='undefined')module.exports=api;else root.VeritasDynamics=api;
})(globalThis);

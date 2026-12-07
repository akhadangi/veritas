/* VERITAS metrics v0.2: no network or AI. */
(function(root){'use strict';
const sum=a=>a.reduce((s,n)=>s+n,0), valid=n=>Number.isFinite(n)&&n>=0, avg=a=>a.length?sum(a)/a.length:null;
function annual(series,year){
 const map=new Map(series.filter(x=>Number.isInteger(x.year)&&valid(x.count)).map(x=>[x.year,x.count]));
 const get=y=>map.has(y)?map.get(y):null; const last=get(year-1), prev=get(year-2), third=get(year-3);
 const growth=last!==null&&prev>0?(last-prev)/prev*100:null;
 const base=prev!==null&&third!==null?(prev+third)/2:null;
 const momentum=last!==null&&base!==null?(last+5)/(base+5):null;
 const acceleration=last!==null&&prev!==null?last-prev:null;
 const completed=[...map].filter(([y])=>y<year).sort((a,b)=>a[0]-b[0]);
 return {last,prev,third,growth,base,momentum,acceleration,current:get(year),peak:completed.length?Math.max(...completed.map(x=>x[1])):null};
}
function age(p,now=new Date()){
 if(!valid(p.citations)||!Number.isInteger(p.year)||p.year<1000||p.year>now.getUTCFullYear())return null;
 const t=now.getTime();
 if(typeof p.dateText==='string'){const match=p.dateText.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/);if(match){const [,y,m,d]=match.map(Number),dt=new Date(Date.UTC(y,m-1,d));if(dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d&&y===p.year&&dt.getTime()<=t){const days=(t-dt.getTime())/86400000;const estimate=days>=30?p.citations*365.2425/days:null;return {estimate,low:estimate,high:estimate,days,exactDate:true};}}}
 const start=Date.UTC(p.year,0,1), end=Date.UTC(p.year+1,0,1)-1;
 if(t<start)return null; const max=(t-start)/86400000, min=Math.max(0,(t-end)/86400000);
 const est=Math.max(0,(t-(start+Math.min(t,end))/2)/86400000);
 if(p.year===now.getUTCFullYear()||est<30)return {estimate:null,low:null,high:null,days:est};
 return {estimate:p.citations*365.2425/est,low:max>0?p.citations*365.2425/max:null,high:min>0?p.citations*365.2425/min:null,days:est};
}
function profile(papers,now=new Date()){
 const known=papers.filter(p=>valid(p.citations)), sorted=known.map(p=>p.citations).sort((a,b)=>b-a), total=sum(sorted), n=known.length;
 const h=sorted.filter((c,i)=>c>=i+1).length; let g=0,cs=0; sorted.forEach((c,i)=>{cs+=c;if(cs>=(i+1)**2)g=i+1});
 const recent=known.filter(p=>Number.isInteger(p.year)&&p.year>=now.getUTCFullYear()-3&&p.year<now.getUTCFullYear());
 const rates=known.map(p=>age(p,now)?.estimate).filter(valid).sort((a,b)=>a-b);
 const med=rates.length?(rates[Math.floor((rates.length-1)/2)]+rates[Math.ceil((rates.length-1)/2)])/2:null;
 const concentration=total?sum(sorted.slice(0,Math.max(1,Math.ceil(n*.1))))/total*100:null;
 const breadth=total&&n>1?Math.exp(-sum(sorted.filter(c=>c>0).map(c=>c/total*Math.log(c/total)))):total?1:null;
 const vIndex=rates.length?rates.slice().reverse().filter((r,i)=>r>=i+1).length:null;
 return {n,total,h,g,vIndex,medianVelocity:med,rateN:rates.length,concentration,breadth,recentN:recent.length,recentMean:avg(recent.map(p=>p.citations)),citedShare:n?known.filter(p=>p.citations>0).length/n*100:null};
}
function snapshotDelta(a,b){const days=(b.at-a.at)/86400000;return days>=7&&valid(a.total)&&valid(b.total)?{days,delta:b.total-a.total,per30:(b.total-a.total)*30/days}:null;}
const api={annual,age,profile,snapshotDelta}; if(typeof module!=='undefined')module.exports=api; else root.VeritasMetrics=api;
})(globalThis);

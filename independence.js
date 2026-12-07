/* Scholar-only, observed citation edges. Name-based categories are provisional. */
(function(root){'use strict';
const normalize=s=>String(s||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').trim().replace(/\s+/g,' ');
function cluster(href,base='https://scholar.google.com/'){try{const u=new URL(href,base);const c=u.searchParams.get('cites');return u.origin==='https://scholar.google.com'&&u.pathname==='/scholar'&&/^\d+$/.test(c||'')?c:null;}catch{return null;}}
function profileId(href){try{const u=new URL(href,'https://scholar.google.com/');return u.origin==='https://scholar.google.com'&&u.pathname==='/citations'?u.searchParams.get('user'):null;}catch{return null;}}
function names(raw,links=[],source='Scholar display'){raw=String(raw||'').trim();const truncated=/…|\.\.\.|\bet al\.?\b|\bothers\b/i.test(raw);const parts=raw.replace(/…|\.\.\.|\bet al\.?|\bothers\b/gi,'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);const list=parts.filter(x=>normalize(x).split(' ').length>=2).map(name=>{const matches=links.filter(l=>normalize(l.name)===normalize(name));return {name,id:matches.length===1?matches[0].id:null};});return {raw,list,complete:!truncated&&list.length>0&&list.length===parts.length,source};}
function tokens(s){return normalize(s).replace(/^(dr|prof|professor)\s+/,'').split(' ').filter(Boolean);}
function match(a,b){if(!a||!b)return false;if(a.id&&b.id)return a.id===b.id;const x=tokens(a.name),y=tokens(b.name);if(x.length<2||y.length<2||x.at(-1)!==y.at(-1))return false;if(x.join(' ')===y.join(' '))return true;const p=x[0],q=y[0];if(p===q)return true;const init=s=>s.length===1; // Compact uppercase initial strings, not short given names.
 const compact=(o,t)=>t.length<=3&&String(o.name).split(/\s+/)[0].replace(/\./g,'')===t.toUpperCase();
 return p[0]===q[0]&&(init(p)||init(q)||compact(a,p)||compact(b,q));}
const categories=['direct','coauthor','network','independent','unknown'];
const labels={direct:'Possible direct self-citation',coauthor:'Possible coauthor overlap',network:'Possible prior-network overlap',independent:'Apparent independence',unknown:'Unresolved'};
function classify(target,record,portfolio,aliases=[]){const a=record.authors?.list||[],b=target.authors?.list||[];const focal=[{name:target.profileName||'',id:target.profileId||null},...aliases.map(name=>({name}))].filter(x=>tokens(x.name).length>=2||x.id);const hit=(group)=>a.flatMap(x=>group.filter(y=>match(x,y)).map(y=>({citing:x.name,target:y.name,linked:!!x.id&&x.id===y.id})));let hits=hit(focal);if(hits.length)return {kind:'direct',hits};hits=hit(b);if(hits.length)return {kind:'coauthor',hits};if(!focal.length||!a.length||!record.authors?.complete||!target.authors?.complete)return {kind:'unknown',hits:[],reason:'Missing or truncated author names'};if(!Number.isInteger(record.year))return {kind:'unknown',hits:[],reason:'Citing publication year unavailable'};const prior=portfolio.filter(p=>Number.isInteger(p.year)&&p.year<record.year).flatMap(p=>p.authors?.list||names(p.authors).list);hits=hit(prior);if(hits.length)return {kind:'network',hits};return {kind:'independent',hits:[],reason:'No visible name match in target or observed earlier portfolio'};}
// Separate evidence axes: a missing year does not prevent a direct-name assessment.
function assess(target,record,portfolio,aliases=[],currentYear=Infinity){
 const a=record.authors?.list||[],b=target.authors?.list||[];
 const focal=[{name:target.profileName||'',id:target.profileId||null},...aliases.map(name=>({name}))].filter(x=>tokens(x.name).length>=2||x.id);
 const hit=group=>a.flatMap(x=>group.filter(y=>match(x,y)).map(y=>({citing:x.name,target:y.name,linked:!!x.id&&x.id===y.id})));
 const status=(hits,complete)=>({status:hits.length?'overlap':complete?'no-visible-match':'unresolved',hits});
 const full=!!record.authors?.complete&&a.length>0;
 const direct=status(hit(focal),full&&focal.length>0);
 const other=b.filter(x=>!focal.some(y=>match(x,y)));
 const coauthor=status(hit(other),full&&!!target.authors?.complete&&b.length>0&&focal.length>0);
 const validYear=Number.isInteger(record.year)&&record.year>=1800&&record.year<=currentYear;
 const prior=validYear?portfolio.filter(p=>Number.isInteger(p.year)&&p.year<record.year).flatMap(p=>p.authors?.list||names(p.authors).list).filter(x=>!focal.some(y=>match(x,y))):[];
 const network=status(hit(prior),full&&validYear&&prior.length>0);
 return {direct,coauthor,network};
}
// Only reuse complete author evidence for the same stable result identity, title and year.
// A complete-looking record must contain every visible old name in order; conflicting IDs prevent reuse.
function reuseAuthors(record,candidates){
 if(record.authors?.complete||!record.resultId||record.id!=='id:'+record.resultId||!Number.isInteger(record.year))return record;
 const a=record.authors?.list||[];if(!a.length)return record;
 const matches=candidates.filter(r=>r.id===record.id&&r.resultId===record.resultId&&r.year===record.year&&normalize(r.title)===normalize(record.title)&&r.authors?.complete&&r.authors.list?.length);
 const compatible=matches.filter(r=>{let j=0;for(const x of a){while(j<r.authors.list.length&&!match(x,r.authors.list[j]))j++;if(j===r.authors.list.length)return false;j++;}return true;});
 if(!compatible.length)return record;
 const best=compatible[0];if(compatible.some(r=>r.authors.list.length!==best.authors.list.length||r.authors.list.some((x,i)=>!match(x,best.authors.list[i]))))return record;
 return {...record,authors:{...best.authors,source:best.authors.source+' · same-result reuse'},authorReused:true};
}
function diagnostics(rows){
 const unknown=rows.filter(r=>r.kind==='unknown'),axes={};for(const k of ['direct','coauthor','network']){const c={overlap:0,'no-visible-match':0,unresolved:0,linked:0};for(const r of rows){const a=r.assessment?.[k];if(a){c[a.status]++;if(a.hits.some(h=>h.linked))c.linked++;}}axes[k]=c;}
 const uids=new Set(unknown.map(r=>r.resultId?'id:'+r.resultId:r.id));const unresolvedAuthors=unknown.filter(r=>!r.authors?.complete);
 return {axes,uniqueCitingWorks:new Set(rows.map(r=>r.resultId?'id:'+r.resultId:r.id)).size,uniqueUnresolvedWorks:uids.size,incompleteCitingAuthors:unresolvedAuthors.length,uniqueIncompleteCitingWorks:new Set(unresolvedAuthors.map(r=>r.resultId?'id:'+r.resultId:r.id)).size,missingTargetOrOther:unknown.filter(r=>r.authors?.complete&&r.reason!=='Citing publication year unavailable').length,missingYearOnly:unknown.filter(r=>r.reason==='Citing publication year unavailable').length,visiblePriorOverlapAmongUnresolved:unknown.filter(r=>r.assessment?.network.status==='overlap').length,reused:rows.filter(r=>r.authorReused).length};
}
function parseResults(doc){return [...doc.querySelectorAll('.gs_r.gs_or, .gs_r.gs_scl')].map(e=>{const title=e.querySelector('.gs_rt')?.textContent?.trim().replace(/^\[(?:PDF|HTML|CITATION|BOOK)\]\s*/i,'')||'',m=e.querySelector('.gs_a'),meta=m?.textContent?.trim()||'',parts=meta.split(/\s+[-–—]\s+/),links=[...(m?.querySelectorAll('a[href]')||[])].map(a=>({name:a.textContent.trim(),id:profileId(a.getAttribute('href'))})).filter(x=>x.id),raw=parts.length>=2?parts[0]:'',publication=parts[1]||'',ys=[...publication.matchAll(/\b(?:18|19|20)\d{2}\b/g)],year=ys.length?Number(ys.at(-1)[0]):null,venue=publication.replace(/[,\s]*(?:18|19|20)\d{2}.*$/,'').trim();const id=e.getAttribute('data-cid')||e.getAttribute('data-did');return {id:id?'id:'+id:'meta:'+normalize(title)+'|'+normalize(raw)+'|'+(year||''),title,authors:names(raw,links),year,venue,searchUrl:'https://scholar.google.com/scholar?q='+encodeURIComponent(title)};}).filter(r=>r.title);}
function merge(old,r){if(!old)return r;const manual=/BibTeX|Manual list|user supplied|Scholar Cite|local publication reuse/.test(old.authors?.source||'');const keep=manual||old.authors?.complete&&!r.authors?.complete||(old.authors?.complete===r.authors?.complete&&(old.authors?.list?.length||0)>(r.authors?.list?.length||0));return {...old,...r,authors:keep?old.authors:r.authors,year:r.year??old.year,venue:r.venue||old.venue,resultId:r.resultId||old.resultId,source:r.source||old.source};}
function summarize(targets,portfolio,aliases,now,M,D,evidencePool=targets){const byId=new Map();for(const t of evidencePool)for(const r of t.records||[])if(r.resultId&&r.authors?.complete){if(!byId.has(r.id))byId.set(r.id,[]);byId.get(r.id).push(r);}const counts=Object.fromEntries(categories.map(k=>[k,0])),years=new Map(),rows=[],papers=[],indPapers=[];let undated=0;for(const t of targets){const tc=Object.fromEntries(categories.map(k=>[k,0]));for(const original of t.records||[]){const r=reuseAuthors(original,byId.get(original.id)||[]);const result=classify(t,r,portfolio,aliases);counts[result.kind]++;tc[result.kind]++;rows.push({...r,...result,assessment:assess(t,r,portfolio,aliases,now.getUTCFullYear()),cluster:t.cluster,target:t.title});if(Number.isInteger(r.year)&&r.year>=1800&&r.year<=now.getUTCFullYear()){if(!years.has(r.year))years.set(r.year,{year:r.year,count:0,independent:0,unknown:0});const y=years.get(r.year);y.count++;if(result.kind==='independent')y.independent++;if(result.kind==='unknown')y.unknown++;}else undated++;}const n=(t.records||[]).length;if(n){papers.push({title:t.title,year:t.year,citations:n});indPapers.push({title:t.title,year:t.year,citations:tc.independent});}}
 const total=rows.length,known=total-counts.unknown,series=[...years.values()].sort((a,b)=>a.year-b.year),indSeries=series.map(y=>({year:y.year,count:y.independent})),allSeries=series.map(y=>({year:y.year,count:y.count})),y=now.getUTCFullYear();const observedTargets=targets.filter(t=>t.records?.length);const comparable=observedTargets.filter(t=>Number.isFinite(t.citations)&&t.citations>0);const expected=comparable.reduce((s,t)=>s+t.citations,0),capturedComparable=comparable.reduce((s,t)=>s+t.records.length,0);return {comparableCountsValid:observedTargets.length>0&&observedTargets.every(t=>Number.isFinite(t.citations)&&t.citations>0&&t.records.length<=t.citations),diagnostics:diagnostics(rows),counts,total,known,share:known?100*counts.independent/known:null,coverage:total?100*known/total:null,lower:total?100*counts.independent/total:null,upper:total?100*(counts.independent+counts.unknown)/total:null,rows,series,undated,expected,capturedComparable,observedTargets:observedTargets.length,all:{portfolio:M.profile(papers,now),annual:M.annual(allSeries,y),dynamics:D.analyze(allSeries,y)},ind:{portfolio:M.profile(indPapers,now),annual:M.annual(indSeries,y),dynamics:D.analyze(indSeries,y)}};}
// Presentation-only comparison of visible names. No year, completeness or ID requirement.
// This is deliberately separate from the strict independence metric and its evidence rows.
function nameChart(rows,targets,portfolio,aliases=[]){
 const counts=Object.fromEntries(categories.map(k=>[k,0]));
 const usable=a=>(a||[]).filter(x=>tokens(x.name).length>=2).map(x=>({name:x.name}));
 const byCluster=new Map(targets.map(t=>[t.cluster,t]));
 const network=usable(portfolio.flatMap(p=>p.authors?.list||names(p.authors).list));
 const overlap=(a,b)=>a.some(x=>b.some(y=>match(x,y)));
 for(const row of rows){
  const t=byCluster.get(row.cluster),a=usable(row.authors?.list);
  const focal=usable([{name:t?.profileName},...aliases.map(name=>({name}))]);
  const b=usable(t?.authors?.list);
  const kind=!a.length||!focal.length?'unknown':overlap(a,focal)?'direct':overlap(a,b)?'coauthor':overlap(a,network)?'network':'independent';
  counts[kind]++;
 }
 const total=rows.length;
 return {counts,total,share:total?100*counts.independent/total:null};
}
const api={normalize,cluster,profileId,names,match,classify,assess,reuseAuthors,diagnostics,parseResults,merge,summarize,nameChart,categories,labels};if(typeof module!=='undefined')module.exports=api;else root.VeritasIndependence=api;
})(globalThis);

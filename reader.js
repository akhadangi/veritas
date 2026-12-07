(function(root){'use strict';
const text=e=>e?.textContent?.trim()||'';
function number(s){s=String(s??'').trim();if(!/^\d[\d,\.\s\u00a0\u202f]*$/.test(s))return null;const v=Number(s.replace(/[^\d]/g,''));return Number.isSafeInteger(v)?v:null;}
function paperCount(row){
 const a=row.querySelector('.gsc_a_ac'),cell=row.querySelector('.gsc_a_c')||a?.parentElement;
 if(!a)return {count:null,kind:'unknown'};
 const raw=text(a);
 if(a.matches('s,del')||a.querySelector('s,del')||a.closest('s,del')||a.style.textDecorationLine==='line-through'||a.style.textDecoration==='line-through')return {count:null,kind:'crossed-out'};
 const n=number(raw);if(n!==null)return {count:n,kind:'numeric'};
 if(/^\d[\d,.\s\u00a0\u202f]*\s*\*$/.test(raw)){const marked=number(raw.replace(/\*$/,''));if(marked!==null)return {count:marked,kind:'marked'};}
 // Only recognize Scholar's standard empty citation anchor inside its citation cell.
 if(!raw&&cell?.classList.contains('gsc_a_c')&&!text(cell)&&!a.getAttribute('href')&&!a.getAttribute('title')&&!a.getAttribute('aria-label')&&!a.querySelector('*'))return {count:0,kind:'uncited-cell'};
 return {count:null,kind:'unknown'};
}
function year(s){return /^\d{4}$/.test(s.trim())?Number(s):null;}
function graph(scope){
 if(!scope)return [];
 const years=[...scope.querySelectorAll('.gsc_g_t')].map(e=>year(text(e))).filter(y=>y!==null);
 const bars=[...scope.querySelectorAll('.gsc_g_a')];const result=new Map();
 for(const a of bars){const count=number(text(a.querySelector('.gsc_g_al')));let y=null;try{const u=new URL(a.getAttribute('href')||'',location.href);const lo=u.searchParams.get('as_ylo'),hi=u.searchParams.get('as_yhi');if(lo&&lo===hi)y=year(lo);}catch{} if(y===null){const explicit=a.getAttribute('data-year');if(explicit)y=year(explicit);}if(y!==null&&count!==null)result.set(y,count);}
 if(result.size===bars.length&&result.size)return [...result].map(([year,count])=>({year,count})).sort((a,b)=>a.year-b.year);
 // Positional alignment only when there is exactly one bar per labelled year.
 const counts=[...scope.querySelectorAll('.gsc_g_al')].map(e=>number(text(e)));
 if(years.length&&years.length===counts.length&&new Set(years).size===years.length&&counts.every(n=>n!==null))return years.map((year,i)=>({year,count:counts[i]})).sort((a,b)=>a.year-b.year);
 return [...result].map(([year,count])=>({year,count})).sort((a,b)=>a.year-b.year);
}
function read(doc=document){
 const detail=doc.querySelector('#gsc_oci_title');
 const profile=doc.querySelector('#gsc_prf_in');
 if(detail){const fields=[...doc.querySelectorAll('.gsc_oci_field')];const date=fields.find(e=>/^(publication date|publication year|date)$/i.test(text(e)));const dateText=text(date?.nextElementSibling);const match=dateText.match(/\b(\d{4})\b/);const countEl=[...doc.querySelectorAll('#gsc_oci_table a')].find(a=>/cites=/.test(a.getAttribute('href')||'')&&/\d/.test(text(a))&&!a.classList.contains('gsc_g_a'));const countMatch=text(countEl).match(/[\d][\d,\.\s\u00a0\u202f]*/);return {type:'paper',name:text(detail),papers:[],series:graph(doc.querySelector('#gsc_oci_graph')||doc.querySelector('#gsc_oci_table')),total:countMatch?number(countMatch[0]):null,year:match?Number(match[1]):null,dateText,authors:text(fields.find(e=>/^(authors|author)$/i.test(text(e)))?.nextElementSibling),citeUrl:countEl?.href||''};}
 if(!profile)return null;
 const papers=[...doc.querySelectorAll('#gsc_a_b .gsc_a_tr, #gsc_a_t .gsc_a_tr')].map(r=>{const a=r.querySelector('.gsc_a_at'),c=r.querySelector('.gsc_a_ac'),parsed=paperCount(r);return {title:text(a),url:a?.href||'',year:year(text(r.querySelector('.gsc_a_y'))),citations:parsed.count,citationCountKind:parsed.kind,authors:text(r.querySelector('.gs_gray')),citeUrl:c?.href||''};}).filter(p=>p.title);
 const total=number(text(doc.querySelector('#gsc_rsb_st tbody tr:first-child .gsc_rsb_std')||doc.querySelector('#gsc_rsb_st tr:nth-child(2) .gsc_rsb_std')));
 const more=doc.querySelector('#gsc_bpf_more');const complete=!!more&&more.disabled&&!doc.querySelector('#gsc_a_sp[style*="display: block"]');
 const scopes=[...doc.querySelectorAll('#gsc_rsb_cit #gsc_g, #gsc_g, #gsc_rsb_cit')];const series=scopes.map(graph).sort((a,b)=>b.length-a.length)[0]||[];
 return {type:'profile',name:text(profile),papers,total,series,complete};
}
root.VeritasReader={read,graph,number};
})(globalThis);

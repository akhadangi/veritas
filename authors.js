/* Local author resolution. BibTeX subset: braced or quoted literal fields, one record. */
(function(root){'use strict';
function field(s,name){const re=new RegExp('(?:^|[,\\n])\\s*'+name+'\\s*=\\s*','i'),m=re.exec(s);if(!m)return '';let i=m.index+m[0].length,open=s[i],close=open==='{'?'}':open==='"'?'"':null;if(!close)return '';let depth=0,out='';for(i++;i<s.length;i++){const c=s[i];if(c==='\\'){out+=c+(s[++i]||'');continue;}if(c===close&&depth===0)return out;if(c==='{')depth++;if(c==='}')depth--;out+=c;}return '';}
function clean(s){return String(s||'').replace(/\\["'`^~=.uvHckbdtr]\s*\{?([A-Za-z])\}?/g,'$1').replace(/\\&/g,'&').replace(/[{}]/g,'').trim();}
function parse(input){const s=String(input||'').trim();if(!s)return null;if(/^@/m.test(s)){if((s.match(/^\s*@\w+\s*[{(]/gm)||[]).length!==1)return null;const raw=field(s,'author'),title=clean(field(s,'title'));if(!raw)return null;const chunks=raw.split(/\s+and\s+/i).map(clean);const names=chunks.map(n=>{const p=n.split(',').map(x=>x.trim());return p.length===2?`${p[1]} ${p[0]}`:p.length===3?`${p[2]} ${p[0]} ${p[1]}`:n;});const y=clean(field(s,'year'));return {title,raw:names.join('; '),source:'BibTeX',year:/^(?:18|19|20)\d{2}$/.test(y)?Number(y):null};}return {title:'',raw:s.replace(/\r?\n/g,'; '),source:'Manual list'};}
function titleKey(s){return String(s||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();}
function sameTitle(a,b){return !!titleKey(a)&&titleKey(a)===titleKey(b);}
function compatibleTitle(expected,actual){const e=titleKey(expected),a=titleKey(actual);return sameTitle(expected,actual)||/…|\.\.\.$/.test(expected)&&e.length>=60&&e.split(' ').length>=8&&a.startsWith(e+' ');}
function batch(input){return String(input||'').split(/(?=^\s*@\w+\s*[{(])/m).map(s=>s.trim()).filter(s=>/^@/m.test(s)).map(parse).filter(r=>r?.title&&r.raw);}
const api={parse,batch,titleKey,sameTitle,compatibleTitle};if(typeof module!=='undefined')module.exports=api;else root.VeritasAuthors=api;
})(globalThis);

"""Exercise actual service-worker handler and mocked IndexedDB using synthetic provider responses.
No live requests, API key, or external network needed. The Chrome messaging boundary is mocked.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1150,'height':1000});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content((p/'tests'/'scholar-fixture.html').read_text())
    page.evaluate('''()=>{window.testURL='https://scholar.google.com/citations?user=demo&hl=en';const base=document.createElement('base');base.href=window.testURL;document.head.prepend(base);document.querySelector('#gsc_prf_in').textContent='Alice Smith';document.querySelector('.gsc_a_tr .gs_gray').textContent='Alice Smith, ...';window.importScripts=()=>{};window.requests=[];window.credits=12;window.allowed=false;window.listeners=[];window.chrome={runtime:{id:'fixture-extension',getURL:s=>'chrome-extension://fixture-extension/'+s,onMessage:{addListener(fn){window.handler=fn}},async sendMessage(m){return await dispatch(m,window.testURL)},async openOptionsPage(){window.optionsOpened=true}},permissions:{async contains(){return window.allowed}},storage:{local:{data:{},async get(k){const d=this.data;return k===null?{...d}:Object.fromEntries((Array.isArray(k)?k:[k]).map(x=>[x,d[x]]))},async set(v){Object.assign(this.data,v);for(const cb of listeners)cb(Object.fromEntries(Object.keys(v).map(k=>[k,{newValue:v[k]}])),'local')},async remove(k){for(const x of (Array.isArray(k)?k:[k]))delete this.data[x]}},onChanged:{addListener(fn){listeners.push(fn)}}}};window.dispatch=(m,url=window.testURL,tab=1)=>new Promise(resolve=>handler(m,{id:'fixture-extension',url,tab:{id:tab}},resolve));window.fetch=async (url)=>{const u=new URL(url);if(u.origin!=='https://serpapi.com')throw Error('Unexpected origin');if(u.searchParams.get('api_key')!=='TESTKEY123456')return new Response('{}',{status:401});if(u.pathname==='/account.json'){return Response.json({total_searches_left:credits,searches_per_month:250,this_month_usage:250-credits,plan_name:'Fixture free plan',api_key:'TESTKEY123456'});}requests.push(Object.fromEntries([...u.searchParams].filter(([k])=>k!=='api_key')));if(credits<=0)return new Response('{}',{status:429});credits--;const eng=u.searchParams.get('engine');if(eng==='google_scholar_author')return Response.json({search_metadata:{status:'Success'},citation:{title:'Adaptive graph methods',authors:'Alice Smith, Bob Jones',total_citations:{cited_by:{cites_id:'123'}}}});if(eng==='google_scholar_cite'&&u.searchParams.get('q')==='U12320')return Response.json({search_metadata:{status:'Success'},search_parameters:{engine:eng,q:'U12320'},citations:[{title:'APA',snippet:'White, G., & Grey, H. (2025). Example citing U12320. Journal.'},{title:'MLA',snippet:'White, Grace, and Henry Grey. \"Example citing U12320.\" Journal (2025).'}]});if(eng==='google_scholar_cite')return Response.json({search_metadata:{status:'Success'},links:[{name:'BibTeX',link:'https://scholar.googleusercontent.com/scholar.bib?q=fixture'}]});const c=u.searchParams.get('cites'),start=Number(u.searchParams.get('start'));if(window.failSearch)return new Response('{}',{status:429});const rows=[['S','A Smith, ...',2023],['B','B Jones, Y White',2024],['X','X White, Y White',2025],['U','G White, ...',2025]].map(([id,a,y])=>({result_id:id+c+start,title:'Example citing '+id+c+start,publication_info:{summary:a+' - Example journal, '+y+' - example.org'}}));return Response.json({search_metadata:{status:'Success'},organic_results:rows,serpapi_pagination:start===0?{next:'https://serpapi.com/search.json?engine=google_scholar&cites='+c+'&start=20'}:{}});};}''')
    page.evaluate("""()=>{const stores=new Map();const db={createObjectStore(n){stores.set(n,new Map())},transaction(n){const tx={objectStore(){const map=stores.get(n);const op=fn=>{const r={};queueMicrotask(()=>{r.result=fn();tx.oncomplete?.()});return r};return {get:k=>op(()=>map.get(k)),put:(v,k)=>op(()=>map.set(k,structuredClone(v))),delete:k=>op(()=>map.delete(k)),clear:()=>op(()=>map.clear()),count:()=>op(()=>map.size)}}};return tx}};Object.defineProperty(window,'indexedDB',{value:{open(){const r={result:db};queueMicrotask(()=>{r.onupgradeneeded?.();r.onsuccess?.()});return r}}});if(!crypto.randomUUID)Object.defineProperty(crypto,'randomUUID',{value:()=>Math.random().toString(36)});}""")
    for name in ['metrics.js','reader.js','trend.js','dynamics.js','methodology.js','authors.js','independence.js','serp-engine.js','serp-ui.js','serp-worker.js','impact.js']:
        page.add_script_tag(content=(p/name).read_text().replace('location.href','globalThis.testURL') if name=='impact.js' else (p/name).read_text())
    def msg(t,**args):return page.evaluate('m=>dispatch(m)',dict(type='api.'+t,**args))
    def setting(t,**args):return page.evaluate('m=>dispatch(m,"chrome-extension://fixture-extension/api-settings.html")',dict(type='api.'+t,**args))
    assert msg('config')['data']['configured'] is False
    assert msg('openSettings')['ok'] and page.evaluate('window.optionsOpened')
    assert msg('saveKey',key='TESTKEY123456')['ok'] is False
    assert setting('saveKey',key='TESTKEY123456')['ok']
    assert msg('account')['ok'] is False
    page.evaluate('window.allowed=true')
    acc=msg('account');assert acc['data']['remaining']==12 and 'api_key' not in acc['data']
    assert page.evaluate('requests.length')==0
    r=page.locator('#veritas-impact');r.get_by_role('tab',name='Independence').click();r.get_by_role('button',name='Check connection & credits').click();r.get_by_text('Account checked.',exact=True).wait_for();r.get_by_role('combobox',name='Analysis mode').select_option('custom');r.get_by_role('spinbutton',name='Maximum API requests').fill('2');r.get_by_role('spinbutton',name='Maximum API requests').press('Tab');r.get_by_role('combobox',name='Publication scope').select_option('Choose publications' if False else 'selected');r.locator('.apiSelectList input').first.check();page.on('dialog',lambda dialog:dialog.accept());r.get_by_role('button',name='Start citation independence analysis').click();r.get_by_text('Request budget reached.',exact=False).first.wait_for(timeout=15000)
    assert page.evaluate('requests.length')==2
    job=msg('job')['data'];assert job['spent']==2 and job['details']==1 and job['pages']==1 and job['records']==4
    assert r.locator('.hero .signature').first.get_by_text('VERITAS V-index').count()==1
    assert r.locator('.spectrumHero .spectrumRow').count()==5
    assert r.get_by_text('4 captured relationships',exact=False).count()>=1
    assert page.evaluate("Object.values(chrome.storage.local.data).some(v=>JSON.stringify(v).includes('TESTKEY123456'))") is False
    assert page.evaluate("chrome.storage.local.data['vi10target:demo:123'].authors.complete") is True
    page.wait_for_function("!document.querySelector('#veritas-impact').shadowRoot.querySelector('.apiPrimary').disabled");page.wait_for_timeout(300)
    r.locator('.apiPanel').screenshot(path=str(p.parent/'veritas-v011-api-panel.png'))
    # Resume in a fresh budget: cached first page replay costs zero, then fetch page 2.
    r.get_by_role('button',name='Start citation independence analysis').click();r.get_by_text('Accessible result pages exhausted',exact=False).first.wait_for(timeout=15000)
    j=msg('job')['data'];assert j['spent']==1 and j['cacheHits']>=1 and j['pages']==2
    assert page.evaluate('requests.length')==3
    assert page.evaluate("Object.keys(chrome.storage.local.data).filter(k=>k.startsWith('vi10edge:123:')).length")==8
    # Replay full cache, no searches. No duplication.
    r.get_by_role('button',name='Start citation independence analysis').click();page.wait_for_function("document.querySelector('#veritas-impact').shadowRoot.querySelector('.apiProgress strong').textContent.startsWith('0 / 2') && document.querySelector('#veritas-impact').shadowRoot.querySelector('.apiProgress strong').textContent.includes('done')",timeout=15000)
    assert page.evaluate('requests.length')==3
    assert msg('job')['data']['cacheHits']==2
    page.wait_for_function("!document.querySelector('#veritas-impact').shadowRoot.querySelector('.apiPrimary').disabled");page.wait_for_timeout(300)
    r.locator('.apiPanel').screenshot(path=str(p.parent/'veritas-v011-api-cached.png'))
    # Bibliography request: explicit separate request, allowed destination only.
    rr=r.locator('.indRecord').filter(has_text='Example citing U1230');rr.get_by_text('Resolve author list',exact=True).click();rr.get_by_role('button',name='Get Scholar BibTeX link',exact=False).click();rr.get_by_role('link',name='Open Scholar BibTeX export',exact=False).wait_for();assert page.evaluate('requests.length')==4
    rr.locator('textarea').fill('@article{x,title={Example citing U1230},author={White, G and Grey, H}}');rr.get_by_role('button',name='Save resolved authors').click();page.wait_for_function("chrome.storage.local.data['vi10edge:123:id:U1230'].authors.complete")
    # Existing paid recovery integrates with the same local relationship storage.
    page.wait_for_function("!document.querySelector('#veritas-impact').shadowRoot.querySelector('.apiRecoveryPrimary').disabled")
    page.evaluate("""()=>{const d=chrome.storage.local.data;d['vi10target:demo:777']={...d['vi10target:demo:123'],cluster:'777',title:'Second target',citations:1};d['vi10edge:777:id:U12320']=structuredClone(d['vi10edge:123:id:U12320']);}""")
    before=page.evaluate('requests.length');r.get_by_role('button',name='Check connection & credits').click();r.get_by_text('Account checked.',exact=True).wait_for();r.get_by_role('combobox',name='Author recovery budget').select_option('1');r.get_by_role('button',name='Start intelligent author recovery').click();r.get_by_text('Author recovery queue exhausted.',exact=True).first.wait_for(timeout=15000)
    st=msg('job')['data'];assert st['spent']==1 and st['recovered']==2 and st['before']==2 and st['after']==0 and st['phase']=='done',st
    page.wait_for_function("!document.querySelector('#veritas-impact').shadowRoot.querySelector('.apiRecoveryPrimary').disabled")
    r.locator('.apiPanel').screenshot(path=str(p.parent/'veritas-v012-recovery-panel.png'))
    assert page.evaluate('requests.length')==before+1
    assert page.evaluate("chrome.storage.local.data['vi10edge:123:id:U12320'].authors.list[0].name")=='Grace White'
    assert page.evaluate("chrome.storage.local.data['vi10edge:777:id:U12320'].authors.complete") is True
    # Recover a known local author list without key, account check, or paid search.
    page.evaluate("""()=>{const d=chrome.storage.local.data;d['vi10edge:123:id:LOCAL']={id:'id:LOCAL',resultId:'LOCAL',title:'Local example',year:2024,authors:VeritasIndependence.names('J Black…')};}""")
    local=msg('recoverStart',budget=0,portfolio=[{'title':'Local example','year':2024,'authors':'John Black, Mary Green'}])['data'];assert local['local']==1 and local['spent']==0 and local['phase']=='done',local
    assert page.evaluate('requests.length')==before+1
    assert page.evaluate("chrome.storage.local.data['vi10edge:123:id:LOCAL'].authors.complete") is True
    # Import previously retrieved formatted Cite JSON without requesting SerpApi.
    page.evaluate("""()=>{chrome.storage.local.data['vi10edge:123:id:IMPORT']={id:'id:IMPORT',resultId:'IMPORT',title:'Imported example',year:null,authors:VeritasIndependence.names('J Black…')};}""")
    response={'search_metadata':{'status':'Success'},'search_parameters':{'engine':'google_scholar_cite','q':'IMPORT'},'citations':[{'title':'APA','snippet':'Black, J., & Green, M. (2024). Imported example. Journal.'},{'title':'Chicago','snippet':'Black, John, and Mary Green. "Imported example." Journal (2024).'}]}
    assert msg('importCite',data=response)['data']['updated']==1
    assert page.evaluate("chrome.storage.local.data['vi10edge:123:id:IMPORT'].year")==2024
    assert page.evaluate('requests.length')==before+1
    # Budget cap with multiple distinct works, cached insufficient responses, and no new retries.
    page.evaluate("""()=>{const d=chrome.storage.local.data;for(const id of ['BAD1','BAD2'])d['vi10edge:123:id:'+id]={id:'id:'+id,resultId:id,title:'Unresolved '+id,year:2024,authors:VeritasIndependence.names('J Black…')};}""")
    start=msg('recoverStart',budget=1,portfolio=[])['data'];a=msg('step',id=start['id'])['data'];assert a['spent']==1 and a['failed']==1 and a['phase']=='running';a=msg('step',id=start['id'])['data'];assert a['spent']==1 and a['phase']=='done' and a['remaining']==1
    count=page.evaluate('requests.length');start=msg('recoverStart',budget=1,portfolio=[])['data'];a=msg('step',id=start['id'])['data'];assert a['spent']==0 and a['cacheHits']==1 and page.evaluate('requests.length')==count;a=msg('step',id=start['id'])['data'];assert a['spent']==1 and a['phase']=='done' and a['failed']==2
    # An explicit retry reopens a legacy failed cache entry without clearing other pages.
    page.evaluate("""async()=>{await put('pages','cite-recovery:BAD1',{title:'Unresolved BAD1',recovery:null});window.credits=12;const original=window.fetch;window.fetch=async u=>{const x=new URL(u);if(x.searchParams.get('engine')==='google_scholar_cite'&&x.searchParams.get('q')==='BAD1'){requests.push({engine:'google_scholar_cite',q:'BAD1'});credits--;return Response.json({search_metadata:{status:'Success',id:'example'},search_parameters:{engine:'google_scholar_cite',q:'BAD1'},citations:[{title:'APA',snippet:'Black, J., & Green, M. (2024). Unresolved BAD1. Journal.'},{title:'Chicago',snippet:'Black, John, and Mary Green. \"Unresolved BAD1.\" Journal (2024).'}]});}return original(u);};}""")
    start=msg('recoverStart',budget=1,portfolio=[],retryFailed=True)['data'];a=msg('step',id=start['id'])['data'];assert a['spent']==1 and a['retried']==1 and a['recovered']==1,a
    a=msg('step',id=start['id'])['data'];assert a['spent']==1 and a['phase']=='done',a
    assert page.evaluate("chrome.storage.local.data['vi10edge:123:id:BAD1'].authors.complete") is True
    diag=msg('recoveryDiagnostics',portfolio=[])['data'];assert any(w['resultId']=='BAD2' and w['cacheStatus']=='insufficient' for w in diag['works']),diag
    assert 'TESTKEY123456' not in str(diag)
    # Year-only recovery leaves original authors unchanged.
    page.evaluate("""()=>{chrome.storage.local.data['vi10edge:123:id:YEAR']={id:'id:YEAR',resultId:'YEAR',title:'Missing year example',year:null,authors:VeritasIndependence.names('J Black, M Green')};}""")
    response={'search_metadata':{'status':'Success'},'search_parameters':{'engine':'google_scholar_cite','q':'YEAR'},'citations':[{'title':'APA','snippet':'Black, J., & Green, M. (2024). Missing year example. Journal.'},{'title':'Harvard','snippet':'Black, J. and Green, M., 2024. Missing year example. Journal.'}]}
    assert msg('importCite',data=response)['data']['updated']==1
    assert page.evaluate("chrome.storage.local.data['vi10edge:123:id:YEAR'].year")==2024
    assert page.evaluate("chrome.storage.local.data['vi10edge:123:id:YEAR'].authors.raw")=='J Black, M Green'
    # Direct handler caps and failures; no implicit retries, no off-origin fetch.
    t={'cluster':'456','title':'New optimization methods','profileName':'Alice Smith','year':2024,'citations':300,'url':'https://scholar.google.com/citations?citation_for_view=demo:b','rawAuthors':'Alice Smith, Chris Brown'}
    assert msg('start',budget=251,targets=[t])['ok'] is False
    page.evaluate('window.failSearch=true')
    new=msg('start',budget=1,targets=[t],resolve=False)['data'];st=msg('step',id=new['id'])['data'];assert st['phase']=='stopped' and st['spent']==1 and 'quota' in st['message'];before=page.evaluate('requests.length');msg('step',id=new['id']);assert page.evaluate('requests.length')==before
    assert setting('removeKey')['ok'];assert msg('account')['ok'] is False
    assert not errors,errors
    print('SerpApi browser fixture passed: settings isolation, permission, free quota checks, capped target resolution + retrieval, mocked IndexedDB page cache, repeat reuse, pagination, deduplication, separate BibTeX request, capped automatic Cite recovery across two relationships, zero-credit local recovery, imported Cite JSON and year restoration, rate-limit stop, no retries and original dashboard.')
    browser.close()

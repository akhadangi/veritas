from playwright.sync_api import sync_playwright
from pathlib import Path
p=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);errors=[]
 page=b.new_page(viewport={'width':1100,'height':1000});page.on('pageerror',lambda e:errors.append(str(e)));page.set_content((p/'tests'/'scholar-fixture.html').read_text());page.evaluate('''()=>{window.testURL='https://scholar.google.com/citations?user=demo';window.chrome={storage:{local:{data:{},async get(k){if(k===null)return {...this.data};return Object.fromEntries((Array.isArray(k)?k:[k]).map(x=>[x,this.data[x]]))},async set(v){Object.assign(this.data,v)},async remove(k){delete this.data[k]}},onChanged:{addListener(){}}}}}''')
 # Broader synthetic annual history to exercise quadratic and smoothing modes.
 page.evaluate('''()=>{const ys=document.querySelector('#gsc_g>div:first-child'),bs=document.querySelector('#gsc_g>div:nth-child(2)');for(const [y,c] of [[2017,20],[2018,40],[2019,38],[2020,75],[2021,65],[2022,92]].reverse()){const s=document.createElement('span');s.className='gsc_g_t';s.textContent=y;ys.prepend(s);const a=document.createElement('a');a.className='gsc_g_a';const n=document.createElement('span');n.className='gsc_g_al';n.textContent=c;a.append(n);bs.prepend(a);}}''')
 for n in ['metrics.js','reader.js','trend.js','dynamics.js','methodology.js','authors.js','independence.js','serp-engine.js','serp-ui.js','impact.js']:
  s=(p/n).read_text();s=s.replace('location.href','globalThis.testURL') if n=='impact.js' else s
  page.add_script_tag(content=s)
 root=page.locator('#veritas-impact');root.wait_for();root.get_by_text('VERITAS V-index',exact=True).first.wait_for();assert root.get_by_text('1.88×',exact=True).count()==1;assert root.get_by_role('tab',name='Outside influence').count()==0
 assert root.locator('.signature').get_by_text('2',exact=True).count()==1
 assert root.locator('.heroSpark [data-trend=true]').count()==1
 root.locator('.hero').screenshot(path=str(p.parent/'veritas-v011-header.png'))

 root.get_by_role('tab',name='Citation Dynamics').click();assert root.locator('.spectrumHero .spectrumRow').count()==5;assert root.locator('.body .spectrumRow').count()==5
 assert root.get_by_role('img',name='Citation velocity · selected regression').count()==1
 assert root.get_by_role('img',name='Smoothed acceleration · citations/year²').count()==1
 assert root.get_by_role('img',name='Citation jerk · citations/year³',exact=True).count()==1
 assert root.get_by_role('img',name='Smoothed citation jerk · citations/year³').count()==1
 assert root.get_by_text('Regression R²',exact=True).count()==1
 root.get_by_role('combobox',name='Regression horizon').select_option('2');assert root.locator('.body .lightmetric').filter(has_text='Selected acceleration').locator('strong').inner_text()=='+90.0'
 root.get_by_role('combobox',name='Regression horizon').select_option('10');assert root.locator('.body .lightmetric').filter(has_text='Selected acceleration').locator('strong').inner_text()=='—'
 root.get_by_role('combobox',name='Regression horizon').select_option('all');root.locator('.body').evaluate('(e)=>e.scrollIntoView()');root.locator('.body').screenshot(path=str(p.parent/'veritas-v011-dynamics.png'))
 root.locator('.hero').evaluate('(e)=>e.scrollIntoView()');root.locator('.hero').screenshot(path=str(p.parent/'veritas-v011-header.png'))
 root.get_by_role('tab',name='Curves').click();assert root.get_by_role('img',name='Citation velocity · annual counts').count()==1
 root.get_by_role('combobox',name='Trendline').last.select_option('quadratic');assert root.locator('.curvegrid [data-trend=true]').count()==5
 assert root.get_by_role('combobox',name='Trendline').first.input_value()=='quadratic'
 page.locator('#veritas-impact').evaluate('(e)=>e.shadowRoot.querySelector(".body").scrollIntoView()');page.screenshot(path=str(p.parent/'veritas-v011-curves.png'),full_page=True)
 root.get_by_role('combobox',name='Trendline').last.select_option('off');assert root.locator('[data-trend=true]').count()==0;assert root.locator('[data-shaded=true]').count()>0
 root.get_by_role('tab',name='Portfolio').click();root.get_by_role('textbox',name='Filter papers').fill('adaptive');assert root.get_by_text('New optimization methods',exact=True).count()==0;assert root.get_by_role('button',name='Audit',exact=True).count()==0
 root.get_by_role('textbox',name='Filter papers').fill('');page.evaluate('''()=>{const r=document.querySelector('#gsc_a_b .gsc_a_tr').cloneNode(true);r.querySelector('.gsc_a_at').textContent='Additional paper';document.querySelector('#gsc_a_b').append(r);}''');root.get_by_text('Additional paper',exact=True).wait_for()
 assert root.locator('.signature').get_by_text('3',exact=True).count()==1
 assert root.get_by_role('button',name='Recalculate metrics').count()==0
 assert root.locator('.freshness,.recalcStatus').count()==0
 assert root.get_by_role('tab',name='Portfolio').get_attribute('aria-selected')=='true'
 assert root.locator('.signature').get_by_text('3',exact=True).count()==1
 root.get_by_role('tab',name='Methodology').click();assert root.locator('.methodSection').count()==13;assert root.locator('.formula').count()==47;assert root.locator('.formula math').count()>50;assert root.locator('math mfrac').count()>15
 assert root.locator('math').filter(has_text='max').count()>0
 assert root.locator('.foot').get_by_role('link',name='afshin.xyz').get_attribute('href')=='https://afshin.xyz'
 assert 'Created by Afshin Khadangi' in root.locator('.foot').inner_text()
 assert 'No LLM' not in root.inner_text();assert 'background crawling' not in root.inner_text()
 root.locator('.methodology').evaluate('(e)=>e.scrollIntoView()');root.locator('#method-3').screenshot(path=str(p.parent/'veritas-v011-methodology.png'))
 root.get_by_role('tab',name='Portfolio').click();page.evaluate('''()=>{const r=document.querySelector('#gsc_a_b .gsc_a_tr').cloneNode(true);r.querySelector('.gsc_a_at').textContent='Automatically loaded paper';document.querySelector('#gsc_a_b').append(r)}''');root.get_by_text('Automatically loaded paper',exact=True).wait_for();assert root.locator('.signature').get_by_text('4',exact=True).count()==1

 # Sparse cohort years and Scholar count markup: zero, unknown, marked, crossed out.
 page.evaluate("""()=>{const table=document.querySelector('#gsc_a_b');for(const [title,year,markup] of [['Uncited paper',2002,'<a class="gsc_a_ac"></a>'],['Unknown count',2003,'<a class="gsc_a_ac" href="?cites=8"></a>'],['Marked count',2010,'<a class="gsc_a_ac">15*</a>'],['Crossed out',2011,'<a class="gsc_a_ac"><s>50</s></a>'],['No count anchor',2012,'']]){const r=document.createElement('tr');r.className='gsc_a_tr';r.innerHTML='<td><a class="gsc_a_at">'+title+'</a></td><td class="gsc_a_c">'+markup+'</td><td class="gsc_a_y">'+year+'</td>';table.append(r)}}""")
 root.get_by_text('Uncited paper',exact=True).wait_for()
 kinds=page.evaluate('()=>Object.fromEntries(VeritasReader.read().papers.map(p=>[p.title,[p.citations,p.citationCountKind]]))')
 assert kinds['Uncited paper']==[0,'uncited-cell'];assert kinds['Unknown count']==[None,'unknown'];assert kinds['Marked count']==[15,'marked'];assert kinds['Crossed out']==[None,'crossed-out'];assert kinds['No count anchor']==[None,'unknown']
 cohort=root.get_by_role('img',name='Mean lifetime citations by publication cohort');assert cohort.locator('[data-shaded=true]').count()==0;assert cohort.locator('[data-cohort-point=true]').count()==5;assert cohort.locator('[data-trend=true]').count()==1
 assert cohort.locator('[data-cohort-size="3"]').count()==1
 root.get_by_role('combobox',name='Cohort trend').select_option('off');assert cohort.locator('[data-trend=true]').count()==0
 root.get_by_role('combobox',name='Cohort trend').select_option('quadratic');assert cohort.locator('[data-trend=true]').count()==1
 root.get_by_role('combobox',name='Cohort trend').select_option('linear');cohort.evaluate('(e)=>e.scrollIntoView({block:"center"})');page.screenshot(path=str(p.parent/'veritas-v011-cohort.png'),full_page=False)
 root.get_by_role('tab',name='Snapshots').click();root.get_by_role('button',name='Save snapshot').click();root.get_by_text('Snapshot saved locally.').wait_for();assert not errors,errors
 print('Browser fixtures passed: header indices, shaded curves, trend selector, paused outside influence, portfolio, automatic updates, count parsing, sparse cohort scatter and regression, creator link, 47 MathML panels and snapshots.')
 b.close()

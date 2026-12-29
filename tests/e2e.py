# Browser tests. Run from the project root after "npm run build": npm run test:e2e
import subprocess,time,os
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['node','node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3100'],stdout=subprocess.DEVNULL);time.sleep(5)
B='http://127.0.0.1:3100';out='test-artifacts/screenshots';os.makedirs(out,exist_ok=True);errs=[]
def ok(n,c):print('PASS' if c else 'FAIL',n)
def enter_demo(p):
 if p.get_by_role('button',name='تسجيل الدخول',exact=True).is_visible():
  p.locator('#demo-user').fill('demo@mizan.example')
  p.locator('#demo-code').fill('Mizan-2026')
  p.get_by_role('button',name='تسجيل الدخول',exact=True).click()
  p.get_by_role('button',name='خصوصية الأرصدة').wait_for()
def nav(p,t):p.locator('nav button',has_text=t).click();p.wait_for_timeout(400)
try:
 with sync_playwright() as s:
  br=s.chromium.launch(**({"executable_path":os.environ["PLAYWRIGHT_CHROMIUM_EXECUTABLE"]} if os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE") else {}))
  for w,h in [(390,844),(430,932),(768,1024),(1440,900),(1920,1080)]:
   p=br.new_page(viewport={'width':w,'height':h});p.on('console',lambda m:errs.append(m.text) if m.type=='error' else None);p.on('pageerror',lambda e:errs.append(str(e)))
   for n,u in [('home','/'),('company','/company/1'),('report',None),('history',None),('settings',None)]:
    if u:
     p.goto(B+u,wait_until='networkidle');enter_demo(p)
    else:nav(p,{'report':'التقارير','history':'التحديثات','settings':'الإعدادات'}[n])
    ok(f'no-overflow {w} {n}',p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    if w in(390,1440):p.screenshot(path=f'{out}/{n}-{w}.png')
   p.close()
  p=br.new_page(accept_downloads=True);p.on('pageerror',lambda e:errs.append(str(e)));p.goto(B+'/company/1',wait_until='networkidle');enter_demo(p)
  p.get_by_role('button',name='إضافة').click();d=p.get_by_role('dialog')
  d.locator('[name=name]').fill('بنك الاختبار');d.locator('[name=num]').fill('9999');d.locator('[name=value]').fill('1000');d.locator('.primary').click();d.locator('.primary').click()
  row=lambda t:p.locator('.bank',has_text=t)
  ok('add',row('بنك الاختبار').count()==1)
  ok('total',  '7,751,000' in p.locator('.split').inner_text())
  row('بنك الاختبار').locator('.name').click();f=p.locator('.bank form');f.locator('[name=name]').fill('بنك معدل');f.locator('.primary').click()
  ok('edit',row('بنك معدل').count()==1)
  row('بنك معدل').locator('.name').click();p.get_by_role('button',name='أرشفة').click();p.get_by_role('button',name='تأكيد').click()
  ok('archive',row('بنك معدل').count()==0 and '7,750,000' in p.locator('.split').inner_text())
  p.reload(wait_until='networkidle');p.get_by_role('button',name='المؤرشفة').click();ok('persist',row('بنك معدل').count()==1)
  row('بنك معدل').locator('.name').click();p.get_by_role('button',name='استرجاع').click();p.get_by_role('button',name='النشطة').click();ok('restore',row('بنك معدل').count()==1)
  p.get_by_label('بحث').fill('9999');ok('search',p.locator('.bank').count()==1)
  p.goto(B+'/company/2',wait_until='networkidle');ok('isolation',row('بنك معدل').count()==0)
  nav(p,'التحديثات')
  with p.expect_download() as x:p.get_by_role('button',name='تصدير CSV').click()
  t=open(x.value.path(),encoding='utf-8').read();ok('csv',t.startswith('\ufeff') and 'بنك الاختبار' in t)
  nav(p,'التقارير');p.pdf(path=f'{out}/report-print.pdf');ok('print pdf',os.path.getsize(f'{out}/report-print.pdf')>1000)
  p.goto(B+'/company/1/treasury',wait_until='networkidle');card=p.locator('[data-cur=USD]')
  card.get_by_role('button',name='تحديث الرصيد').click();d=p.get_by_role('dialog');d.locator('[name=value]').fill('26000');d.locator('[name=note]').fill('إيداع تجريبي')
  d.locator('.primary').click();ok('confirm step',d.is_visible() and '25,000' in card.locator('.num').inner_text());d.locator('.primary').click()
  ok('treasury update','26,000' in card.locator('.num').inner_text())
  p.reload(wait_until='networkidle');card.locator('summary').click();ok('treasury history+persist','+1,000' in card.inner_text() and 'إيداع تجريبي' in card.inner_text())
  card.locator('input[type=date]').first.fill('2099-01-01');ok('date filter',card.locator('.entry').count()==0)
  p.goto(B+'/company/2/treasury',wait_until='networkidle');ok('treasury isolation','18,000' in p.locator('[data-cur=USD] .num').inner_text())
  p.goto(B+'/company/1',wait_until='networkidle');p.locator('.bank .name',has_text='بنك مصر').click();p.locator('.bank form').get_by_role('button',name='الرصيد').click()
  d=p.get_by_role('dialog');d.locator('[name=value]').fill('2800000');d.locator('.primary').click();d.locator('.primary').click();ok('bank history','+50,000' in p.locator('.bank',has_text='بنك مصر').inner_text())
  nav(p,'التقارير');p.get_by_label('شركة التقرير').select_option('0');p.get_by_label('عملة التقرير').select_option('USD');ok('report filters',p.locator('.reporttable').count()==1 and p.locator('.reporttable tbody tr').count()==1)
  p.get_by_label('عملة التقرير').select_option('ALL');p.pdf(path='test-artifacts/mizan-report.pdf',format='A4',print_background=True,margin={'top':'12mm','bottom':'12mm','left':'10mm','right':'10mm'})
  p.screenshot(path=out+'/report-filtered.png');p.goto(B+'/company/1/treasury',wait_until='networkidle');p.set_viewport_size({'width':390,'height':844});p.get_by_label('تغيير المظهر').click();ok('dark',p.evaluate("document.body.classList.contains('dark')") and p.evaluate('document.documentElement.scrollWidth<=innerWidth'));p.screenshot(path=out+'/treasury-390-dark.png')
  p.get_by_label('خصوصية الأرصدة').click();ok('privacy','••••••' in p.locator('[data-cur=USD] .num').inner_text())
  m=br.new_page(viewport={'width':390,'height':844});m.on('pageerror',lambda e:errs.append(str(e)));m.goto(B,wait_until='networkidle');enter_demo(m)
  import json
  seed=m.evaluate("JSON.parse(localStorage.getItem('mizan-next-v6'))")
  old=lambda name,cur,nx:{'company':0,'name':name,'cur':cur,'old':1,'next':nx,'time':'x'}
  seed['logs']=[old('خزنة الدولار الأمريكي','USD',25000),old('بنك مصر','EGP',2750000),old('اسم قديم','EGP',5)]
  m.evaluate("v=>localStorage.setItem('mizan-next-v6',v)",json.dumps(seed));m.reload(wait_until='networkidle')
  L=m.evaluate("JSON.parse(localStorage.getItem('mizan-next-v6')).logs")
  ok('migration',[l.get('key') for l in L]==['cash:USD','bank:1',None] and len(L)==3)
  m.evaluate("localStorage.clear()")
  for mode in ['light','dark']:
   for w,h in [(390,844),(1440,900)]:
    m.set_viewport_size({'width':w,'height':h})
    for n,u in [('home','/'),('company1','/company/1'),('company2','/company/2'),('treasury','/company/1/treasury')]:
     m.goto(B+u,wait_until='networkidle')
     if m.evaluate("document.body.classList.contains('dark')")!=(mode=='dark'):m.get_by_label('تغيير المظهر').click()
     m.mouse.wheel(0,4000);m.wait_for_timeout(1200);m.mouse.wheel(0,-4000);m.wait_for_timeout(300);m.screenshot(path=f'{out}/{n}-{w}-{mode}.png',full_page=True)
    for n,t in [('report','التقارير'),('history','التحديثات'),('settings','الإعدادات')]:
     nav(m,t);m.mouse.wheel(0,4000);m.wait_for_timeout(1200);m.mouse.wheel(0,-4000);m.wait_for_timeout(300);m.screenshot(path=f'{out}/{n}-{w}-{mode}.png',full_page=True)
     if n=='report':ok(f'compare {w} {mode}',m.locator('.compare .recharts-bar-rectangle').count()>0)
  m.set_viewport_size({'width':390,'height':844});m.goto(B+'/company/1',wait_until='networkidle')
  m.mouse.wheel(0,3000);m.wait_for_timeout(1500);ok('demo history labelled','بيانات توضيحية' in m.locator('body').inner_text())
  ok('4 currencies first screen',m.locator('.sum button').last.bounding_box()['y']<760)
  m.locator('.quick button').first.click();d=m.get_by_role('dialog');d.locator('[name=value]').fill('510000');d.locator('.primary').click();d.locator('.primary').click();m.wait_for_timeout(600)
  m.mouse.wheel(0,3000);m.wait_for_timeout(900);ok('history chart real',m.get_by_label('الفترة').count()==1)
  ok('manifest',m.request.get(B+'/manifest.webmanifest').json()['display']=='standalone')
  m.set_viewport_size({'width':1440,'height':900});m.get_by_label('طي القائمة').click();m.reload(wait_until='networkidle');ok('sidebar persists',m.evaluate("document.body.classList.contains('mini')"));m.wait_for_timeout(900);m.screenshot(path=out+'/sidebar-collapsed.png')
  m.set_viewport_size({'width':390,'height':844});m.goto(B+'/company/1',wait_until='networkidle');m.get_by_label('خصوصية الأرصدة').click();m.wait_for_timeout(700)
  txt=m.locator('main').inner_text();ok('privacy company','7,750,000' not in txt and '510,000' not in txt)
  nav(m,'التقارير');m.wait_for_timeout(700);txt=m.locator('main').inner_text()
  ok('privacy report',not __import__('re').search(r'\d{1,3},\d{3}',txt));ok('privacy blocks print',m.get_by_role('button',name='طباعة').is_disabled())
  nav(m,'التحديثات');ok('privacy blocks csv',m.get_by_role('button',name='تصدير CSV').is_disabled())
  m.get_by_label('خصوصية الأرصدة').click();m.goto(B,wait_until='networkidle');m.wait_for_timeout(900);ok('counter exact','8,260,000' in m.locator('.corp0 .lead').inner_text())
  q=br.new_page(viewport={'width':390,'height':844});q.on('pageerror',lambda e:errs.append(str(e)));q.on('console',lambda x:errs.append(x.text) if x.type=='error' else None)
  away="document.querySelector('nav').getBoundingClientRect().top>=innerHeight"
  clear="document.querySelector('footer').getBoundingClientRect().bottom<=document.querySelector('nav').getBoundingClientRect().top"
  q.goto(B,wait_until='networkidle');enter_demo(q);q.locator('.corp0').click();q.wait_for_url('**/company/1');q.locator('.bank').first.wait_for();ok('journey company',True)
  q.mouse.wheel(0,500);q.wait_for_timeout(600);ok('nav hides on scroll down',q.evaluate(away))
  q.mouse.wheel(0,-200);q.wait_for_timeout(600);ok('nav returns on scroll up',not q.evaluate(away))
  q.mouse.wheel(0,9000);q.wait_for_timeout(1200);q.mouse.wheel(0,9000);q.wait_for_timeout(600);ok('company end clear of nav',q.evaluate(clear))
  q.mouse.wheel(0,-9000);q.wait_for_timeout(600);q.locator('.quick button',has_text='صفحة الخزنة').click();c=q.locator('[data-cur=EUR]');c.get_by_role('button',name='تحديث الرصيد').click()
  d=q.get_by_role('dialog');d.locator('[name=value]').fill('16000');d.locator('.primary').click();d.locator('.primary').click();c.locator('summary').click();ok('journey update and history','+1,000' in c.inner_text())
  nav(q,'التقارير');ok('journey report',q.locator('.reporttable').count()>=1);ok('report no overflow',q.evaluate("[...document.querySelectorAll('.reporttable')].every(t=>t.scrollWidth<=t.parentElement.clientWidth)"))
  q.mouse.wheel(0,9000);q.wait_for_timeout(900);q.mouse.wheel(0,9000);q.wait_for_timeout(600);ok('report end clear of nav',q.evaluate(clear))
  q.screenshot(path=out+'/journey-report-end.png')
  q.goto(B+'/company/2',wait_until='networkidle');ok('journey company 2','أكنان' in q.locator('h1').inner_text())
  nav(q,'التقارير');q.locator('.compare').scroll_into_view_if_needed();q.wait_for_timeout(900);ok('journey compare',q.locator('.compare .recharts-bar-rectangle').count()>0)
  # Explicitly test the entry preview, demo validation, and sign-out.
  for w,h in [(390,844),(1440,900)]:
   login=br.new_page(viewport={'width':w,'height':h});login.on('pageerror',lambda e:errs.append(str(e)))
   login.goto(B+'/company/1',wait_until='networkidle')
   if not login.get_by_role('heading',name='تسجيل الدخول').is_visible():
    login.get_by_role('heading',name='شركة التطوير العقاري').wait_for()
    assert login.get_by_role('button',name='تسجيل الخروج').count()==0
    ok(f'public demo direct route {w}',True)
    login.close();continue
   login.get_by_role('heading',name='تسجيل الدخول').wait_for()
   ok(f'login no overflow {w}',login.evaluate('document.documentElement.scrollWidth<=innerWidth'))
   login.screenshot(path=f'{out}/login-{w}.png')
   ok(f'login fields empty {w}',login.locator('#demo-user').input_value()=='' and login.locator('#demo-code').input_value()=='')
   login.locator('#demo-user').fill('demo@mizan.example');login.locator('#demo-code').fill('wrong');login.get_by_role('button',name='تسجيل الدخول',exact=True).click()
   ok(f'invalid demo code {w}',login.get_by_role('alert').filter(has_text='البريد الإلكتروني أو رمز الدخول غير صحيح').is_visible())
   enter_demo(login)
   ok(f'login direct route {w}',login.get_by_role('heading',name='شركة التطوير العقاري').is_visible())
   login.reload(wait_until='networkidle');ok(f'login persists {w}',login.get_by_role('heading',name='شركة التطوير العقاري').is_visible())
   login.get_by_role('button',name='تسجيل الخروج').click()
   login.get_by_role('heading',name='تسجيل الدخول').wait_for()
   ok(f'logout {w}',login.get_by_role('button',name='تسجيل الدخول',exact=True).is_visible())
   ok(f'logout fields empty {w}',login.locator('#demo-user').input_value()=='' and login.locator('#demo-code').input_value()=='')
   login.close()
  br.close()
 print('console errors:',errs[:3])
finally:srv.terminate()

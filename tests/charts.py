import subprocess,time,os
from pathlib import Path
out=Path('test-artifacts/screenshots');out.mkdir(parents=True,exist_ok=True)
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['node','node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3103'])
try:
 time.sleep(3)
 with sync_playwright() as s:
  b=s.chromium.launch(**({'executable_path':os.environ['PLAYWRIGHT_CHROMIUM_EXECUTABLE']} if os.environ.get('PLAYWRIGHT_CHROMIUM_EXECUTABLE') else {}))
  for w,h in [(390,844),(320,568),(1440,900)]:
   p=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1)
   errors=[]
   p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto('http://127.0.0.1:3103/company/2',wait_until='networkidle')
   if p.get_by_role('button',name='تسجيل الدخول',exact=True).is_visible():
    p.locator('#demo-user').fill('demo@mizan.example');p.locator('#demo-code').fill('Mizan-2026');p.get_by_role('button',name='تسجيل الدخول',exact=True).click()
   p.mouse.wheel(0,1500)
   p.wait_for_timeout(700)
   p.get_by_role('heading',name='تطور الأرصدة').scroll_into_view_if_needed()
   chart=p.locator('section').filter(has=p.get_by_role('heading',name='تطور الأرصدة',exact=True))
   # Do not rely on off-screen lazy rendering.
   chart.locator('.recharts-area').wait_for()
   p.wait_for_timeout(500)
   assert '3,090,000' in chart.inner_text()
   assert 'بيانات توضيحية غير حقيقية' in chart.inner_text()
   assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
   chart.screenshot(path=str(out/f'mizan-trend-{w}.png'))
   chart.get_by_role('button',name='الخزنة',exact=True).click()
   assert '320,000' in chart.inner_text()
   assert chart.get_by_role('button',name='الخزنة',exact=True).get_attribute('aria-pressed')=='true'
   chart.get_by_role('button',name='البنوك',exact=True).click()
   assert '2,770,000' in chart.inner_text()
   distribution=p.locator('section').filter(has=p.get_by_role('heading',name='توزيع السيولة EGP'))
   assert '3,090,000' in distribution.inner_text()
   assert '59.9%' in distribution.inner_text()
   distribution.screenshot(path=str(out/f'mizan-distribution-{w}.png'))
   p.get_by_label('تغيير المظهر').click()
   chart.get_by_role('button',name='الإجمالي',exact=True).click()
   p.wait_for_timeout(300)
   chart.screenshot(path=str(out/f'mizan-trend-dark-{w}.png'))
   if w==390: 
    p.get_by_label('خصوصية الأرصدة').click()
    assert 'الرسم مخفي' in chart.inner_text()
    assert 'التوزيع مخفي' in distribution.inner_text()
    assert chart.locator('.recharts-area').count()==0
    p.get_by_label('خصوصية الأرصدة').click()
    # Shift to USD then update vault and ensure real history range works.
    p.locator('.sum button').nth(1).click()
    assert '50,000' in chart.inner_text()
    p.locator('.quick button').first.click()
    d=p.get_by_role('dialog')
    d.locator('[name=value]').fill('19000');d.locator('.primary').click();d.locator('.primary').click()
    p.get_by_label('الفترة').wait_for()
    assert '51,000' in chart.inner_text()
    assert 'بيانات توضيحية غير حقيقية' not in chart.inner_text()
    p.get_by_label('الفترة').select_option('7')
    assert '51,000' in chart.inner_text()
   # Zero balances and negative accounts must not generate misleading shares.
   if w==390:
    p.evaluate("""() => {const x=JSON.parse(localStorage.getItem('mizan-next-v6'));x.data[1].banks.filter(b=>b.cur==='USD').forEach(b=>b.v=0);x.data[1].cash[1]=0;x.logs=[];localStorage.setItem('mizan-next-v6',JSON.stringify(x));}""")
    p.reload(wait_until='networkidle')
    p.locator('.sum button').nth(1).click()
    p.mouse.wheel(0,1500);p.wait_for_timeout(600)
    chart.locator('.recharts-area').wait_for(state='attached')
    chart.screenshot(path=str(out/'mizan-trend-zero.png'))
    assert '0 USD' in chart.inner_text()
    assert 'لا توجد سيولة موجبة' in p.locator('section').filter(has=p.get_by_role('heading',name='توزيع السيولة USD')).inner_text()
    p.evaluate("""() => {const x=JSON.parse(localStorage.getItem('mizan-next-v6'));x.data[1].banks.filter(b=>b.cur==='USD').forEach(b=>b.v=-500);x.data[1].cash[1]=2000;localStorage.setItem('mizan-next-v6',JSON.stringify(x));}""")
    p.reload(wait_until='networkidle');p.locator('.sum button').nth(1).click()
    p.mouse.wheel(0,1500);p.wait_for_timeout(600)
    distribution=p.locator('section').filter(has=p.get_by_role('heading',name='توزيع السيولة USD'))
    assert '2,000' in distribution.inner_text() and '100%' in distribution.inner_text()
    assert 'النسب محسوبة على الأرصدة الموجبة فقط' in distribution.inner_text()
   assert not errors,errors
   print('PASS',w,h,flush=True)
   p.close()
finally: srv.terminate()

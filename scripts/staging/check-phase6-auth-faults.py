import asyncio, json
from pathlib import Path
from playwright.async_api import async_playwright, expect
OUT=Path('/tmp/browser/p6-auth-faults')
OUT.mkdir(parents=True, exist_ok=True)
expect.set_options(timeout=15000)
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  results=[]
  for width,height in [(1280,1800),(390,844)]:
   context=await browser.new_context(viewport={'width':width,'height':height},locale='nl-BE')
   await context.add_cookies([{'name':'ago_lang','value':'nl','url':'http://127.0.0.1:8091'}])
   page=await context.new_page()
   page_errors=[]
   page.on('pageerror',lambda e:page_errors.append(str(e)))
   pending=asyncio.Event(); entered=asyncio.Event(); calls=[]; mode='503'
   async def auth_route(route):
    if route.request.method!='POST':
     await route.continue_(); return
    calls.append(route.request.url.split('/auth/v1/')[-1].split('?')[0])
    if mode=='pending':
     entered.set(); await pending.wait()
    if mode=='offline': await route.abort('internetdisconnected')
    else: await route.fulfill(status=503 if mode!='401' else 401,content_type='application/json',body=json.dumps({'msg':'QA: tijdelijk niet beschikbaar' if mode!='401' else 'QA: sessie verlopen','code':'unexpected_failure'}))
   await page.route('**/auth/v1/**',auth_route)
   try:
    await page.goto('http://127.0.0.1:8091/auth',wait_until='domcontentloaded')
    await expect(page.get_by_role('button',name='Alles weigeren',exact=True)).to_be_visible()
    await page.get_by_role('button',name='Alles weigeren',exact=True).click()
    await expect(page.get_by_role('dialog',name='Cookie-instellingen',exact=True)).not_to_be_visible()
    await expect(page.get_by_role('button',name='Wachtwoord vergeten?',exact=True)).to_be_visible()
    await page.wait_for_function("Array.from(document.querySelectorAll('button')).some(b=>Object.keys(b).some(k=>k.startsWith('__reactProps$')))")
    await page.get_by_role('button',name='Wachtwoord vergeten?',exact=True).click()
    await expect(page.get_by_role('heading',name='Wachtwoord opnieuw instellen',exact=True)).to_be_visible()
    await page.get_by_label('E-mail',exact=True).fill('qa-restaurant@staging.example.com')
    await page.get_by_role('button',name='Link versturen',exact=True).click()
    await expect(page.get_by_text('QA: tijdelijk niet beschikbaar',exact=True)).to_be_visible()
    await expect(page.get_by_role('button',name='Link versturen',exact=True)).to_be_enabled()
    await page.screenshot(path=str(OUT/f'herstel-fout-{width}.png'))
    mode='pending'
    await page.get_by_role('button',name='Link versturen',exact=True).click()
    await entered.wait()
    await expect(page.get_by_role('button',name='Even geduld…',exact=True)).to_be_disabled()
    await page.get_by_label('E-mail',exact=True).press('Enter')
    assert len(calls)==2, calls
    pending.set()
    await expect(page.get_by_role('button',name='Link versturen',exact=True)).to_be_enabled()
    mode='offline'
    await page.get_by_role('button',name='Link versturen',exact=True).click()
    await expect(page.get_by_text('Failed to fetch',exact=True)).to_be_visible()
    await expect(page.get_by_role('button',name='Link versturen',exact=True)).to_be_enabled()
    await expect(page.get_by_label('E-mail',exact=True)).to_have_value('qa-restaurant@staging.example.com')
    mode='401'
    await page.get_by_role('button',name='Link versturen',exact=True).click()
    await expect(page.get_by_text('QA: sessie verlopen',exact=True)).to_be_visible()
    await expect(page.get_by_role('button',name='Link versturen',exact=True)).to_be_enabled()
    await page.goto('http://127.0.0.1:8091/reset-password',wait_until='domcontentloaded')
    await expect(page.get_by_role('heading',name='Deze link werkt niet meer',exact=True)).to_be_visible()
    await expect(page.get_by_role('link',name='Nieuwe link aanvragen',exact=True)).to_be_visible()
    await page.screenshot(path=str(OUT/f'verlopen-link-{width}.png'))
    assert not page_errors,page_errors
    assert await page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'overflow'
    assert len(calls)==4,calls
    results.append({'viewport':[width,height],'checks':['503 releases controls','pending Enter no duplicate','network failure retains email','401 releases controls','invalid recovery link denied'],'interceptedAuthPosts':len(calls),'realAuthPosts':0,'pageErrors':page_errors})
    print(f'PASS {width}: 5 recovery/failure checks; no real mail or auth mutation')
   except Exception:
    print(await page.locator('body').aria_snapshot()); await page.screenshot(path=str(OUT/'failure.png')); raise
   finally: await context.close()
  (OUT/'results.json').write_text(json.dumps(results,indent=2))
  await browser.close()
asyncio.run(main())

import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright, expect
OUT=Path(__file__).parent
expect.set_options(timeout=15000)
PAIRS=[('foreground','background'),('muted-foreground','background'),('muted-foreground','card'),('primary-foreground','primary'),('accent-foreground','accent'),('nova-foreground','nova'),('sidebar-foreground','sidebar'),('sidebar-muted','sidebar'),('success','card'),('warning','card'),('destructive','card')]
CONTRAST='''pairs => {
 const css=getComputedStyle(document.documentElement), canvas=document.createElement('canvas');canvas.width=canvas.height=1; const ctx=canvas.getContext('2d',{willReadFrequently:true});
 function rgb(t){ctx.clearRect(0,0,1,1);ctx.fillStyle=css.getPropertyValue('--'+t).trim();ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data].slice(0,3).map(v=>v/255)}
 function lum(t){let c=rgb(t).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]}
 return pairs.map(([a,b])=>{const x=lum(a),y=lum(b);return {pair:a+'/'+b,ratio:(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}})
}'''
async def main():
 results=[]
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  for width,height in [(1280,1800),(390,844)]:
   context=await browser.new_context(viewport={'width':width,'height':height},reduced_motion='reduce')
   page=await context.new_page();errors=[];requests=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('response',lambda r:requests.append(r.url) if r.status>=400 else None)
   try:
    await page.goto('http://localhost:8080/',wait_until='domcontentloaded')
    await expect(page.get_by_role('button',name='Cookie settings',exact=True)).to_be_visible()
    await page.get_by_role('button',name='Cookie settings',exact=True).click()
    await expect(page.get_by_role('button',name='Save choices',exact=True)).to_be_visible()
    await page.get_by_role('button',name='Save choices',exact=True).click()
    await expect(page.get_by_role('dialog')).to_have_count(0)
    await expect(page.get_by_role('combobox',name='Language',exact=True)).to_be_visible()
    await page.get_by_role('combobox',name='Language',exact=True).select_option('nl')
    await expect(page.get_by_role('combobox',name='Taal',exact=True)).to_have_value('nl')
    for mode in ['light','dark']:
     for route in ['/','/pricing','/auth','/sectors']:
      await page.goto('http://localhost:8080'+route,wait_until='domcontentloaded')
      await expect(page.get_by_role('heading',level=1)).to_be_visible()
      await expect(page.get_by_role('button',name='Cookie-instellingen',exact=True)).to_be_visible()
      await page.evaluate('(dark)=>document.documentElement.classList.toggle("dark",dark)',mode=='dark')
      await expect(page.locator('html')).to_have_class('dark' if mode=='dark' else '')
      assert not await page.evaluate('document.documentElement.scrollWidth>innerWidth'),f'Overflow {route}'
      ratios=await page.evaluate(CONTRAST,PAIRS)
      assert all(r['ratio']>=4.5 for r in ratios),ratios
      await page.screenshot(path=str(OUT/f'{route.strip("/") or "home"}-{width}-{mode}.png'))
      results.append({'route':route,'width':width,'mode':mode,'textContrast':ratios})
      print('OK',width,mode,route,'no overflow; 11 text token pairs >=4.5')
      if route=='/auth':
       email=page.get_by_role('textbox',name='E-mail',exact=True)
       # Exact names copied from the Dutch auth locale; no account submission.
       await expect(email).to_be_visible()
       await email.fill('design-check@example.invalid')
       await expect(email).to_have_value('design-check@example.invalid')
       await email.focus()
       focus=await email.evaluate('(e)=>{const s=getComputedStyle(e);return {outline:s.outlineStyle,shadow:s.boxShadow,height:e.getBoundingClientRect().height}}')
       assert focus['outline']!='none' or focus['shadow']!='none',focus
       assert focus['height']>=44,focus
       await page.screenshot(path=str(OUT/f'auth-focus-{width}-{mode}.png'))
    await page.goto('http://localhost:8080/app/overview',wait_until='domcontentloaded')
    await expect(page.get_by_role('heading',level=1)).to_be_visible()
    await expect(page).to_have_url(__import__('re').compile(r'/auth\?redirect='))
    print('OK existing authenticated boundary',width)
    assert not errors,errors
    print('Failed HTTP requests:',requests)
   except Exception:
    print('FAILED',page.url,await page.locator('body').aria_snapshot());await page.screenshot(path=str(OUT/'failure.png'));raise
   await context.close()
  await browser.close()
 (OUT/'results.json').write_text(json.dumps(results,indent=2))
asyncio.run(main())

import asyncio
from pathlib import Path
from playwright.async_api import async_playwright,expect
OUT=Path(__file__).parent
expect.set_options(timeout=15000)
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  for width,height in [(1280,1800),(390,844)]:
   context=await browser.new_context(viewport={'width':width,'height':height},reduced_motion='reduce');page=await context.new_page();errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   try:
    for route in ['/privacy','/cookies','/terms','/reset-password','/about']:
     await page.goto('http://localhost:8080'+route,wait_until='domcontentloaded')
     await expect(page.get_by_role('heading',level=1)).to_be_visible()
     assert not await page.evaluate('document.documentElement.scrollWidth>innerWidth'),route
     await page.screenshot(path=str(OUT/f'{route.strip("/")}-{width}.png'))
     print('OK',width,route,'visible heading; no horizontal page overflow')
    assert not errors,errors
   except Exception:
    print('FAILED',page.url,await page.locator('body').aria_snapshot());await page.screenshot(path=str(OUT/'failure.png'));raise
   await context.close()
  await browser.close()
asyncio.run(main())

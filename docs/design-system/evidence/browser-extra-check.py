import asyncio
from pathlib import Path
from playwright.async_api import async_playwright,expect
OUT=Path(__file__).parent
expect.set_options(timeout=15000)
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  for width,height in [(320,844),(768,1024)]:
   context=await browser.new_context(viewport={'width':width,'height':height},reduced_motion='reduce');page=await context.new_page();errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   try:
    await page.goto('http://localhost:8080/auth',wait_until='domcontentloaded')
    await expect(page.get_by_role('button',name='Cookie settings',exact=True)).to_be_visible()
    await page.get_by_role('button',name='Cookie settings',exact=True).click()
    await expect(page.get_by_role('button',name='Save choices',exact=True)).to_be_visible()
    await page.screenshot(path=str(OUT/f'dialog-{width}.png'))
    assert not await page.evaluate('document.documentElement.scrollWidth>innerWidth')
    await page.get_by_role('button',name='Save choices',exact=True).click()
    await expect(page.get_by_role('dialog')).to_have_count(0)
    await page.get_by_role('button',name='Create an account',exact=True).click()
    await expect(page.get_by_role('textbox',name='Name',exact=True)).to_be_visible()
    await page.get_by_role('textbox',name='Name',exact=True).fill('Design check')
    await expect(page.get_by_role('textbox',name='Name',exact=True)).to_have_value('Design check')
    assert not await page.evaluate('document.documentElement.scrollWidth>innerWidth')
    await page.screenshot(path=str(OUT/f'signup-{width}.png'))
    await page.goto('http://localhost:8080/auth?mode=forgot',wait_until='domcontentloaded')
    await expect(page.get_by_role('button',name='Cookie settings',exact=True)).to_be_visible()
    await expect(page.get_by_role('textbox',name='Email',exact=True)).to_be_visible()
    await expect(page.get_by_role('textbox',name='Password',exact=True)).to_have_count(0)
    assert not await page.evaluate('document.documentElement.scrollWidth>innerWidth')
    await page.screenshot(path=str(OUT/f'recovery-{width}.png'))
    assert not errors,errors
    print('OK',width,'privacy dialog, signup input, recovery layout; no submission, overflow or page errors')
   except Exception:
    print(await page.locator('body').aria_snapshot());await page.screenshot(path=str(OUT/'failure.png'));raise
   await context.close()
  await browser.close()
asyncio.run(main())

import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
OUT=Path(__file__).parent/'screenshots'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(headless=True)
    page=await (await b.new_context()).new_page()
    posts=[]
    async def hold(route):
      posts.append(route.request.url)
      await asyncio.sleep(22)
      await route.fulfill(status=400,content_type='application/json',body='{"error":"test timeout"}')
    await page.route('**/auth/v1/signup*',hold)
    await page.goto('http://127.0.0.1:8091/auth',wait_until='domcontentloaded')
    reject=page.get_by_role('button',name='Reject all')
    await reject.wait_for(state='visible'); await page.wait_for_timeout(750); await reject.click(); await reject.wait_for(state='hidden')
    await page.get_by_role('button',name='Create an account').click()
    await page.get_by_label('Name').fill('Timeout QA')
    await page.get_by_label('Email').fill('timeout@example.invalid')
    await page.get_by_label('Password').fill('not-a-real-password-9!')
    await page.get_by_role('button',name='Create account',exact=True).click()
    message=page.get_by_text('The request took too long. Check whether it completed before trying again.')
    await message.wait_for(state='visible',timeout=25000)
    button=page.get_by_role('button',name='Create account',exact=True)
    await button.wait_for(state='visible')
    print({'timeout_message':await message.is_visible(),'button_enabled':await button.is_enabled(),'signup_posts':len(posts),'real_auth_request':False})
    await page.screenshot(path=str(OUT/'3-auth-timeout.png'))
    await b.close()
asyncio.run(main())

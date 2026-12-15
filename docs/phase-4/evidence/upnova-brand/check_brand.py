import asyncio, json
from pathlib import Path
from playwright.async_api import async_playwright

OUT = Path('/tmp/browser/upnova-brand')
SHOTS = OUT / 'screenshots'
BASE = 'http://localhost:8080'
OLD = ['AI Growth Engine', 'AI Growth OS', 'AI Growth System', 'Growthly', 'growthly.be', 'info@mona.be']

async def main():
    results = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        for locale, device, viewport in [
            ('nl','desktop',{'width':1280,'height':1800}),
            ('fr','desktop',{'width':1280,'height':1800}),
            ('en','mobile',{'width':390,'height':844}),
        ]:
            context = await browser.new_context(viewport=viewport)
            await context.add_cookies([{'name':'ago_lang','value':locale,'url':BASE}])
            page = await context.new_page()
            errors = []
            environment_errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            def on_console(msg):
                if msg.type != 'error':
                    return
                text = f"{msg.text} @ {msg.location}"
                if msg.location.get('url', '').endswith('/cdn-cgi/trace'):
                    environment_errors.append(text)
                else:
                    errors.append(text)
            page.on('console', on_console)
            for route in ['/', '/pricing', '/auth', '/privacy', '/cookies', '/terms']:
                response = await page.goto(BASE + route, wait_until='domcontentloaded')
                await page.wait_for_timeout(700)
                reject = page.get_by_role('button', name='Alles weigeren')
                if await reject.count() and await reject.first.is_visible():
                    await reject.first.click()
                reject_en = page.get_by_role('button', name='Reject all')
                if await reject_en.count() and await reject_en.first.is_visible():
                    await reject_en.first.click()
                reject_fr = page.get_by_role('button', name='Tout refuser')
                if await reject_fr.count() and await reject_fr.first.is_visible():
                    await reject_fr.first.click()
                body = await page.locator('body').inner_text()
                title = await page.title()
                html_lang = await page.locator('html').get_attribute('lang')
                leftovers = [x for x in OLD if x in body or x in title]
                upnova = await page.get_by_text('Upnova', exact=True).count()
                overflow = await page.evaluate('document.documentElement.scrollWidth > document.documentElement.clientWidth')
                assert response and response.status < 400, (locale, route, response.status if response else None)
                assert not leftovers, (locale, route, leftovers)
                assert upnova > 0 or route in ['/cookies'], (locale, route, 'Upnova absent')
                assert title.endswith('Upnova'), (locale, route, title)
                assert html_lang == locale, (locale, route, html_lang)
                assert not overflow, (locale, route, 'horizontal overflow')
                if route == '/privacy':
                    contact = page.get_by_role('link', name='info@upnova.be', exact=True)
                    assert await contact.count() == 1
                    assert await contact.get_attribute('href') == 'mailto:info@upnova.be'
                results.append({'locale':locale,'device':device,'route':route,'title':title,'upnovaTextCount':upnova,'status':response.status,'overflow':overflow})
                if route in ['/', '/auth', '/privacy']:
                    await page.screenshot(path=str(SHOTS / f'{locale}-{device}-{route.strip("/") or "home"}.png'))
            manifest = await page.request.get(BASE + '/manifest.webmanifest')
            data = await manifest.json()
            assert data['name'] == 'Upnova' and data['short_name'] == 'Upnova'
            offline = await page.request.get(BASE + '/offline.html')
            assert 'Upnova' in await offline.text()
            favicon = await page.request.get(BASE + '/favicon.svg')
            assert favicon.status == 200 and 'image/svg+xml' in favicon.headers.get('content-type', '')
            icon = await page.request.get(BASE + '/icons/icon-192.png')
            assert icon.status == 200 and 'image/png' in icon.headers.get('content-type', '')
            assert not errors, (locale, errors)
            results.append({'locale':locale,'device':device,'manifest':data['name'],'offline':'Upnova','favicon':favicon.status,'icon192':icon.status,'consoleErrors':errors,'hostingTrace404':len(environment_errors)})
            await context.close()
        await browser.close()
    (OUT / 'results.json').write_text(json.dumps(results, indent=2), encoding='utf-8')
    print(json.dumps({'checks':len(results),'routes':18,'status':'passed'}, indent=2))

asyncio.run(main())

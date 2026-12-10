import asyncio
from pathlib import Path
from playwright.async_api import async_playwright, expect

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        for width,height in [(1280,1800),(390,844)]:
            context=await browser.new_context(viewport={"width":width,"height":height})
            page=await context.new_page()
            errors=[]
            await page.add_init_script("""window.__phaseCErrors=[];addEventListener('error',e=>{let x=e.error;let chain=[];for(let i=0;x&&i<5;i++,x=x.cause)chain.push({message:String(x.message),stack:String(x.stack)});window.__phaseCErrors.push(chain)})""")
            page.on("pageerror", lambda e: errors.append(str(e)+"\n"+str(e.stack)))
            def console(m):
                if m.type != "error": return
                if m.location.get("url", "").endswith("/cdn-cgi/trace"):
                    print("KNOWN LOCALHOST CONSOLE: /cdn-cgi/trace returns 404 (existing consent lookup)")
                else: errors.append(m.text)
            page.on("console", console)
            page.on("response", lambda r: errors.append(f"HTTP {r.status} {r.url}") if r.status>=400 and not r.url.endswith("/cdn-cgi/trace") else None)
            try:
                await page.goto("http://localhost:8080/auth",wait_until="domcontentloaded")
                await expect(page.get_by_role("button",name="Reject all",exact=True)).to_be_visible()
                await page.get_by_role("button",name="Reject all",exact=True).click()
                await expect(page.get_by_role("dialog",name="Cookie settings",exact=True)).not_to_be_visible()
                for suffix in ["basics","documents","customers","constraints","summary","plan"]:
                    await page.goto(f"http://localhost:8080/app/onboarding?section={suffix}",wait_until="domcontentloaded")
                    await expect(page.get_by_label("Email",exact=True)).to_be_visible()
                    await expect(page).to_have_url(__import__('re').compile(r"/auth\?redirect="))
                    assert await page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "Horizontal overflow"
                    print(f"PASS {width}: {suffix} requires sign-in; no horizontal overflow")
                await page.screenshot(path=str(Path(__file__).parent/f"boundary-{width}.png"))
                print("ERROR CAUSES", await page.evaluate("window.__phaseCErrors"))
                assert not errors,errors
            except Exception:
                print("ERROR CAUSES",await page.evaluate("window.__phaseCErrors"))
                print(await page.locator("body").aria_snapshot())
                await page.screenshot(path=str(Path(__file__).parent/f"failure-{width}.png"))
                raise
            await context.close()
        await browser.close()
asyncio.run(main())

"""Six commercial E2E journeys (five required + beauty) for isolated staging. Prepared, NOT yet run.

Safety: refuses to run unless STAGING_BASE_URL uses HTTPS outside the live and
preview hosts, or is exactly the sandbox-only staging app at 127.0.0.1:8091.
Every QA credential comes from the environment (never from files or the
database). It never creates, confirms or changes accounts, never sends mail,
never pays and never publishes; it only signs in and reads screens.

Usage:  python3 commercial_journeys.py --dry-run   (config check only)
        python3 commercial_journeys.py             (needs safe QA access)
"""
import asyncio, os, re, sys, subprocess
from pathlib import Path
from urllib.parse import urlparse

def safe_staging_base(base):
    try:
        parsed = urlparse(base)
        host = parsed.hostname or ""
        port = parsed.port
    except ValueError:
        return False
    if (
        not host
        or host == "localhost"
        or "upnova.be" in host
        or "lovable.app" in host
        or parsed.username
        or parsed.password
        or parsed.query
        or parsed.fragment
        or parsed.path not in ("", "/")
    ):
        return False
    return parsed.scheme == "https" or (
        parsed.scheme == "http" and host == "127.0.0.1" and port == 8091
    )


JOURNEYS = {
    "horeca":   ["/app/onboarding", "/app/business", "/app/growth-officer", "/app/content", "/app/leads"],
    "fitness":  ["/app/onboarding", "/app/goals", "/app/campaigns", "/app/pipeline", "/app/reports"],
    "beauty":   ["/app/onboarding", "/app/content", "/app/approvals", "/app/tasks", "/app/performance"],
    "b2b_software": ["/app/onboarding", "/app/leads", "/app/pipeline", "/app/opportunities", "/app/economics"],
    "local_services": ["/app/onboarding", "/app/business", "/app/tasks", "/app/growth-officer", "/app/reports"],
    "webshop":  ["/app/onboarding", "/app/integrations", "/app/revenue", "/app/experiments", "/app/billing"],
}

def config():
    base = os.environ.get("STAGING_BASE_URL", "")
    problems = []
    if not base:
        problems.append("STAGING_BASE_URL ontbreekt")
    elif not safe_staging_base(base):
        problems.append(
            "STAGING_BASE_URL moet een veilige https-staginghost of exact "
            "http://127.0.0.1:8091 zijn; live/preview wordt geweigerd"
        )
    creds = {}
    for s in JOURNEYS:
        e, p = os.environ.get(f"QA_{s.upper()}_EMAIL"), os.environ.get(f"QA_{s.upper()}_PASSWORD")
        if not e or not p:
            problems.append(f"QA_{s.upper()}_EMAIL/PASSWORD ontbreekt")
        elif not e.endswith("@staging.example.com"):
            problems.append(f"{s}: geen staging-QA-adres; expliciete markering wordt apart gecontroleerd")
        creds[s] = (e, p)
    return base, creds, problems

async def run(base, creds):
    # Refuse before any auth POST unless every supplied identity is already marked in
    # the separately guarded staging database. Never infer marking from its domain.
    verification = subprocess.run(
        ["bun", "scripts/staging/verify-qa-credentials.ts"],
        cwd=Path(__file__).resolve().parents[3], capture_output=True, text=True,
        timeout=45, check=False,
    )
    if verification.returncode != 0:
        print("GEBLOKKEERD: bestaande gemarkeerde staging-QA-identiteiten niet geverifieerd; geen login uitgevoerd.")
        return False
    from playwright.async_api import async_playwright, expect
    results = []
    async with async_playwright() as pw:
        browser = await pw.chromium.launch()
        for sector, paths in JOURNEYS.items():
            for vp in ({"width": 1280, "height": 1800}, {"width": 390, "height": 844}):
                ctx = await browser.new_context(viewport=vp)
                page = await ctx.new_page()
                errors = []
                page.on("pageerror", lambda e: errors.append(str(e)))
                # Block anything that could mutate the outside world.
                await page.route("**/*stripe.com/**", lambda r: r.abort())
                email, pwd = creds[sector]
                await page.goto(f"{base}/auth?mode=signin")
                await page.locator("#email").fill(email)
                await page.locator("#password").fill(pwd)
                await page.locator("form button[type=submit]").click()
                await expect(page).to_have_url(re.compile(r"/app"), timeout=20000)
                for path in paths:
                    await page.goto(base + path)
                    await expect(page.locator("main h1").first).to_be_visible()
                    overflow = await page.evaluate("document.documentElement.scrollWidth > innerWidth")
                    results.append((sector, vp["width"], path, not errors and not overflow))
                await ctx.close()
        await browser.close()
    for r in results:
        print(("PASS" if r[3] else "FAIL"), *r[:3])
    return all(r[3] for r in results)

if __name__ == "__main__":
    base, creds, problems = config()
    if problems:
        print("GEBLOKKEERD:\n- " + "\n- ".join(problems)); sys.exit(2)
    if "--dry-run" in sys.argv:
        print("Configuratie geldig; niets uitgevoerd."); sys.exit(0)
    sys.exit(0 if asyncio.run(run(base, creds)) else 1)

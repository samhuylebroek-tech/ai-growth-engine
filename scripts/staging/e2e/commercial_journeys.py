"""Six commercial E2E journeys (five required + beauty) for isolated staging. Prepared, NOT yet run.

Safety: STAGING_BASE_URL must be exactly the sandbox-only staging app at
127.0.0.1:8091 or exactly match the separate HTTPS STAGING_ALLOWED_ORIGIN.
Every QA credential comes from the environment (never from files or the
database). It never creates, confirms or changes accounts, never sends mail,
never pays and never publishes; it only signs in and reads screens.

Usage:  python3 commercial_journeys.py --dry-run   (config check only)
        python3 commercial_journeys.py             (needs safe QA access)
"""
import asyncio, os, re, sys, subprocess
from pathlib import Path
from urllib.parse import urlparse

def origin_of(value):
    try:
        parsed = urlparse(value)
        host = parsed.hostname or ""
        port = parsed.port
    except ValueError:
        return None
    if not host or parsed.username or parsed.password or parsed.scheme not in ("http", "https"):
        return None
    port = port or (443 if parsed.scheme == "https" else 80)
    return f"{parsed.scheme}://{host.lower()}:{port}"


def safe_staging_base(base):
    try:
        parsed = urlparse(base)
        host = parsed.hostname or ""
    except ValueError:
        return False
    if (
        not host
        or host == "localhost"
        or "upnova.be" in host
        or "lovable.app" in host
        or parsed.query
        or parsed.fragment
        or parsed.path not in ("", "/")
    ):
        return False
    origin = origin_of(base)
    allowed = {"http://127.0.0.1:8091"}
    configured = os.environ.get("STAGING_ALLOWED_ORIGIN", "")
    configured_origin = origin_of(configured)
    configured_host = urlparse(configured).hostname or ""
    if (
        configured_origin
        and configured.startswith("https://")
        and configured_host != "localhost"
        and "upnova.be" not in configured_host
        and "lovable.app" not in configured_host
        and urlparse(configured).path in ("", "/")
        and not urlparse(configured).query
        and not urlparse(configured).fragment
    ):
        allowed.add(configured_origin)
    return origin in allowed


def expected_app_url(url, base, expected_path=None):
    if origin_of(url) != origin_of(base):
        return False
    path = urlparse(url).path
    if expected_path is not None:
        return path == expected_path
    return path == "/app" or path.startswith("/app/")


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
            "STAGING_BASE_URL moet exact http://127.0.0.1:8091 zijn of exact overeenkomen "
            "met de aparte HTTPS STAGING_ALLOWED_ORIGIN; live/preview wordt geweigerd"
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
    base = base.rstrip("/")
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
                if origin_of(page.url) != origin_of(base):
                    raise RuntimeError("Staging-auth omgeleid naar een niet-goedgekeurde origin; geen credentials ingevuld.")
                await page.locator("#email").fill(email)
                await page.locator("#password").fill(pwd)
                await page.locator("form button[type=submit]").click()
                await expect(page).to_have_url(re.compile(r"/app"), timeout=20000)
                if not expected_app_url(page.url, base):
                    raise RuntimeError("Login eindigde buiten de verwachte staging-app.")
                for path in paths:
                    await page.goto(base + path)
                    if not expected_app_url(page.url, base, path):
                        results.append((sector, vp["width"], path, False))
                        continue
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

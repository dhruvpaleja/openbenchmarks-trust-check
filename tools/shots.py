import asyncio
from playwright.async_api import async_playwright
P = {"home": "https://openbenchmarks.com", "stt": "https://openbenchmarks.com/speech-to-text-benchmark-by-coval",
     "websearch": "https://openbenchmarks.com/web-search", "voice": "https://openbenchmarks.com/voice-agent-latency",
     "funding": "https://openbenchmarks.com/company-funding", "lookalikes": "https://openbenchmarks.com/lookalikes",
     "docproc": "https://openbenchmarks.com/document-processing"}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for k, u in P.items():
            pg = await b.new_page(viewport={"width": 1440, "height": 900})
            try:
                await pg.goto(u, wait_until="domcontentloaded", timeout=60000); await pg.wait_for_timeout(3500)
                await pg.screenshot(path=f"../public/img/ob-{k}.jpg", type="jpeg", quality=74); print(k, "ok")
            except Exception as e: print(k, "fail", str(e)[:80])
            await pg.close()
        # the STT table itself, scrolled into view
        pg = await b.new_page(viewport={"width": 1440, "height": 900})
        await pg.goto(P["stt"], wait_until="domcontentloaded"); await pg.wait_for_timeout(3500)
        t = await pg.query_selector("table")
        if t:
            await t.scroll_into_view_if_needed(); await pg.wait_for_timeout(800)
            await pg.screenshot(path="../public/img/ob-stt-table.jpg", type="jpeg", quality=78); print("table ok")
        await b.close()
asyncio.run(main())

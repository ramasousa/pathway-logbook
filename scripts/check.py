import sys, asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        errs=[]
        for name,(w,h),scheme in [("m",(390,844),"light"),("d",(1200,900),"dark")]:
            ctx = await b.new_context(viewport={"width":w,"height":h}, color_scheme=scheme, device_scale_factor=1)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type=="error" else None)
            await pg.goto(sys.argv[1]); await pg.wait_for_timeout(1200)
            await pg.click('[data-act="mins"][data-v="60"]')
            await pg.fill('#note','Porter: advantage is a choice of what not to do.')
            await pg.screenshot(path=f"{name}-today.png", full_page=True)
            await pg.click('[data-tab="program"]'); await pg.click('.box >> nth=0')
            await pg.screenshot(path=f"{name}-program.png", full_page=True)
            await pg.click('#editBtn'); await pg.screenshot(path=f"{name}-edit.png", full_page=False); await pg.click('#editBtn')
            await pg.click('[data-tab="journey"]'); await pg.screenshot(path=f"{name}-journey.png", full_page=False)
            await pg.reload(); await pg.wait_for_timeout(500)
            print(name, "persisted:", await pg.evaluate("JSON.parse(localStorage.getItem('pathway.logbook.v1')).log"), await pg.inner_text('.ledger'))
        print("errors:", errs)
        await b.close()
asyncio.run(main())

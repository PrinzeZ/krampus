#!/usr/bin/env python3
"""Screenshot the game at several screen sizes / pixel ratios so sharpness and fullscreen scaling can be eyeballed.
Needs:  pip install playwright && playwright install chromium     (NOT run in the build environment: it had no browser)
Usage:  ./start.sh &   then   python3 tools/resolution_check.py
Writes shots/res_<w>x<h>@<dpr>.png and prints the canvas size + the world zoom the game picked."""
import os, asyncio
from playwright.async_api import async_playwright
SIZES = [(1280, 720, 1), (1920, 1080, 1), (1920, 1080, 2), (2560, 1440, 1), (3840, 2160, 1), (844, 390, 3), (390, 844, 3)]   # last two: phone landscape / portrait
async def main():
    os.makedirs('shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        for w, h, d in SIZES:
            ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=d, has_touch=(w < 900), is_mobile=(w < 900))
            pg = await ctx.new_page(); await pg.goto('http://localhost:8000/?dev=1'); await pg.wait_for_timeout(4000)
            info = await pg.evaluate("()=>{const g=window.__game;return {canvas:g.canvas.width+'x'+g.canvas.height, css:g.canvas.style.width+'x'+g.canvas.style.height, textRes:window.__textRes}}")
            await pg.screenshot(path=f'shots/res_{w}x{h}@{d}.png'); print(w, h, d, info); await ctx.close()
        await b.close()
asyncio.run(main())

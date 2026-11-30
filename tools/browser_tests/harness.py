import asyncio, json, sys
from playwright.async_api import async_playwright
class H:
    async def start(self, w=1280, h=720, dpr=1, touch=False):
        self.pw = await async_playwright().start()
        self.b = await self.pw.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
        self.ctx = await self.b.new_context(viewport={'width':w,'height':h}, device_scale_factor=dpr, has_touch=touch, is_mobile=touch)
        self.pg = await self.ctx.new_page(); self.errs=[]
        self.pg.on('console', lambda m: self.errs.append(m.type+': '+m.text) if m.type=='error' else None)
        self.pg.on('pageerror', lambda e: self.errs.append('PAGEERROR: '+str(e)))
        await self.pg.goto('http://localhost:8000/?dev=1'); await self.pg.wait_for_timeout(4500)
    async def js(self, e): return await self.pg.evaluate(e)
    async def scenes(self): return await self.js("()=>window.__game.scene.getScenes(true).map(s=>s.scene.key)")
    async def key(self, k, wait=120): await self.pg.keyboard.press(k); await self.pg.wait_for_timeout(wait)
    async def shot(self, n): await self.pg.screenshot(path=f'/tmp/shots/{n}.png')
    async def newgame(self, hero='sister', mapid='village'):
        await self.js(f"()=>{{Sfx.init(); Game.newGame('{hero}'); window.__game.scene.getScenes(true).forEach(s=>{{ if(s.scene.key!=='UI') s.scene.stop() }}); window.__game.scene.start('World',{{map:'{mapid}',resume:true}});}}")
        await self.pg.wait_for_timeout(2500)
    async def advance(self, n=40, gap=250):
        """mash Enter to push dialogue/cutscenes along; stops when World is idle again"""
        for i in range(n):
            await self.key('Enter', gap)
    async def world(self): return await self.js("()=>{const w=window.__game.scene.getScene('World');return {busy:w.busy, map:w.mapId, quest:Game.S.quest}}")
    async def close(self): await self.b.close(); await self.pw.stop()

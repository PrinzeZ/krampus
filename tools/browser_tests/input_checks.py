import json
"""Phone / gamepad / dialogue-theme checks (headless Chromium).
Run with the game served on :8000.  Prints PASS/FAIL per check and exits non-zero on any failure or page error.
  1. phone landscape (844x390, touch): pad is visible (joy, RUN, phone, MENU, A); joystick drag moves the player; A advances dialogue
  2. phone portrait  (390x844, touch): "turn your phone" overlay is shown
  3. gamepad (fake navigator.getGamepads): stick moves the player, A advances dialogue, Start opens the menu
  4. dialogue portrait is visible in BOTH themes (winter and post-letter dark) and the dark frame has a transparent window
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *

RES = []
def check(name, ok, info=''):
    RES.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + (f'  [{info}]' if info else ''))

PLAYER = "()=>{const w=window.__game.scene.getScene('World');return [Math.round(w.player.x),Math.round(w.player.y)]}"
BOX = "()=>{const u=window.__game.scene.getScene('UI');return {box:u.box.visible,port:u.port.visible,key:u.port.texture.key,theme:u.theme,typed:u.typed}}"


async def fresh(h, flags=('intro',)):
    """new game with the story flags already set BEFORE the village loads (so the intro cutscene never locks the player), then wait until idle"""
    fl = ''.join(f"f.{k}=true;" for k in flags)
    await h.js("()=>{Sfx.init(); Game.newGame('sister'); const f=Game.S.flags;" + fl + "window.__game.scene.getScenes(true).forEach(s=>{ if(s.scene.key!=='UI') s.scene.stop() }); window.__game.scene.start('World',{map:'village',spawn:'south'}); }")
    for _ in range(40):
        await h.pg.wait_for_timeout(500)
        if (await h.world())['busy'] is False: break
    await h.pg.wait_for_timeout(500)

async def phone():
    h = H(); await h.start(844, 390, dpr=1, touch=True)
    await fresh(h)
    vis = await h.js("()=>{const q=s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).display!=='none'};"
                     "return {touch:q('#touch'),joy:q('#joy'),run:q('[data-b=run]'),phone:q('[data-b=phone]'),menu:q('[data-b=b]'),a:q('[data-b=a]'),rot:q('#rotate')}}")
    check('phone landscape: pad visible', all(vis[k] for k in ('touch', 'joy', 'run', 'phone', 'menu', 'a')) and not vis['rot'], vis)
    p0 = await h.js(PLAYER)
    box = await h.pg.locator('#joy').bounding_box(); cx, cy = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
    cdp = await h.ctx.new_cdp_session(h.pg)
    async def touch(t, x, y): await cdp.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [] if t == 'touchEnd' else [{'x': x, 'y': y, 'id': 1}]})
    best = 0
    for dx, dy in ((0.45, 0), (-0.45, 0), (0, 0.45), (0, -0.45)):          # the spawn tile can be blocked on one side, so try all four
        q0 = await h.js(PLAYER)
        await touch('touchStart', cx, cy); await touch('touchMove', cx + box['width'] * dx, cy + box['height'] * dy); await h.pg.wait_for_timeout(2000); await touch('touchEnd', 0, 0)
        q1 = await h.js(PLAYER); best = max(best, abs(q1[0] - q0[0]) + abs(q1[1] - q0[1]))
        if best > 8: break
    check('phone: joystick drag moves the player', best > 8, f'max move {best}px')
    await h.js("()=>{SCRIPTS.__t=[GM('Touch test line one.'), GM('Touch test line two.')]; window.__game.scene.getScene('World').runScript('__t')}"); await h.pg.wait_for_timeout(2500)
    b0 = await h.js(BOX)
    ab = await h.pg.locator('[data-b=a]').bounding_box()
    dv = await h.js("()=>{const q=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return r.width>0&&getComputedStyle(e).display!=='none'?r:null};const a=q('[data-b=a]');"
                    "return {joy:!!q('#joy'),run:!!q('[data-b=run]'),menu:!!q('[data-b=b]'),a:!!a,aBottom:a?a.bottom/innerHeight:null}}")
    check('phone: during dialogue only A is shown, raised above the box', dv['a'] and not dv['joy'] and not dv['run'] and not dv['menu'] and dv['aBottom'] < 0.56, dv)
    for _ in range(3):
        await touch('touchStart', ab['x'] + ab['width'] / 2, ab['y'] + ab['height'] / 2); await h.pg.wait_for_timeout(80); await touch('touchEnd', 0, 0); await h.pg.wait_for_timeout(700)
    b1 = await h.js(BOX); check('phone: dialogue shows, A button advances/closes it', b0['box'] and not b1['box'], f'{b0["box"]}->{b1["box"]}')
    await h.js("()=>{Menu.open('items')}"); await h.pg.wait_for_timeout(500)
    mv = await h.js("()=>{const e=document.getElementById('touch');return getComputedStyle(e).display}")
    check('phone: pad hides while the pause menu is open', mv == 'none', mv)
    await h.js("()=>{Menu.close()}"); await h.pg.wait_for_timeout(300)
    mv = await h.js("()=>getComputedStyle(document.getElementById('touch')).display")
    check('phone: pad comes back when the menu closes', mv != 'none', mv)
    await h.shot('phone_landscape'); await h.close(); return h.errs

async def layout():
    h = H(); await h.start(960, 540); await fresh(h)
    bad = []
    for theme in (False, True):
        await h.js(f"()=>{{Game.S.flags.letter_posted={'true' if theme else 'false'}; const ui=window.__game.scene.getScene('UI'); ui.applyPostmailTheme();}}")
        for who, p, txt in (('Theo', 'hero', "It's Grandma's. You used to love it here."), ('', None, "Neither of you says Dad's name. It sits between you like a third suitcase."),
                            ('Theo', 'hero', "It's Grandma's. You used to love it here, and you always said the stairs creaked on purpose, just to warn her you were coming up with a plate of cookies.")):
            r = await h.js("()=>{const a=" + json.dumps([who, txt, p]) + ";const ui=window.__game.scene.getScene('UI'); ui.say({who:a[0],text:a[1],p:a[2]}); ui.doneType(); const m=ui.msg, H=ui.holeRect, bow=(ui.themes[ui.theme].bow||0)*(ui.themes[ui.theme].dw/ui.themes[ui.theme].sw);"
                           "const b=m.getBounds(); const out={l:b.left-H.x0,r:H.x1-b.right,t:b.top-(H.y0+bow),b:H.y1-b.bottom,theme:ui.theme}; ui.onConfirm(); return out}")
            if min(r['l'], r['r'], r['t'], r['b']) < 0: bad.append((who or 'narration', r))
    check('dialogue text stays inside the window and clear of the bow (both themes, speech + narration)', not bad, bad or 'ok')
    await h.close(); return h.errs

async def manifest():
    h = H(); await h.start(640, 360)
    r = await h.js("async()=>{const m=await (await fetch('manifest.webmanifest')).json(); const ok=await Promise.all(m.icons.map(i=>fetch(i.src).then(x=>x.ok))); return {name:m.name,display:m.display,orientation:m.orientation,icons:ok}}")
    check('install manifest loads and all its icons exist', r['display'] == 'fullscreen' and all(r['icons']), r)
    await h.close(); return h.errs

async def settings():
    h = H(); await h.start(640, 360); await fresh(h)
    r = await h.js("()=>{const w=window.__game.scene.getScene('World'), ui=window.__game.scene.getScene('UI'); Settings.reduceMotion=true; w.cameras.main.shake(500,0.02); const a=w.cameras.main.shakeEffect.isRunning;"
                   "Settings.reduceMotion=false; w.cameras.main.shake(500,0.02); const b=w.cameras.main.shakeEffect.isRunning; Settings.textSpeed='instant'; ui.say({who:'Theo',text:'Instant text test line.',p:'hero'}); return new Promise(res=>setTimeout(()=>{const t=ui.msg.text; ui.onConfirm(); ui.onConfirm(); Settings.textSpeed='normal'; res({a,b,t})},250))}")
    check('settings: reduce-motion blocks camera shake, normal allows it', (not r['a']) and r['b'], r)
    check('settings: instant text speed shows the whole line at once', r['t'] == 'Instant text test line.', r['t'])
    await h.js("()=>{Settings.textSpeed='fast'; Settings.reduceMotion=true; Settings.save()}"); await h.pg.reload(); await h.pg.wait_for_timeout(3500)
    r2 = await h.js("()=>({s:Settings.textSpeed,m:Settings.reduceMotion})")
    check('settings: text speed + reduce motion persist across reload', r2['s'] == 'fast' and r2['m'] is True, r2)
    await h.js("()=>{Settings.textSpeed='normal'; Settings.reduceMotion=false; Settings.save()}")
    await h.close(); return h.errs

async def portrait():
    h = H(); await h.start(390, 844, dpr=2, touch=True); await h.pg.wait_for_timeout(800)
    rot = await h.js("()=>{const e=document.getElementById('rotate');return !!e&&!e.classList.contains('hidden')&&e.getBoundingClientRect().width>0}")
    check('phone portrait: "turn your phone" overlay shown', rot); await h.shot('phone_portrait'); await h.close(); return h.errs

async def pad():
    h = H(); await h.start(960, 540)
    await h.js("""()=>{window.__pad={connected:true,mapping:'standard',id:'fake pad',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
      navigator.getGamepads=()=>[window.__pad];}""")
    await fresh(h)
    best = 0
    for ax in ([1, 0], [-1, 0], [0, 1], [0, -1]):
        q0 = await h.js(PLAYER); await h.js(f"()=>{{window.__pad.axes=[{ax[0]},{ax[1]},0,0]}}"); await h.pg.wait_for_timeout(2000); await h.js("()=>{window.__pad.axes=[0,0,0,0]}")
        q1 = await h.js(PLAYER); best = max(best, abs(q1[0] - q0[0]) + abs(q1[1] - q0[1]))
        if best > 8: break
    check('gamepad: stick moves the player', best > 8, f'max move {best}px')
    await h.js("()=>{SCRIPTS.__t=[GM('Pad test line one.'), GM('Pad test line two.')]; window.__game.scene.getScene('World').runScript('__t')}"); await h.pg.wait_for_timeout(2500)
    b0 = await h.js(BOX)
    for _ in range(3):
        await h.js("()=>{window.__pad.buttons[0].pressed=true}"); await h.pg.wait_for_timeout(250); await h.js("()=>{window.__pad.buttons[0].pressed=false}"); await h.pg.wait_for_timeout(900)
    b1 = await h.js(BOX); check('gamepad: A advances/closes dialogue', b0['box'] and not b1['box'], f'{b0["box"]}->{b1["box"]}')
    await h.js("()=>{window.__pad.buttons[9].pressed=true}"); await h.pg.wait_for_timeout(300); await h.js("()=>{window.__pad.buttons[9].pressed=false}"); await h.pg.wait_for_timeout(900)
    m = await h.js("()=>typeof Menu!=='undefined'&&!!Menu.isOpen"); check('gamepad: Start opens the menu', m)
    await h.close(); return h.errs

async def themes():
    h = H(); await h.start(960, 540); await fresh(h)
    for name, dark in (('winter', False), ('dark', True)):
        await h.js(f"()=>{{const f=Game.S.flags; f.intro=true; f.letter_posted={'true' if dark else 'false'}; SCRIPTS.__t=[KRAM('Portrait theme test.'), GM('Second speaker.')]; window.__game.scene.getScene('World').runScript('__t')}}")
        await h.pg.wait_for_timeout(3500); b = await h.js(BOX); await h.shot(f'theme_{name}')
        check(f'{name} theme: portrait visible', b['box'] and b['port'] and b['key'] == 'portrait_krampus' and b['theme'] == ('post' if dark else 'winter'), b)
        await h.key('Enter', 600); await h.key('Enter', 600); await h.key('Enter', 600); await h.pg.wait_for_timeout(800)
    from PIL import Image; import numpy as np
    a = np.array(Image.open('assets/ui/ui_postmail_portrait_frame.png').convert('RGBA')); hh, ww = a.shape[:2]
    check('dark portrait frame: centre transparent', a[hh // 2, ww // 2, 3] == 0)
    await h.close(); return h.errs

async def main():
    os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); os.makedirs('/tmp/shots', exist_ok=True)
    errs = []
    for f in (phone, portrait, pad, themes, layout, manifest, settings): errs += await f()
    errs = [e for e in errs if 'favicon' not in e]
    print('PAGE ERRORS:', errs or 'none'); sys.exit(0 if all(RES) and not errs else 1)
asyncio.run(main())

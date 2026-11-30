import sys; sys.path.insert(0,__import__('os').path.dirname(__file__))
from harness import *
async def main():
    h=H(); await h.start()
    await h.js("()=>{Sfx.init(); Game.newGame('brother'); const f=Game.S.flags; ['intro','entered_house','woke','night','krampus_defeated','reunion_pending','grandma_help','guard_open'].forEach(k=>f[k]=true); Game.S.quest='done'; window.__game.scene.getScenes(true).forEach(s=>{ if(s.scene.key!=='UI') s.scene.stop() }); window.__game.scene.start('World',{map:'village',spawn:'south'}); }")
    await h.pg.wait_for_timeout(3000)
    seen=set(); shots=0
    for i in range(140):
        sc=await h.scenes()
        if 'Credits' in sc: break
        txt = await h.js("()=>{const u=window.__game.scene.getScene('UI'); try{ return (u.nameT&&u.nameT.text||'')+' | '+(u.bodyT&&u.bodyT.text||u.txt&&u.txt.text||'') }catch(e){return ''}}")
        if i in (6,16,26,40,52) : await h.shot(f'reunion_{i}')
        await h.key('Enter',450)
    print('scenes at end:', await h.scenes(), 'steps', i)
    await h.shot('credits_or_end')
    print('ending_done', await h.js("()=>Game.flag('ending_done')"))
    print('ERRORS:', h.errs or 'none'); await h.close()
asyncio.run(main())

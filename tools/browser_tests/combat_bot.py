import sys; sys.path.insert(0,__import__('os').path.dirname(__file__))
from harness import *
BOT = """()=>{
 const b=window.__game.scene.getScene('Battle'); if(!b||!b.scene.isActive()) return {gone:true};
 const lab=(b.labels||[]).map(l=>l.text.replace(/^[▶ ]+/,'').trim());
 const charging=(b.foes||[]).some(f=>f.charging); 
 return {lab, charging, msg:b.msg.text, hp:Game.S.hp, mp:Game.S.mp, foe:(b.foes||[]).map(f=>f.hp+'/'+f.maxHp), ended:b.ended, hasCb:!!b.keyCb};
}"""
async def fight(h, boss, level, cookies, use_guard=True, maxsteps=500):
    await h.js(f"""()=>{{Game.newGame('sister'); Game.S.level={level}; const st=Game.stats(); Game.S.hp=st.maxHp; Game.S.mp=st.maxMp; Game.S.inv.honey_cookie={cookies}; Game.S.inv.axe=1; Game.S.equip.weapon='axe';
      window.__game.scene.getScenes(true).forEach(s=>{{ if(s.scene.key!=='UI') s.scene.stop() }});
      window.__game.scene.start('Battle',{{enc:{{id:'t_{boss}',enemies:['{boss}'],bg:'bakery',boss:true}},ret:{{map:'village'}}}}); }}""")
    await h.pg.wait_for_timeout(2500)
    cookies_left=[cookies]; guards=0; charges=0; seen_charge_msg=False; log=[]
    for i in range(maxsteps):
        s = await h.js(BOT)
        if s.get('gone') : break
        if s['ended']: await h.pg.wait_for_timeout(800); 
        lab=s['lab']
        if 'Attack' in lab and s['hasCb']:
            if s['charging']: charges+=1
            hpfrac = s['hp']
            want='Attack'
            if s['charging'] and use_guard: want='Guard'
            elif s['hp']<26 and s['mp']>=5: want='Steady'
            elif s['hp']<26 and cookies_left[0]>0: want='Item'; cookies_left[0]-=1
            idx=['Attack','Skill','Item','Guard','Run'].index('Skill' if want=='Steady' else want)
            # navigate from index0
            nav={0:[],1:['ArrowRight'],2:['ArrowDown'],3:['ArrowDown','ArrowRight'],4:['ArrowDown','ArrowDown']}[idx]
            for k in nav: await h.key(k,60)
            if want=='Guard': guards+=1
            await h.key('Enter',120)
            if want=='Item': await h.key('Enter',150)
            if want=='Steady': await h.key('ArrowDown',80); await h.key('Enter',200)
            if want=='Attack': await h.pg.wait_for_timeout(150); await h.key('Enter',100)   # single foe auto-target; harmless extra
        else:
            await h.key('Enter',140)
        if i%25==0: log.append((s['foe'],s['hp'],s['msg'][:50]))
    final = await h.js("()=>({scenes:window.__game.scene.getScenes(true).map(s=>s.scene.key), hp:Game.S.hp, def:Game.S.defeated, flags:Object.keys(Game.S.flags)})")
    return dict(won=bool(final['def']), guards=guards, charges=charges, final=final, log=log[-6:])
async def main():
    h=H(); await h.start()
    for boss,lv in [('krampus',6),('krampus',7),('flodur',3),('gingerbread_king',5)]:
        r=await fight(h,boss,lv,5); print(boss,'L',lv,'WON' if r['won'] else 'LOST','-> guards',r['guards'],'charge-turns',r['charges'],'| scenes',r['final']['scenes'],'hp',r['final']['hp'],'flags',r['final']['flags'])
    await h.shot('after_krampus'); print('ERRORS:', h.errs or 'none'); await h.close()
asyncio.run(main())

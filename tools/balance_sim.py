"""Monte-Carlo balance check for the 4 bosses. Mirrors js/scenes/Battle.js (incl. telegraphed heavy attacks, Guard and
smarter foe AI). A rough model, not the real game.  Run: python3 tools/balance_sim.py [old]
Keep BOSS in sync with js/data/items.js.  Move tuples: (power, weight, chills, heavy)."""
import random, sys
HEAVY = 2.0        # multiplier on a charged move's power (HEAVY in Battle.js)
BASE = dict(hp=42, mp=10, atk=6, def_=3, spd=6)
BOSS = {
 'king':   dict(hp=85, atk=8, df=2, spd=5, moves=[(1.5, 2, 0, 1), (0.6, 2, 1, 0), (0.9, 2, 0, 0)], summon=True),
 'flodur': dict(hp=88, atk=8, df=2, spd=8, moves=[(1.7, 2, 0, 1), (1.2, 3, 0, 0), (0.6, 2, 1, 0)]),
 'elf':    dict(hp=80, atk=8, df=2, spd=4, moves=[(1.4, 2, 0, 1), (0.7, 2, 1, 0), (0.9, 2, 0, 0)], summon=True, minion=dict(hp=10, atk=4, df=0)),
 'krampus':dict(hp=125, atk=9, df=3, spd=6, moves=[(1.3, 3, 0, 0), (0.7, 2, 1, 0), (1.8, 2, 0, 1)], rage=True, brace=True),
}
def fight(boss, L, wep, cookies, cocoa=0, new=True):
    b = BOSS[boss]; l = L - 1; hp = maxhp = BASE['hp'] + l * 6; mp = BASE['mp'] + l * 2
    atk = BASE['atk'] + l + wep; df = BASE['def_'] + l // 2; spd = BASE['spd'] + l // 2
    bh = b['hp']; chill = 0; minions = []; raged = False; t = 0; charging = None; braced = 0; braces = 0; last = None
    moves = b['moves'] if new else [(p, w, c, 0) for p, w, c, h in b['moves']]
    while t < 200:
        t += 1; guard = False
        # --- hero decision
        act = 'attack'
        if hp < maxhp * 0.4 and mp >= 5: act = 'steady'
        elif hp < maxhp * 0.4 and cookies > 0: act = 'cookie'
        elif hp < maxhp * 0.4 and cocoa > 0: act = 'cocoa'
        elif new and charging and hp < maxhp * 0.75: act = 'guard'
        if act == 'guard': guard = True
        order = sorted([('h', spd + random.random() * 3), ('f', b['spd'] + random.random() * 3)] + [('m', 5 + random.random() * 3) for _ in minions], key=lambda x: -x[1])
        for k, _ in order:
            if bh <= 0: return True, t, hp
            if hp <= 0: return False, t, hp
            if k == 'h':
                if act == 'steady': hp = min(maxhp, hp + 16); mp -= 5
                elif act == 'cookie': hp = min(maxhp, hp + 15); cookies -= 1
                elif act == 'cocoa': hp = min(maxhp, hp + 25); cocoa -= 1
                elif act == 'guard': mp = min(BASE['mp'] + l * 2, mp + 2)
                else:
                    am = 0.75 if chill > 0 else 1; bm = 0.5 if braced > 0 else 1
                    if minions and random.random() < 0.3: minions[0]['hp'] -= max(1, round(atk * am + random.randint(0, 3)))
                    else: bh -= max(1, round((atk * am + random.randint(0, 3) - b['df'] * 0.6) * bm))
                    minions = [m for m in minions if m['hp'] > 0]
                chill = max(0, chill - 1) if act != 'guard' else chill
            elif k == 'f':
                if b.get('rage') and bh < b['hp'] * 0.5: raged = True
                if b.get('summon') and len(minions) < 2 and bh < b['hp'] * 0.8 and random.random() < 0.45:
                    for _ in range(2 if not minions else 1): minions.append(dict(b.get('minion', dict(hp=9, atk=4, df=0))))
                    continue
                rm = 1.3 if raged else 1
                if new and charging:                       # unleash the telegraphed blow
                    pw, w, ch, hv = charging; charging = None
                    d = max(1, round(b['atk'] * rm * pw * HEAVY * (0.7 if chill > 0 else 1) + random.randint(0, 2) - df * 0.6))
                    if guard: d = max(1, round(d * 0.5))
                    hp -= d; last = pw; continue
                # smart choice
                def dm(m): return max(1, round(b['atk'] * rm * m[0] + 1 - df * 0.6))
                lights = [m for m in moves if not m[3]]
                best = max(lights, key=dm)
                if new and hp <= dm(best) * 1.15: pick = best
                elif new and b.get('brace') and bh < b['hp'] * 0.35 and braces < 2 and random.random() < 0.35:
                    braced = 1; braces += 1; continue
                else:
                    ws = []
                    for m in moves:
                        w = m[1]
                        if new:
                            if m[2] and chill > 0: w *= 0.15
                            if m[3] and hp < maxhp * 0.35: w *= 1.5
                            if m[0] == last: w *= 0.4
                        ws.append(w)
                    pick = random.choices(moves, weights=ws)[0]
                last = pick[0]
                if new and pick[3]: charging = pick; continue          # wind-up turn: no damage
                d = max(1, round(b['atk'] * rm * pick[0] * (0.7 if chill > 0 else 1) + random.randint(0, 2) - df * 0.6))
                if guard: d = max(1, round(d * 0.5))
                hp -= d
                if pick[2] and random.random() < (0.6 * (0.5 if guard else 1)): chill = 3
            else:
                d = max(1, round(4 + random.randint(0, 2) - df * 0.6)); hp -= d * (0.5 if guard else 1)
        if charging is None and braced: braced = 0
        elif braced: braced = 0
        if hp <= 0: return False, t, hp
        if bh <= 0: return True, t, hp
    return False, t, hp
if __name__ == '__main__':
    new = not (len(sys.argv) > 1 and sys.argv[1] == 'old')
    print('MODEL:', 'telegraphed heavy + Guard + smart AI' if new else 'original (no telegraph/guard)')
    for boss in BOSS:
        print('==', boss)
        for L, wep, ck, co in [(2, 1, 3, 0), (3, 3, 4, 0), (4, 3, 5, 1), (5, 4, 5, 1), (6, 5, 5, 1), (7, 5, 5, 1)]:
            r = [fight(boss, L, wep, ck, co, new) for _ in range(3000)]
            print(f' lvl{L} atk+{wep} cookies{ck}: win {sum(x[0] for x in r) / len(r) * 100:4.0f}%  avg turns {sum(x[1] for x in r) / len(r):4.1f}')

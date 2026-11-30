"""Side-quest reward balance check. Mirrors sqDone rewards in js/data/dialogue.js + XP curve xpNeeded = 20 * level.
Run: python3 tools/reward_balance.py
Rules: 1) quest XP <= 55% of XP needed for the level; 2) quest XP <= 45% of XP the required fights give;
3) reward gold (coins + consumables at shop price; hats = 0) <= 3x gold earned doing it + 45;
4) quest CONSUMABLES alone must not push a boss above 98% win rate; all quests together ~ one level."""
import importlib.util, os, io, contextlib, random
spec = importlib.util.spec_from_file_location('bs', os.path.join(os.path.dirname(__file__), 'balance_sim.py'))
with contextlib.redirect_stdout(io.StringIO()): bs = importlib.util.module_from_spec(spec); spec.loader.exec_module(bs)
PRICE = dict(honey_cookie=6, hot_cocoa=12, lamp_oil=8, wreath_hat=0, beanie=0, frost_cap=0)
# id: (level, coins, [(item, n)], xp, fight/pickup xp already earned, coins already earned)
NEW = dict(cookies=(2, 40, [('hot_cocoa', 1)], 15, 60, 27), soldiers=(3, 50, [('honey_cookie', 2)], 20, 105, 48),
           parcels=(3, 30, [('wreath_hat', 1)], 15, 0, 0), shards=(3, 45, [('frost_cap', 1)], 15, 0, 0),
           candles=(3, 25, [('lamp_oil', 1), ('hot_cocoa', 1)], 15, 0, 0), crumbs=(3, 25, [('beanie', 1)], 15, 0, 0))
def report(Q):
    tx = 0
    for k, (lv, coins, items, xp, kx, kc) in Q.items():
        gold = coins + sum(PRICE[i] * n for i, n in items); r1 = xp / (20 * lv); r2 = xp / kx if kx else 0; r3 = gold / (3 * kc + 45)
        fl = ('' if r1 <= .55 else ' XP>55%lvl') + ('' if r2 <= .45 else ' XP>45%fights') + ('' if r3 <= 1 else ' GOLD-HIGH')
        print(f'  {k:9s} xp {xp:3d} ({r1*100:3.0f}% of lvl{lv}) gold {gold:3d}{fl or "  OK"}'); tx += xp
    print(f'  total side XP {tx}, coins {sum(v[1] for v in Q.values())}'); return tx
def sim_all(total_xp, cookies=2, cocoa=2):
    shift = 1 if total_xp >= 60 else 0; random.seed(7); bad = False
    print('  boss win rate at intended level: none | quest consumables | consumables + ~1 level')
    for boss, L, wep, ck, co in [('flodur', 3, 3, 4, 0), ('king', 4, 3, 5, 1), ('elf', 4, 3, 5, 1), ('krampus', 5, 4, 5, 1)]:
        w = lambda L_, c_, o_: sum(bs.fight(boss, L_, wep, c_, o_)[0] for _ in range(4000)) / 4000
        a, b, c = w(L, ck, co), w(L, ck + cookies, co + cocoa), w(L + shift, ck + cookies, co + cocoa)
        t = ' TRIVIAL(consumables)' if b > .98 else ''; bad |= bool(t)
        print(f'    {boss:8s} lvl{L}: {a*100:3.0f}% | {b*100:3.0f}% | {c*100:3.0f}%{t}')
    print('  => ' + ('rewards too strong' if bad else 'consumable rewards do not trivialise any boss'))
if __name__ == '__main__': sim_all(report(NEW))

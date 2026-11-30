# Design notes (as implemented)

**Premise.** Two siblings visit Grandma Agda in Wintervale. Their dead-end grudge becomes a letter; their grandfather once mailed Krampus by mistake, and the envelope is still in the attic. Posting it brings Krampus; he takes the sibling you did *not* choose to play.

**Flow.** Prologue → choose Nora (older sister, steadier, Lantern Flash / Steady Heart) or Theo (younger brother, faster, Snowball / Reckless Dash) → village → house → letter → attic → postbox → bed → night cutscene → wake → Grandma (lantern, coins) → guard opens gate → taiga → key chest → bakery → Gingerbread King → ending hook (the Naughty List with two underlined names).

**Quest state** lives in `Game.S.quest` (`QUESTS` in items.js) and `Game.S.flags`. Scripts set both.
**Combat:** speed-ordered rounds; Attack / Skill (MP) / Item / Run. Statuses: stun, chill (-30% attack), guard. Bosses cannot be fled. Defeat = wake at Grandma's, lose 20% coins.
**Economy:** coins from fights/chests; shop sells healing, a poker and a brass lantern. No crafting.
**Saving:** manual only, at save points (`save: true` objects; the hearth event opens the slot menu).

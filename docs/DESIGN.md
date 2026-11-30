# Design notes (as built)
**Premise.** Two siblings visit Grandma Agda in Wintervale. A letter written in anger is posted in an old envelope addressed to Krampus, who takes the sibling you did not choose.
**Flow.** Prologue -> choose Nora or Theo -> village -> house -> letter -> attic -> postbox -> night abduction -> wake -> gate -> taiga -> key -> bakery -> Gingerbread King -> Krampus -> reunion -> ending -> credits. Optional before the King: Frozen Lake (Flodur), Toy Workshop (Elf Manager), Crypt, side quests.
**State** lives in `Game.S` (`js/core/state.js`): flags, quest, inventory, kills. **Combat:** speed-ordered rounds; Attack / Skill / Item / Guard / Run; charge warnings, stun, chill; bosses cannot be fled. **Saving:** manual only, 3 slots, at save points.

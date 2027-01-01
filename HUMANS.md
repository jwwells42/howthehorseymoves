# For the human

AGENTS.md is for agents. This file is for you: the words to write, the homework, and the ideas parked for later.

---

# Overhaul plan (draft, 2026-12-31 — edit freely)

**Status 2026-12-31:** Phase 0 done — the set-stars rule is decided (no code
change needed) and all three UI fixes are pushed (dd7c010 back-after-reload,
d235a04 editor board, 5306984 card marks), each waiting on one in-browser
check (see Done below). Next up: Phase 1, material & defending, Levels 2–3
first. Phase 2 and the pending decisions below are untouched.

Agreed with the agent: **foundations first**, **new content always becomes new
sets/stops/ids** (never append to an existing set, never rename ids — they are
localStorage keys), first content gap = **material & defending**.

## Phase 0 — foundations (before any content)

1. **Set-stars rule: decided, no code change.** New content always gets its own
   set. This is what sent students back to Rook: the tours were appended to the
   piece sets, and set stars are all-or-nothing (0 until every puzzle is done),
   so every student who had finished a set dropped to 0 stars.
2. **UI rule violations to fix** (small, each its own deployable slice):
   - The editor's board sits lower than every other board (260 px vs 108 px
     from the top at 1366×768) — DONE 2026-12-31
   - Card marks that come and go on `/openings` and `/games` (Review N, ✓) can
     change a card's height — breaks the "nothing moves" rule — DONE 2026-12-31
   - Back after a reload in an opening/game returns to the old mode, not the lobby — DONE 2026-12-31
3. Re-check the rook-restart reports on the ground with this mechanism in mind.

## Phase 1 — content, one level at a time

First gap: **material & defending** (the homework's biggest gap). New sets and
stops in the empty spiral slots, easiest first:

- Levels 2–3: taking a piece left undefended, saving an attacked piece, piece values
- Levels 3–4: counting attackers and defenders (is the capture safe?)
- Levels 4–6: stopping a mate threat
- Levels 5–8: getting out of a fork, getting out of a pin

Each slice: new puzzle-set file + registry entry + curriculum stop + tests,
then `npm run check`, `npm test`, `npm run build`, push, and the teacher tests
with students before the next slice. `src/curriculum.test.ts` guards level fit
(at most 9 cards, bot last).

Then, in homework order: rules & notation, openings on the path L7–14
(decision pending below), the tactics list, the endings gaps.

## Phase 2 — UI wants (after content settles)

- Smartboard touch-drawing (hold-then-drag arrows and circles) — the #1 wanted
- Trainer history/records (per-round scores, not just the best)
- Hub cleanup and the "Rook Ladder" rename — decisions pending below
- No visual redesign: `src/design.test.ts` enforces the deliberate system

## Pending decisions (see Homework → Decisions below)

- Openings on the path after Level 6?
- 18 stops that never get a ✓ (path openings, model games, Knight Routes, Knight Gauntlet)
- `/practice` and `/checkmates` hubs: keep, fold, or remove?
- "Rook Ladder" is two things — rename one?

---

# Homework

Everything still to do, in one place: what needs the teacher (positions,
PGNs, words, decisions), what Claude can do, ideas parked for later, and what's
done. Last full-site audit: 2026-11-26.

**Audit, 2026-11-26, in short:** `npm test` (163 tests), `npm run check` and
`npm run build` all pass. A headless browser visited all 327 pages the site
links to, at 1366×768 and at phone width: no errors, no dead links, nothing
wider than the screen. The board is the same size and in the same place on 171
pages (the editor is the one exception, below). So what's below is mostly
about content: what's thin, what's missing, and a few loose ends.

# For you

## Games

- **World Championship 2026.** After each round, export the broadcast from
  Lichess again and save it over `src/lib/games/pgn/wc-2026.pgn`. A game still
  being played (result `*`) is left out by itself, so the new game shows up on
  `/games` once it's finished and pushed.
- **Adding more games:** put them in a Lichess study (one chapter a game),
  export it, and drop the file in `src/lib/games/pgn/`. Claude adds one line
  to load it, and the study's name becomes its section on `/games`. Lichess's
  own analysis sentences ("Mistake. Nf3 was best.") are left out on the site;
  the `??` marks and the better line stay.

### Model Games Taken Out (3)

Their PGNs wouldn't play, so they were removed from `src/lib/games/index.ts`. To bring one back, add it with a PGN you've checked:

1. **Morphy vs Le Carpentier, New Orleans 1849.** The plan said smothered mate, but the PGN ended Qd7#, so it might have been the wrong game entirely. It failed at 15...Kc7, with Black's own pawn on c7.

2. **Short vs Timman, Tilburg 1991.** The famous king walk game. It failed at 31.Kh1, because the bishop on e4 controls h1 down the empty f3–g2 diagonal.

3. **Kasparov vs Topalov, Wijk aan Zee 1999.** It failed at 19.Qa2, because White's own pawn on b2 blocks the queen.

### New Model Games to Add (4)

Add to `src/lib/games/index.ts` with correct PGN:

4. **Lasker vs Thomas, London 1912** — 18 moves. The king is dragged by force from g8 to g1, and every sacrifice is check. The most visual king hunt ever.

5. **Réti vs Tartakower, Vienna 1910** — 11 moves. A queen sacrifice on d8, then a double check, and the bishop mates on d8. A real game, not a trap.

6. **Anderssen vs Dufresne, Berlin 1852** — "The Evergreen Game." ~24 moves. Anderssen's other famous sacrificial attack.

7. **Blackburne Shilling Gambit trap** — ~8 moves. 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4?! — if White falls for it, quick mate. Good trap to know.

(Any of these can also go in a Lichess study file, as above; a broken PGN
now fails `npm test` before it's pushed.)

## Openings

- **A line can stop where it transposes.** When a line of a study reaches a
  position another line already has by other moves, the trainer stops it
  there and shows ⇄ with the other move order. Moves written past that point
  are learned in the other line (they're the same moves in the same position).

## Positions

### Endings Still Without a Set

- **Zugzwang** — 2-3 simple positions where the side to move loses. Goal: find the move that creates zugzwang.

### Thin sets

Sets that are short next to the 10–20 puzzles most have. Fine if it's on
purpose:

| Set | Puzzles |
|---|---|
| Lucena Position | 1 |
| Pawn Races | 2 |
| Réti Study | 3 |
| Danger Zones | 10 |

### Topics the site doesn't teach yet

From comparing the path with the topics a typical club course covers, in
order of difficulty. "Fits" is where it would sit in the spiral; "Format" is
the kind of activity the site already has that could carry it; "Lichess theme"
is the puzzle-database theme `scripts/filter-lichess.py` could pull candidates
from (the Lichess puzzles are CC0). A blank theme means the positions would
have to be yours.

**Material and defending.** The biggest gap: the path teaches how to attack
and mate, but almost nothing about keeping your own pieces.

| Topic | We have | Fits | Format | Lichess theme |
|---|---|---|---|---|
| Taking a piece left undefended | The Chick bot punishes it; no puzzles | Level 2–3 | Puzzle set | `hangingPiece` |
| Saving an attacked piece: move it, guard it, block, or take the attacker | Danger Zones is the nearest | Level 2–3 | Puzzle set | `defensiveMove` |
| Piece values, and which trades win | Nothing | Level 2–3 | Lesson (like How to Win) | |
| Counting attackers and defenders: is the capture safe? | Who's Guarding (Vision, Level 13) | Level 3–4 | Puzzle set | `hangingPiece` |
| Stopping a mate threat | Nothing | Level 4–6 | Puzzle set | `defensiveMove` |
| Getting out of a fork | Nothing | Level 7–8 | Puzzle set | `defensiveMove` + `fork` |
| Getting out of a pin | Nothing | Level 5–7 | Puzzle set | `defensiveMove` + `pin` |

**Rules and notation.**

| Topic | We have | Fits | Format | Lichess theme |
|---|---|---|---|---|
| Draws: repetition, the 50-move rule, not enough pieces to mate | Play knows them; nothing teaches them. Stalemate is in How to Win | Level 3–5 | Lesson | |
| Reading and writing moves (Nf3, exd5, O-O, +, #) | Name the Square; Blindfold openings use notation | Level 3–5 | A Vision-style trainer: the board shows a move, type it (no positions needed) | |

**Openings.**

| Topic | We have | Fits | Format | Lichess theme |
|---|---|---|---|---|
| Opening principles: develop, the centre, castle early | Lines to memorize only | Level 3–4 | Puzzle set (pick the developing move) | |
| Punishing early mistakes / traps | Scholar's, Fool's, Légal's, Budapest | Level 4–8 | Model games, puzzle set | `opening` + `short` |

**Tactics.** The site has pins, forks, skewers, removing the defender and
discovered attacks. Next, roughly easiest first:

| Topic | We have | Fits | Format | Lichess theme |
|---|---|---|---|---|
| Seeing the opponent's threat; making one | Nothing | Level 5–8 | Puzzle set | |
| Trapping a piece | Nothing | Level 8–10 | Puzzle set | `trappedPiece` |
| Attacking a pinned piece | Pins | Level 8–10 | Pins 2 | `pin` |
| X-ray | Nothing | Level 10–12 | Puzzle set | `xRayAttack` |
| Under-promotion | Nothing | Level 10–12 | Puzzle set | `underPromotion` |
| More mate patterns: Anastasia, Arabian, Boden, dovetail, hook, two bishops | Seven patterns, plus Mate in 1 and 2 | Level 9–14 | Checkmate sets | `anastasiaMate`, `arabianMate`, `bodenMate`, `dovetailMate`, `hookMate`, `doubleBishopMate` |
| Deflection (forcing a defender away) | Removing the Defender (capturing it) | Level 11–13 | Puzzle set | `deflection` |
| Decoy (luring a piece to a bad square) | Nothing | Level 11–13 | Puzzle set | `attraction` |
| Double check | Discovered Attacks is the nearest | Level 12–13 | Puzzle set | `doubleCheck` |
| In-between moves | Nothing | Level 12–14 | Puzzle set | `intermezzo` |
| Interference, clearance, blocking a line | Nothing | Level 13–14+ | Puzzle sets | `interference`, `clearance` |
| Mate in 3 | Mate in 1 and 2 | Level 14+ | Puzzle set | `mateIn3` |

**Endings.** Strong already: every basic mate, KPK both ways, the square,
key squares, opposition, breakthrough, Lucena, Philidor, Réti, the wrong
bishop. Missing:

| Topic | We have | Fits | Format | Lichess theme |
|---|---|---|---|---|
| Zugzwang | (above) | Level 8–10 | Puzzle set | `zugzwang` |
| Queen vs a pawn on the 7th | Nothing | Level 10–12 | Conversion puzzle vs the bot | |
| Rook vs pawn | Nothing | Level 11–13 | Conversion puzzle | `rookEndgame` |
| Rook endings beyond Lucena and Philidor (cutting the king off, active rook) | Lucena, Philidor | Level 13–14+ | Conversion puzzle | `rookEndgame` |
| Bishop or knight against pawns | Wrong Bishop | Level 12–14 | Puzzle set | `bishopEndgame`, `knightEndgame` |
| Queen endings | Nothing | Beyond 14 | | `queenEndgame` |

**Plans and position (middlegame).** Nothing on the path yet; the model
games are the natural place. Topics: active pieces, weak pawns (isolated,
doubled, backward), open files, the seventh rank, strong squares, bishop or
knight, attacking a king left in the middle (Lichess `exposedKing`), small
plans (improve your worst piece). The 1972 games are full of these.

**Where the site is ahead:** Vision (22 trainers; most courses have a few
pages of board-vision exercises), the bitbase-backed endgame trainers, the
14-bot ladder, and memorizing openings and games with spaced review.

## Words

- **Words to write (below) is still all blank**: the bots' speech bubbles and
  the Vision how-to-play lines. Until it's filled in, the bots only animate.
- **Not checked by the words test yet:** About, Breathwork, the
  Probabilitizer, and the eval-diffs report (`NOT_CHECKED` in
  `src/words.test.ts`). Each has sentences that aren't yours or aren't listed.

## Decisions

- **No openings on the path after Level 6.** The spiral gives every level an
  opening, but the path has only four: Scholar's Mate and three that are one
  move long (`first-e4` = 1.e4, `first-e4-e5`, `first-d4-d5`), waiting for
  your lines. Levels 7–14 have none. The 1.e4/1.d4 repertoires, the Slav and
  c6 Qb6 vs the London are only on `/openings`.
- **18 path stops never get a ✓**: the four path openings, the twelve model
  games, Knight Routes and Knight Gauntlet. Openings and games now save
  progress per move, so an opening could get its ✓ when every move is known.
  A model game could get one from its best Test, if Test should be part of
  the path (it opens to watch now, as you chose).
- **"Rook Ladder" is two things.** The checkmate pattern set
  (`checkmate-rook-ladder`) and, on `/endings`, the two rooks vs king trainer
  (`endings-krrk`, called "2 Rooks vs King" on the path). Rename one?
- **Two old hubs.** `/practice` is reached only from the "Back to practice"
  link on a category page (`/learn/checkmate`, …), and `/checkmates` only by
  its address; `/tactics` already lists the checkmate patterns. Keep, fold
  into `/tactics`, or remove?
- **Level 14** has only 4 stops and no pattern; Levels 7 and 8 have 4. Room
  for some of the topics above.

# For Claude

- **CLAUDE.md doesn't match the nav**: it lists Learn, Tactics, Checkmates,
  Endings, Play, Vision; the nav is Learn, Tactics, Study, Play, Vision. The
  `/study` and `/practice` hubs aren't described.
- **`scripts/filter-lichess.py` knows six themes** (fork, skewer,
  capturingDefender, discoveredAttack, pin, pawnEndgame). Each new set above
  needs its theme added to `CATEGORIES` there.
- **The endgame win card wasn't checked in a browser** (2026-11-27): its
  "Best:" line is now always there, with stars. The type check passes, but
  no one has played Queen vs King or Philidor to a win since.
- **The eval-diffs report's page is a 1 MB script** (its data), and the
  build warns about it. Only that page loads it. Leave it, or load the data
  when the page opens.

# Ideas for later

Parking lot, started 2026-11-21. Nothing here is built.

# Analysis on the smartboard

The teacher now analyses on a touchscreen smartboard, and would one day like
everything used for analysis on this site.

## 1. Draw on the board by touch

**Wanted:** touch and hold, then drag, to draw an arrow; circle a square the
same way; more than one colour.

**Today:** `board/Board.svelte` draws arrows with a right-click drag only, all
in one colour (`MARK.good`, Lichess's green), and has no circles. A touchscreen
has no right-click, so on the smartboard nothing can be drawn.

Notes for building it:
- **Hold, then drag.** A finger that moves straight away moves a piece, as now.
  A finger held still for about half a second, then moved, draws an arrow
  instead. Held and let go on the same square, it circles that square (Lichess
  circles a square on a right-click). Drawing the same arrow or circle again
  removes it, as right-click arrows do now.
- **Colours.** Lichess picks the colour with Shift/Alt/Ctrl, which a smartboard
  doesn't have. Something to tap instead, e.g. four colour dots in the sidebar
  (`MARK.good`, `danger`, `note`, `other`), the last one picked staying picked.
- The browser's own long-press menu has to stay away (the board already blocks
  `contextmenu`), and the page mustn't scroll while drawing (`touch-action`).
- Circles are `highlight(squares, color, 'ring')` from `$lib/board-marks`,
  which the board can already draw.
- Same drawing as the study editor's draw mode (Phase 5 of the plan), so build
  it once, in Board.svelte, for both.
- Try it on the smartboard itself: how long a hold feels right is a
  measurement, not a guess.

## 2. Masters and Lichess databases beside the board

**Wanted:** the opening explorer on the analysis board: the masters database,
and the Lichess database for anyone logged in.

**Already in the repo:** the Probabilitizer talks to the Lichess opening
explorer (`src/lib/probabilitizer/lichess.ts`, both `masters` and `lichess`),
with a Lichess login of its own (`src/lib/probabilitizer/auth.ts`, in the
browser), because since Feb 2026 the explorer refuses requests without one.

Notes for building it:
- An explorer panel in the sidebar under Stockfish (the board must not move):
  each move with its number of games and a white/draw/black bar; tap a move to
  play it.
- **The login.** The explorer needs a Lichess sign-in; the Probabilitizer's
  (`src/lib/probabilitizer/auth.ts`, in the browser only) could be shared.
- **Check the school network first:** chessdb.cn is blocked there. See whether
  `explorer.lichess.ovh` gets through before building anything.

## 3. Ask the teacher about analysis

"All the things I use for analysis": ask for the full list (what's open on the
smartboard during a lesson) before designing the panel.

# Records for the trainers

**Wanted** (the teacher, "if feasible"): records for trainers like Color of
Square.

**Already there:** every timed Vision trainer saves its best score and best
stars on the device (`{key}-best`, `{key}-best-stars`, e.g.
`blindfold-color-best`, through `saveBest` in `state/storage.ts`).

**Not there yet, and feasible:**
- **A history:** each round's score and date, not just the best, so progress
  over weeks can be seen, on the device. Small: one round is about 20 bytes.

# Done

- **Card marks keep their room on `/openings` and `/games`** (2026-12-31): "Review N" now always renders in a fixed-width slot (empty when nothing is due) and the ✓ is always drawn, hidden until earned — the same rule as the stars, so a card never rewraps when a mark appears. Worth one in-browser look, especially at phone width, where the reserved slot narrows descriptions.
- **The editor's board sits where every other board sits** (2026-12-31): the editor now uses BoardPage + BoardLayout like every other board screen — the board under the back link, all controls in the sidebar (which scrolls when they are taller than the board); on screens too narrow for the sidebar beside the board, the page scrolls instead of clipping. Worth one in-browser look at 1366×768 and at phone width.
- **Back after a reload lands on the lobby** (2026-12-31): the trainer clears the history entry's `openingPhase` with `replaceState` when it opens on the lobby, so Back from a mode opened after a reload no longer returns to the interrupted mode. Worth one in-browser check: reload inside a mode, open another, press Back.
- **Greco Mate** and **Greco Greek Gift**: their PGNs were fixed and both now play to the end.
- **Lucena, Philidor, Réti, Wrong Bishop, Pawn Races**: each is an endings set on `/endings` and on the path. Philidor and Wrong Bishop use the "hold the draw" trainer.
- **Opposition**: taught in the Pawn Endings lesson's Opposition section, rather than as a set of its own.
- **Games to memorize** (2026-11-26): every game on `/games` opens like an
  opening, with Watch, Learn, Review and Test, both sides played. The 1972
  match (20 games; game 2 was a forfeit) and the finished 2026 games are in.
  Every game's PGN is now tested, and so are the comments in `.pgn` files.
- **Flow is now Watch** (2026-11-26), for openings and games.
- **A repertoire tree, with transpositions** (2026-11-26): Explore shows the
  repertoire as a tree beside the board, a row for each stretch between
  branches, with a dot for how much is learned. A line that transposes into
  another stops there with ⇄ and the move order it joins, in the tree and in
  Learn, Review and Watch. In your repertoires that's the London's
  2.Nf3 Nf6 3.Bf4 Qb6 and the Slav's 3.Nf3 Nf6 4.Nc3.
- **Stars are always there** (2026-11-27): every star a student can earn is
  drawn from the start, grey until it's earned, so nothing moves when it is:
  the cards on the path and on `/tactics`, `/checkmates`, `/practice`,
  `/endings`, `/vision`, `/board` and `/games`, puzzle lists, Place the
  Pieces' stages, and trainers' start screens ("Best: 0 ☆☆☆") and result
  screens. Every card on the path is now one size, room for a name on two
  lines included. The endgame trainers on `/endings` (Queen vs King, Rook
  Ladder…) show their stars from the path, which they didn't before.

---

# Words to write

Every place on the site that had AI-written words and might want your words
instead. Nothing here shows on the site until you write it.

**How to fill it in:** write after the colon. For a bot, separate several lines
with ` / ` and one is picked at random each time. Leave a slot blank and that
spot stays empty. Then tell Claude it's filled in, and it copies your words into
the code exactly as written, and into `src/words.txt` (the list `npm test`
checks every sentence on the site against).

If you'd rather type straight into the code, the file is named in each section.
Add any sentence you write there to `src/words.txt` too, or `npm test` fails.

---

## 1. Bot speech bubbles

File: `src/lib/characters/bots.ts`, each bot's `reactions`.

Right now every bot reacts with its animation only. A bubble is about 12rem
wide, so roughly 20 letters to a line. Students who can't read get the
animation either way.

The moments, and what the bot's picture does at each:

- **greeting**: a new game starts
- **thinking**: while it picks its move (rocks side to side)
- **move**: after an ordinary move of its own (tilts)
- **capture**: it takes one of your pieces (bounces)
- **check**: it puts your king in check (jumps)
- **captured**: you take one of its pieces (shakes)
- **checkmate**: it checkmates you (celebrates)
- **checkmated**: you checkmate it (droops)
- **draw**: the game is a draw
- **resign**: you resign. The code has a note asking these to be kind and never gloating

### The Sloth: Level 1 boss (plays any legal move at random)

- greeting:
- thinking:
- move:
- capture:
- check:
- captured:
- checkmate:
- checkmated:
- draw:
- resign:

### The Chick: Level 2 boss (grabs the biggest capture it can, never checks if it's safe)

- greeting:
- thinking:
- move:
- capture:
- check:
- captured:
- checkmate:
- checkmated:
- draw:
- resign:

### The Pig: Level 3 boss (picks among moves that look good, often a poor one; sometimes leaves a knight to be taken; doesn't see mate in 1 coming)

- greeting:
- thinking:
- move:
- capture:
- check:
- captured:
- checkmate:
- checkmated:
- draw:
- resign:

### The Frog: Level 4 boss (picks among good moves, often not the best; doesn't see mate in 1 coming)

- greeting:
- thinking:
- move:
- capture:
- check:
- captured:
- checkmate:
- checkmated:
- draw:
- resign:

### The Duck: Level 5 boss (like the Frog but picks better; still doesn't see mate in 1 coming)

- greeting:
- thinking:
- move:
- capture:
- check:
- captured:
- checkmate:
- checkmated:
- draw:
- resign:

### The Rabbit: Level 6 boss (picks among good moves, not always the best; stops mate in 1)

- greeting:
- thinking:
- move:
- capture:
- check:
- captured:
- checkmate:
- checkmated:
- draw:
- resign:

### The Penguin: Level 7 boss (plays its best one-move answer, but doesn't see mate in 1 coming)

- greeting:
- thinking:
- move:
- capture:
- check:
- captured:
- checkmate:
- checkmated:
- draw:
- resign:

### The Panda: Level 8 boss (plays its best one-move answer; takes what you leave, spots mate in 1)

- greeting:
- thinking:
- move:
- capture:
- check:
- captured:
- checkmate:
- checkmated:
- draw:
- resign:

### The Goat: Level 9 boss (looks two moves ahead, often not for the best)

- greeting:
- thinking:
- move:
- capture:
- check:
- captured:
- checkmate:
- checkmated:
- draw:
- resign:

### The Monkey: Level 10 boss (looks two moves ahead, but not always for the best)

- greeting:
- thinking:
- move:
- capture:
- check:
- captured:
- checkmate:
- checkmated:
- draw:
- resign:

### The Gorilla: Level 11 boss (looks two moves ahead, nearly always plays the best it finds)

- greeting:
- thinking:
- move:
- capture:
- check:
- captured:
- checkmate:
- checkmated:
- draw:
- resign:

### The Bear: Level 12 boss (looks two moves ahead, plays the best it finds)

- greeting:
- thinking:
- move:
- capture:
- check:
- captured:
- checkmate:
- checkmated:
- draw:
- resign:

### The Elephant: Level 13 boss (looks three moves ahead, not always for the best; knows some openings by heart)

- greeting:
- thinking:
- move:
- capture:
- check:
- captured:
- checkmate:
- checkmated:
- draw:
- resign:

### The Owl: Level 14 boss (looks three moves ahead, knows some openings by heart)

- greeting:
- thinking:
- move:
- capture:
- check:
- captured:
- checkmate:
- checkmated:
- draw:
- resign:

---

## 2. Optional: how-to-play lines for the Vision trainers

Files: `src/lib/components/blindfold/`, one per trainer.

Each trainer's start screen had a short paragraph explaining the game. They're
gone, so the start screen is now the name, the best score and Start. These are
for students who read. Write one only where you think it's needed.

- Color of Square:
- Same Diagonal?:
- Knight Squares:
- Neighbor Squares:
- Move Counting:
- Relative Position:
- Piece Reachability:
- Piece Count:
- Flash Position:
- What Changed? (it also said to type the square a piece moved to *or* from):
- Where Did It Land?:
- Who's Guarding Whom?:
- Blind Tactics (it also explained the "Delay moves" setting):
- Blindfold Puzzles:
- Blindfold Mate, all five (it also gave the move format, e.g. Qd2):
- Knight Routes:
- Bishop Routes (it also said to press Can't reach! when there's no route):
- Rook Maze:
- Knight Gauntlet (it also said: don't land on a square the queen attacks):

---

# Bot personality — ideas for the next pass

Parking lot for the bot ladder. Nothing here is built. The ladder that shipped
(see the Bot System section of `AGENTS.md`) tunes bots by **strength** —
`slack`, `depth`, the mate-scan, the opening book. That gets the difficulty
curve right but leaves every bot feeling like the same opponent playing better
or worse.

The idea worth chasing: make each bot distinctive by **how it plays and how it
behaves**, not just how well.

Written for the old eight-rung ladder. The six bots added on 2026-11-17 (the
Pig, Duck, Penguin, Goat, Gorilla and Elephant; fourteen rungs now, one per
level) have no rows in the tables below yet.

## The bug that started this

The Sloth answers instantly. A sloth should be the slowest thing on the board.
Right now thinking time is a flat 400 ms for every rung
(`use-game.svelte.ts:120`, the `setTimeout` that ends `}, 400);`), so the fastest-computing bot and the slowest-computing
bot feel identical to wait for, and neither matches its animal.

## 1. Per-bot thinking time

Add `thinkMs` to `BotSpec` and let `makeBotMove` use it instead of the hardcoded
400. A range (`[min, max]`, picked randomly) reads more alive than a constant.

| Bot | Feel | Rough `thinkMs` |
|---|---|---|
| Sloth | Dozy. Takes forever, plays a random move anyway | 2500–4000 |
| Chick | Impulsive, pecks at the first shiny thing | 150–350 |
| Frog | Sits still, then hops suddenly | 800–1600 |
| Rabbit | Quick and twitchy | 250–500 |
| Panda | Calm, unhurried, deliberate | 1200–2000 |
| Monkey | Erratic — sometimes instant, sometimes ages | 200–2500 |
| Bear | Heavy and methodical | 1500–2500 |
| Owl | Instant while in book ("I know this one"), long once out | 150 in book / 2000+ out |

The Owl one is nearly free and the most characterful: it already answers from
book instantly. Pair it with a book-specific speech line.

**Constraint:** the search is synchronous on the UI thread, so real compute time
freezes the avatar animation and speech bubble. `thinkMs` must be an *artificial*
delay with the thread free — that's what makes it read as thinking rather than
hanging. Don't buy thinking time by making the search slower.

## 2. Playstyle — move constraints and opening books

A filter applied to the legal move list before scoring. This is what would make
bots genuinely memorable, and each constraint teaches something specific.

Sketch: `moveFilter?: (board, color, moves) => Move[]` on `BotSpec`, applied in
`pickBotMove` before dispatching to the search.

| Bot | Constraint | What the student learns |
|---|---|---|
| Sloth | Only moves one square at a time (no long slides, no knight leaps) | Long-range pieces are powerful; a slow opponent can't defend across the board |
| Chick | Must capture if a capture exists | Bait it — offer something poisoned |
| Frog | Prefers knights, and pawn double-pushes — things that "hop" | Knights move differently from everything else |
| Rabbit | Always runs an attacked piece away if it can | Forks — it can only run one way |
| Monkey | Prefers checks and captures even when quiet moves are better | Not every check is a good move |
| Bear | Never retreats — pieces only move forward or sideways | Overextension; retreat is a resource |
| Owl | (none — it's the pure test) | — |

### A knight-heavy opening book for the Frog

A frog hops; so does a knight. Giving the Frog its own book full of early knight
moves — Four Knights, Two Knights, Petrov, knight-first setups, Nimzowitsch —
would make it *recognisably* the hopping bot from move one, before the student
has seen enough of the game to judge anything else. It's flavour and teaching at
once: the student meets knights everywhere at exactly the level where the
curriculum introduces them.

Practical notes for building it (the book format is deliberately easy to hand-edit):

- Lines live as **plain PGN strings** in `src/lib/logic/opening-book.ts`, parsed
  once on first use. Write them as normal moves; no FENs, no keys.
- **Only Black's moves are stored** — the bot always plays Black, and the White
  moves in each line just steer which positions get covered. So write lines that
  reach the positions students actually reach.
- `bookMove()` is keyed by `boardToKey()`, so transpositions are handled for
  free. Two lines arriving at the same position both work.
- **One change is needed first:** `usesBook` on `BotSpec` is a boolean tied to a
  single shared book, so the Frog can't have a different one yet. Make it a book
  id (e.g. `book?: 'main' | 'knights'`) and have `bookMove(board, color, which)`
  pick the map. Small change, but it has to come before a second book exists.
- The Frog runs `slack: 1.4`, so it will wander out of book quickly and play
  loosely afterwards — which is the point. The book only needs to cover the first
  4-6 moves to establish the character.

### An early bot that always goes for Scholar's Mate

One of the low rungs should try the four-move mate *every single game*. The
curriculum already teaches it — `opening-scholars` is a Level 3 stop, "learn and
defend against the fastest checkmate" — and right now nothing ever actually
plays it at them. A bot that reliably does turns that lesson into a drill: the
student gets to defend it over and over until it's automatic.

**The wrinkle: the bot plays Black, so it's the mirror.** Not Qh5 and Bc4 hunting
f7 — it's `…e5`, `…Bc5`, `…Qh4` all bearing down on **f2**, the square the white
king is defending alone. Worth being deliberate about, because a student who has
only ever seen the White version may not recognise the same idea pointed at them.

Which rung is a teaching call, not a technical one:

- **The Chick (L2)** — fits its character perfectly; it's already the bot that
  lunges at material, and it would meet the student *before* the Level 3 lesson.
  Getting mated in four is a strong motivation to go learn why. Or it's just
  demoralising. Your call.
- **The Pig (L3)** — ends the level the lesson is in, so it's pure practice of
  something just taught. Safer, less dramatic.
- The Frog (L4) comes right after, but is already earmarked for the knight book
  above.

Notes for building it:

- Same prerequisite as the Frog book: `usesBook` must become a book id first.
- Books work with **any** search mode — `bookMove` is consulted before the search
  in `pickBotMove`, so even `random` or `greedy` bots can follow one.
- **Author and verify the lines yourself.** Claude-generated PGN routinely
  contains illegal or simply bad moves, and this one has to be exactly right to
  teach the pattern. `scripts/bot-ladder-match.ts` won't catch a *wrong* line,
  only an unreachable one — the book parser throws on illegal SAN, so a line that
  parses is legal but not necessarily good.
- Nice side effect: when the student defends correctly, the bot is out of book
  with its queen stranded on h4 and will usually be worse. That is exactly the
  lesson — early queen sorties get punished — and it happens without any special
  code.

**Hard requirement:** a filter must never return an empty list. Always fall back
to the unfiltered moves, or the bot has no move and the game state breaks
(`use-game.svelte.ts:125` currently leaves `waitingForBot` stuck true if
`pickBotMove` returns null).

**Also:** a constraint changes strength, not just flavor. The Sloth restricted to
one-square moves can't develop at all, and the two weakest rungs already draw a
lot by hitting the 300-ply cap in self-play. Re-run
`scripts/bot-ladder-match.ts` after adding any constraint and confirm the ladder
is still monotone.

## 3. Horse icons for the levels — dropped

Dropped 2026-11-21: the horse level names (Foal, Colt, Trotter, …) were taken
out, and the levels are just numbered now ("Level 1", "Level 2", …).

## 4. Smaller things

- **Reaction lines tied to the constraint.** The Chick complaining when there's
  nothing to eat; the Bear refusing to retreat out loud. Reactions currently only
  fire on captures, checks, and game end — a "stuck" or "annoyed" pool would add
  a lot for very little code.
- **Per-bot board accent.** Each character already has a `color` used for its
  name and pips; tinting something small on the board during that bot's game
  would make the opponent feel present.
- **Show the trophy count somewhere central**, e.g. "5 of 14 bosses beaten" on the
  landing page. The data is already in localStorage (`bot-beaten-{level}`).

## 5. Known limitations worth fixing if the engine gets another pass

- `applySimpleMove` (`bot.ts`) drops castling rights and the en passant square,
  so **castling is invisible to the minimax search** below the root. The bots
  effectively never plan to castle; they only stumble into it at the root.
- There is no endgame king piece-square table — only the midgame one — so the
  minimax bots keep their king in the corner in king-and-pawn endings, which is
  exactly wrong.
- No quiescence search. Depth 3 was measured and is fine (it lifted the Owl from
  63% to 85% against the Bear), but anything deeper without quiescence is a
  gamble, and past depth 3 the search needs a Web Worker regardless.

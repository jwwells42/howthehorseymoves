# AGENTS.md

Root directives for every agent working in this repository.

## Human-facing text

- Agents do not author human-facing product or end-user text. The human developer/teacher supplies that wording.
- This includes UI sentences, puzzle and lesson instructions, descriptions, feedback, bot dialogue, and other product copy.
- Do not invent, polish, paraphrase, or otherwise improve that text. When asked to place human-supplied wording, copy it verbatim.
- If wording is missing, use an existing symbol, chess term, number, or visual cue, or ask the human developer.
- Never add invented wording to `src/words.txt` or elsewhere just to make `src/words.test.ts` pass.

## Human maintainability

- Keep code and data simple enough for a human to maintain by hand.
- Prefer clear, readable, explicit solutions over clever or highly abstracted ones.
- Follow existing patterns, keep changes minimal, and avoid unnecessary abstractions or generated complexity.
- Do not hide problems with `eslint-disable` or `svelte-ignore`; fix the underlying issue.

## Stack and dependencies

- Use Svelte 5 runes mode, SvelteKit, strict TypeScript, and scoped CSS.
- Prefer Svelte, SvelteKit, web-platform capabilities, and existing dependencies before adding anything new.
- Avoid extra packages. Ask the human developer before adding a genuinely necessary dependency.
- Do not add Tailwind CSS or another styling framework. Use scoped `<style>` blocks and the design tokens in `src/app.css`.

## Verification

- Run `npm run check` and `npm test` after relevant changes.
- Run `npm run build` before committing or when verifying production behavior.

## Project map — check here before building anything new

Previous agents have reinvented existing components. Before writing new code, find out whether the thing already exists:

| You need to… | Use this — do NOT rebuild it |
|---|---|
| Show a chess board | `src/lib/components/board/Board.svelte` — the one board. `BoardLayout.svelte` and `BoardPage.svelte` wrap it for page layout. |
| Apply chess rules (moves, check, mate) | `src/lib/logic/` — `moves.ts`, `attacks.ts`, `pgn.ts`, `types.ts`. Tested in `logic.test.ts`. |
| Add a puzzle | `src/lib/puzzles/` for data, `PuzzleShell.svelte` + `src/lib/state/use-puzzle.svelte.ts` for the runner. See README "Adding content". |
| Show a bot opponent | `src/lib/logic/bot.ts` (8 rungs) + `src/lib/characters/` for avatars. |
| Build UI (buttons, cards, pages) | `src/lib/components/ui/` — `Button`, `Page`, `CardList`, `LinkCard`, `StarRating`, `ProgressBar`, etc. |
| Save or read progress | `src/lib/state/progress-store.ts` + `storage.ts`. Optional cross-device sync in `src/lib/sync/`. |
| Style anything | Design tokens in `src/app.css` (`var(--ink)`, `var(--surface)`, …). `design.test.ts` enforces contrast. No hardcoded colors. |
| Show a model game / PGN | `src/lib/components/game/` — `GameViewer`, `PgnExplorer`, `GameShell`. |
| Add an opening | `src/lib/openings/` — PGN files in `pgn/`, parsed by `parser.ts`. |
| Add a blindfold trainer | `src/lib/components/blindfold/` — 24 exist; check the list before adding a 25th. |
| Add an endgame trainer | `src/lib/components/endgame/` + `src/lib/logic/endgame.ts`, `kpk-bitbase.ts`. |

Routes in `src/routes/` should be thin: load data, render components from `src/lib/components/`. Business logic belongs in `src/lib/`, not in `+page.svelte` files.

## Coordinate conventions — read before touching square math

Two rank conventions exist in this codebase. **Do not mix them.**

| Module | Convention | `[0,0]` = |
|---|---|---|
| `src/lib/logic/` (types, moves, attacks, bot, pgn, endgame) | rank 8 = index 0 (FEN order, same as chess.js) | a8 |
| `src/lib/components/blindfold/` | rank 1 = index 0 (visual order, same as lichess) | a1 |

Both are internally consistent. The public API (`getValidMoves`, `getLegalMoves`, `applyMove`, `parseFen`) accepts and returns `SquareId` strings (`"e4"`), so callers never see the internal convention. Only touch raw `[file, rank]` coordinates within a single module, and match that module's existing convention. See the comment on `squareToCoords` in `types.ts` for details.

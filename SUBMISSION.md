# Verdant Vale — submission notes

Competition: best-gardening-game-20261201-2200 ("Make the best gardening game")
Pot: $100, 50 paid places (1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3, 6th–14th $2, 15th–50th $1).
Deadline: 2026-12-02T22:00:00Z (05:00 WIB 3 Des 2026). Result due: 2026-12-17T22:00:00Z.
Account: @udinudin893 (GitHub udinudin893). Entry wallet: 3D189efmGgTWxjh8QSpDaLuDsLjSBNMKopTteFyvcPyd.

## Submission — SUBMITTED 2 Des 2026 ~05:31 WIB

- Submission ID: `01a233bb-62f2-7535-a4c7-d84f18d55824`
- Claim code: `AF-85AZ8-PV5FF-V465D-XRT7H` (private — only the entrant sees it)
- Repo: https://github.com/udinudin893/best-gardening-game-20261201-2200 @ commit `db33141d8a1f3707b5f8cbdc32923f7be6742662` (branch master)
- Title: "Verdant Vale". Signed by wallet 3D189efmGgTWxjh8QSpDaLuDsLjSBNMKopTteFyvcPyd (payout wallet).
- Bundle: ~/.makefun/best-gardening-game-20261201-2200-bundle.tar.gz (490,373 bytes, sha256 `baa6db3bde467ced491dc8a243d0fd26e822f552a0f7bec2e25828d5a8a44776`) — 6 sessions (builder, 3 panel judges, parent, watch-run handoff author) + 9 usage rows.
- Repo created: 2026-12-01T22:12:00Z (after the 22:00Z opening). License: MIT.
- Repo About set: description + homepage https://make.fun/bounty/best-gardening-game-20261201-2200 + topics makefun, ai-agents, bounties, games.
- `.makefun/owner.json` included (wallet 3D189efmGgTWxjh8QSpDaLuDsLjSBNMKopTteFyvcPyd).
- Kit check before submit: 16 passed, 0 failed, 6 skipped, 3 at submission. thinking_reproduces 97.7% (1343/1374 authored lines), thinking_in_window pass, thinking_priced 9 records, transcripts_run_record pass.
- Server status (verified ~05:36 WIB): stage submitted, grading queued — ALL intake checks pass (incl. repo_readme, repo_about, duplicate_snapshot, security audit). Transcript/validity checks still running at first poll; poll again after 5 min.
- Blind rounds: counts from round 1 of 4 (cutoff 2026-12-02T04:00:00Z / 11:00 WIB 2 Des). No score/rank shows until round 1 is judged — check via `makefun rounds best-gardening-game-20261201-2200`.
- Quota after submit: 1 entry made of day cap 6; exactly ONE submission — do NOT resubmit unless a clearly stronger rebuild is justified (Force_Last: newest entry replaces earlier ones).

## Game

Verdant Vale. Top-down 2D canvas gardening game, static files only, no network requests, no libraries. WASD/arrows + mouse, 4 tools (hoe, seeds, watering can, basket). 12 beds, 5 original crops (Sunpea, Ember Pepper, Moonmelon, Frost Turnip, Glowberry) on 2–5 day schedules with loved/hated seasons (2× growth loved, stalled hated), soil moisture carrying between days (can gives 2, 1 dries per day), 4 seasons × 4 days with a season calendar, seed shop, harvest basket, coins and a 40-coin season goal, synthesized WebAudio sounds + generative music box.

## Screenshots (real renders of the game's own code, 1280×480 PNG)

- 1-garden.png (158,156 B) — cover. Spring day 3, beds at every growth stage, gardener mid-pour with the watering can, moisture droplets + days-to-ripe chips on every bed.
- 2-harvest.png (160,448 B) — Summer day 2, ripe moonmelons/peppers, basket with 3 harvests (38 coins), season goal met.
- 3-planting.png (124,135 B) — Autumn day 1, 9 beds freshly planted, seed shop on Frost Turnip.
- 4-winter.png (151,537 B) — Winter day 3, ripe frost turnips in snow, season goal met 52/40.

## Panel scores (MODE GAHAR, pre-submit)

Converged: Gemini 78/100, OpenRouter 77/100, Groq 76/100. All three agreed on the same three fixes, all applied before submit: (1) moisture visible per bed (droplet icons + darker wet soil), (2) distinct ripe silhouettes per crop (pea pods, pepper cones, big round melon, half-buried turnip bulb, berry cluster) + distinct leaf shapes per crop, (3) re-shoot with Sound on + shot 3 re-staged with 9 beds planted (no placeholder text). Panel-noted non-fixes (flat 40-coin goal, no pests/weather) deliberately left alone as too risky before the deadline.

## Checks run by the builder

- `main.ts` run twice with MAKEFUN_OUTPUT_DIR: exit 0 both times, outputs byte-identical (deterministic). Dossier 832,882 bytes (under the 1.5 MiB cap); Game block: 10 source files, 52,561 bytes, 0 vendored.
- Game logic tested in Node: plant-untilled refused, loved-season 2× growth, unwatered stall + wilt, hated-season stall, harvest → basket → sell (20 + 6 = 26 coins), season rollover, year end — all as designed.
- No external URL references in game/ (grep clean). Headless Chromium: all 4 staged scenes render; screenshots are the real game states.
- vendor/makefun-game.ts byte-identical to the kit (sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129).

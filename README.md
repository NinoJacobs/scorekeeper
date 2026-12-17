# Tabletop Scorekeeper

A mobile score sheet for physical Qwirkle, Scrabble, Flip 7, Phase 10 and Skyjo games. Supports two or more named players with no fixed player cap, turn scores, bonuses, passes, tile exchanges, corrections, undo, final adjustments and CSV downloads.

Plain HTML, CSS and JavaScript. No backend, login, dependencies or build step. Scores are saved in this browser’s local storage, with multiple saved games and refresh recovery. They do not synchronize across phones. Clearing browser storage removes saved score sheets; CSV download provides a separate copy. Storage failures are shown instead of claiming a successful save.

## Scoring

Enter a turn’s points before any bonus selected in the app. If a bonus is already included in your number, leave the bonus control off. Board placements, premiums, words and tile values are entered by the people playing; this is not a board validator or a word calculator.

- Qwirkle: +6 for each completed six-tile line. The end screen optionally adds +6 for going out. Leave it off if already recorded.
- Scrabble: +50 for using seven tiles in a turn. At finish, enter remaining rack values to deduct them. If a player emptied their rack, credit them the other players’ remaining values. With nobody going out, only deductions apply. A final-score tie uses scores before rack adjustments; an unresolved tie remains a shared win.
- A pass or exchange records zero and moves to the next player. Tap a player’s score to choose a different person for the next entry.
- **Edit score** and **Undo** sit directly below the scoreboard after a turn is recorded. Undo removes the latest turn, restores that player’s turn and refills the entry form so a mistaken score can be corrected and submitted again. Older turns have an **Edit** button in the history.
- Edit recalculates a previous entry, including its owner, base points and bonus. Undo removes the latest turn and restores that player’s turn. Reopen removes final adjustments while keeping all turn entries.

References linked from the app’s help:

- [MindWare Qwirkle rules](https://www.mindware.orientaltrading.com/pdf/instructions/52132.pdf)
- [Hasbro final scoring](https://hasbro-new.custhelp.com/app/answers/detail/a_id/105/~/how-does-a-scrabble-game-end%3F-does-play-continue-if-someone-plays-all-their)
- [Scrabble scoring and bingo](https://playscrabble.com/news-blog/scrabble-rules-official-scrabble-web-games-rules-play-scrabble)

## Run and publish

```sh
npm run dev
# http://127.0.0.1:5177
npm test
```

Python is used only for the convenience preview command and Node 20+ only for the model tests. Publish the repository root from main using GitHub Pages. All application assets use relative paths. Optional Google Fonts have system fallbacks.

Link directly to a mode with `?game=qwirkle` or `?game=scrabble`. Saved sessions use a hash ID that only identifies data already stored in that browser; sharing it does not share the scores. The app links back to the Tabletop hub.

`score.js` contains immutable scoring and adjustment logic, `app.js` manages the interface and storage. Tests cover arithmetic, multiple Qwirkle bonuses, bingo, final deductions/credits, tie-breaking, edit, undo, serialized state, validation and immutability.

Use **Add player** to add seats and the remove button beside a name to remove a seat during setup. At least two remain. Larger scoreboards wrap into rows on phones. Existing saved games keep their players and scores.

## Flip 7

Open `?game=flip7`. Record every player’s final number cards, plus-card total, ×2 and Bust at the end of each physical round. Seven unique numbers automatically add 15. ×2 doubles only the number-card sum. A unique leader at 200 or more wins after the complete round; tied leaders keep playing. Physical action cards are resolved at the table. Edit any round or undo the most recent complete round; totals and winner status recalculate. Scores save on this device and export using Download scores. [Official rules and FAQs](https://theop.games/pages/flip-7-faqs).

## Phase 10 and Skyjo

Open `?game=phase10` or `?game=skyjo`. Both support complete-round entry, saved games, CSV, edit any round and undo. Phase 10 tracks each current phase, displays its requirement, advances only completed phases and uses leftover-card penalties (1–9: 5; 10–12: 10; Skip: 15; Wild: 25). Finishing phase 10 takes priority over total score; simultaneous finishers compare penalties. A remaining tie enters a phase-10 playoff for only those tied players, won by the first to go out. Corrections replay progression from round one; undo later rounds first if a correction would finish the game before later recorded rounds.

Skyjo accepts final grid totals −24 to 144, after column clears and before doubling. Select the player who revealed their last card; their positive score doubles unless strictly lower than every other score, including ties. Zero/negative scores never double. The game ends after a complete round once any total reaches 100; lowest total wins and exact ties share the win. Physical cards, phase validation and grid clearing are handled at the table.

Rules: https://www.phase10.com/instructions and https://magilano.com/en/products/skyjo .

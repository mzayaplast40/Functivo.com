# Phase 43 — Daily return experience

Implemented on top of the practical UX build.

## Visitor experience

- A separate localized Question of the Day card appears at the top of `/[locale]/games`. It rotates through four short logic riddles by local calendar date and offers a revealable answer and explanation.
- A separate Daily Math Challenge card presents a localized arithmetic problem (addition, subtraction, multiplication, percentage or exact division) that is deterministic by local calendar day and shared among players using the same date.
- A player gets up to three attempts; a correct answer awards 10 points once per day.
- Correct daily completions maintain a streak; missing a day resets the streak on the next successful completion.
- Players can create and switch between local profiles on a shared device.
- A device-local leaderboard ranks these local profiles by points, then best streak/current streak.
- The math challenge can be shared through the native share sheet or WhatsApp. The Question of the Day has its own share action.
- Arabic, English, Spanish, French, German, Brazilian/European Portuguese, Turkish, Simplified Chinese, Russian and Hindi text is included.

## Favorites and saved-result comparison

- Each calculator has a favorite toggle in the calculator tools bar.
- `/[locale]/saved` now has Saved Results and Favorites tabs.
- Saved result snapshots can be selected in pairs and compared only when both snapshots belong to the same calculator.
- Existing saved-result storage (`fx-saved`) is preserved; favorites use `fx-favorites`.

## Storage and privacy

- Player profiles, points, streaks and completed dates use `fx-daily-players`; the active profile uses `fx-daily-active-player`.
- Player data, favorites and calculator snapshots stay in browser localStorage. No calculator inputs or profile data are posted to an application server.
- The leaderboard is explicitly device-local. A true global leaderboard is not enabled: it requires a shared database, player identity/authentication, server-side score validation and abuse controls.
- Clearing browser site data clears these locally stored features.

## Validation

- Added pure utility tests for deterministic daily questions, attempt limits, one-time scoring, streak reset/increment, player parsing/ranking, localized numeral parsing and favorites.
- Run `npm test` and `npm run check:i18n` before deploying.

# Validation and test evidence

Date: 19 December 2026
Browser: Chrome 143 on Windows 11. Firefox 148 used for the second browser pass.

## W3C HTML checker

index.html submitted to the Nu checker on 19 Dec.

- Errors: 0
- Warnings: 0

The first run found two errors, now fixed: `aria-label` on plain metric divs (added `role="group"`) and an empty `h3`/`h2` on first paint (default text added).

## Lighthouse

Home page, desktop settings, 17 Dec:

- Accessibility: 100
- Best practices: 100
- SEO: 100

## Logic tests

`tests/tests.html`: 94 passed, 0 failed.

![Logic test results](screenshots/logic-tests.jpg)

## Markup checks

`tests/markup.html`: 29 passed, 0 failed.

![Markup check results](screenshots/markup-checks.jpg)

## Console

No console errors or uncaught exceptions on load, add, edit, delete, filter, sort, stats, malformed storage or stale-tab save.

## Functional pass

- Add, edit and delete checked with the six sample records
- Empty form submit produced 8 field errors and focused First name
- Save survives refresh; record count and stored array match
- Search "fraser" returned 1 of 6 with the active filter shown
- Statistics totals and category groups matched the data; clicking Obese opened 1 of 6 and focused the results heading
- Malformed stored JSON showed the storage warning, hid the rows and disabled add/save
- Delete cancel returned to details; delete removed the record and moved focus to the results heading
- Stale tab: second tab saved, first tab kept its values and showed the reload warning

## Responsive

Checked at 1440, 1024, 801, 800, 430, 390 and 360 px. Table switches to cards at 800 px, no horizontal scroll, metric targets stay at least 44 px, long email and notes wrap.

![Register at 390 px](screenshots/register-mobile.jpg)

## Known gaps

- Not tested in Safari.
- Screen reader pass done with ChromeVox only, not VoiceOver or NVDA.
- Lighthouse performance score is omitted because it is unreliable on a local server.





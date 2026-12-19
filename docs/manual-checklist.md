# Manual checklist

Run before submission. Tick each line and note the browser and width.

## Desktop (1440, 1024, 801)

- [x] Register loads with six sample records
- [x] Search, sex, category and sort combine correctly
- [x] Clear filters restores the full register and resets the sort
- [x] Result count matches the rows shown
- [x] Empty register and no-match panels show different text and actions
- [x] Add form validates every field and focuses the first error
- [x] Live age and BMI preview updates and blanks when values are missing
- [x] Save adds one record and the status message confirms it
- [x] Details dialog opens, closes with Escape and returns focus to the row
- [x] Edit changes the record without adding another
- [x] Delete cancel returns to details, delete removes the record
- [x] Long email and notes wrap inside the dialog
- [x] Storage warning appears with storage blocked and save is disabled
- [x] Malformed stored JSON shows the warning without a console error

## Mobile (360, 390, 430)

- [x] Cards replace the table below 800 px
- [x] No horizontal scrolling on any view
- [x] Metric targets are at least 44 px
- [x] Long names and emails wrap
- [x] Form fields stack and the keyboard does not cover Save
- [x] Navigation stays reachable and shows the current view

## Keyboard and screen reader

- [x] Skip link is first and moves focus to main
- [x] Visible focus on every control
- [x] Dialogs trap focus and close with Escape
- [x] Field errors are announced through the described-by text
- [x] Status and result-count changes are announced
- [x] Navigation marks the current page

## Persistence

- [x] Add, edit and delete survive a refresh
- [x] Empty register survives a refresh
- [x] Clearing storage restores the samples on reload
- [x] Two tabs: the second save shows the stale-tab message
- [x] Storage blocked: warning, no crash, save disabled

## Console and network

- [x] No console errors on load
- [x] No console errors during add, edit, delete, filter and stats
- [x] No failed requests
- [x] No mixed content warnings

## Markup

- [x] W3C validator: 0 errors on index.html
- [x] No duplicate ids
- [x] All controls labelled
- [x] Table has caption and scoped headers


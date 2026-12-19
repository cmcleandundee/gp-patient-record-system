# GP Patient Record System

Coursework project for the web development module. A front-end patient record system for a fictional GP surgery, built with plain HTML, CSS and JavaScript. No frameworks and no build step.

The register lets staff search, filter and sort fictional patient records, add and edit patients with validation, and delete with confirmation. BMI and age are calculated from the measurements and date of birth. Records are kept in localStorage so they survive a refresh.

All names, contact details and health notes are fictional.

## Running it

Open `index.html` in a browser. If you want the storage to behave like a real deployment, serve the folder insted:

```
python -m http.server 8080
```

Then go to `http://localhost:8080`.

## Features

- Patient register with search by name, ID, email or mobile
- Filters for sex and BMI category, plus age grouping from the statistics page
- Sort by name, age or BMI in either direction
- Add and edit forms with per-field errors, error summary and a live age/BMI preview
- Details dialog, edit and delete confirmation
- Summary metrics and BMI category distribution
- Responsive table that switches to cards on small screens
- Skip link, visible focus, labelled controls and live regions

## Testing

Logic tests: open `tests/tests.html`.

Markup checks: open `tests/markup.html`.

The tests expect a served copy, not file://, because the markup page loads index.html in an iframe.

`docs/test-log.md` has the test table, the bugs found and the retest results. `docs/manual-checklist.md` is the browser and device checklist used before submission.

## Author

Connor McLean, 2026.

## Notes

- Data is stored under the key `gp_patient_record_system_v1`.
- A save is refused if another tab has changed the stored records, so one tab cannot silently overwrite another.
- The register starts with six sample records only when nothing has been saved yet. An emptied register stays empty.
- BMI is rounded to two decimals and the label uses the unrounded value at category cutoffs (for example "Below 25.00" instead of "25.00" under Normal).
- Height is limited to 30-200 cm and weight to 1-200 kg.
- Tested in Chrome and Firefox. Not tested on Safari.

## Structure

```
index.html
css/styles.css
scripts/patients.js   data, calculations, validation, storage
scripts/app.js        views, rendering, events
tests/                logic and markup tests
docs/                 test log and checklist
```



# Test log

Browser: Chrome 131, Windows 11. Also checked in Firefox 133.
Storage cleared between storage tests with DevTools > Application > Local Storage.

Test table follows the Week 8 structure: initial state, action, expected result, actual result, diagnosis, correction and retest. A test only passes when every expected result is observed.

## T01 - aria-label on plain metric divs

- Initial state: register and stats markup in place.
- Action: run the HTML validator.
- Expected: no attribute errors.
- Actual: `aria-label` is not allowed on a generic `div` without a role, twice (register summary and statistic summaries).
- Diagnosis: the label was added for screen readers and the element was left generic.
- Correction: gave both metric containers `role="group"`, which makes the label valid.
- Retest: both errors gone, groups still announced. PASS.

## T01b - Empty heading elements

- Initial state: register and details markup in place.
- Action: run the HTML validator.
- Expected: no empty heading warnings.
- Actual: the empty-state heading, its paragraph and the detail heading were empty until JavaScript filled them.
- Diagnosis: placeholders left blank on purpose but the validator still flags them.
- Correction: added default text for the first paint; the script overwrites it.
- Retest: no warnings. PASS.

## T02 - Age is one year too high before the birthday

- Initial state: patient born 2000-12-17, today 2026-12-15.
- Action: open the record.
- Expected: age 25.
- Actual: age 26. The birthday had not happened yet.
- Diagnosis: age was year minus year with no birthday comparison. Breakpoint in `calculateAge` showed the comparison was missing.
- Correction: built this year's birthday date and subtracted one when today is before it.
- Retest: 25 on 16 Dec, 26 on 17 Dec. PASS.

## T03 - 31 February accepted

- Initial state: add form, empty.
- Action: enter 2023-02-31.
- Expected: date of birth error.
- Actual: accepted and saved as 3 March.
- Diagnosis: `new Date` rolls impossible days into the next month and the code never checked the parts came back the same.
- Correction: compare the year, month and day from the built date with the input before using it.
- Retest: 31 Feb, 29 Feb 2023 and month 13 all rejected. 29 Feb 2024 accepted. PASS.

## T04 - BMI display disagrees with its category

- Initial state: add form.
- Action: enter 160 cm and 47.35 kg (BMI 18.496).
- Expected: displayed BMI stays under the Underweight label.
- Actual: displayed 18.50 next to Underweight.
- Diagnosis: the category used the raw BMI and the display used `toFixed(2)`, so the two used different numbers.
- Correction: display used the same rounding and prefixed "Below" when rounding crossed a cutoff.
- Retest: 18.496 shows "Below 18.50", 24.996 shows "Below 25.00". PASS.

## T05 - Duplicate patient ID after delete

- Initial state: six sample records, P-1001 to P-1006.
- Action: delete P-1006, then add a patient.
- Expected: new patient gets P-1006 again or a higher number, with no duplicate.
- Actual: new id was P-1006 by length, but after deleting P-1001 the next add also reused P-1006 while it still existed.
- Diagnosis: new id used `patients.length + 1001` instead of the highest existing number.
- Correction: added `nextAvailableNumber` and stored a `nextNumber` counter with the records.
- Retest: delete P-1001, add two patients, ids are P-1007 and P-1008. PASS.

## T06 - Empty register reloads the samples

- Initial state: delete every patient.
- Action: refresh.
- Expected: empty register.
- Actual: six samples came back.
- Diagnosis: loading treated an empty array the same as no saved value.
- Correction: check for `null` from storage instead of the array length.
- Retest: empty register survives a refresh; clearing storage brings the samples back. PASS.

## T07 - Another tab can be overwritten

- Initial state: register open in tab A and tab B.
- Action: add a patient in tab B, then add one in tab A.
- Expected: tab A warns that the stored records changed.
- Actual: tab A saved over tab B's record.
- Diagnosis: saves were unconditional because the loaded value was never kept for comparison.
- Correction: keep the loaded string and compare against it before writing.
- Retest: tab A shows the stale-tab message and keeps the form values. Reload shows both records. PASS.

## T08 - Age sort is the wrong way round

- Initial state: three patients aged 30, 42 and 56.
- Action: choose "Age, youngest first".
- Expected: 30, 42, 56.
- Actual: 56, 42, 30.
- Diagnosis: the comparison returned the date string order directly and the descending case was applied to the wrong option.
- Correction: compare dates of birth with the correct sign for each option and use name as the tie-break.
- Retest: both age options and both BMI options return the expected order. PASS.

## T09 - Cancelling delete closes the details dialog

- Initial state: details open for P-1002.
- Action: press Delete patient, then Cancel.
- Expected: back on the details for P-1002.
- Actual: both dialogs closed and the register sat behind them.
- Diagnosis: the details dialog was closed before the confirmation and the cancel path never reopened it.
- Correction: track whether the delete finished; reopen details on close when it did not.
- Retest: Cancel returns to details, Delete removes the record and stays on the register. PASS.

## T10 - Editing adds a second record

- Initial state: details open for P-1003.
- Action: change the weight and save.
- Expected: one record, updated.
- Actual: a new record appended and the old one stayed.
- Diagnosis: the save branch only checked whether the id existed in the form, not whether the form was in edit mode.
- Correction: keep `editingId` and replace the matching record in place.
- Retest: record count stays at six and the weight updates. PASS.

## T11 - Result count ignores the filters

- Initial state: six patients, search "fraser".
- Action: type the search.
- Expected: "1 of 6 patients".
- Actual: "6 of 6 patients".
- Diagnosis: the count used the full array instead of the filtered rows.
- Correction: count the returned matches and keep the total separate.
- Retest: count matches the visible rows for every filter. PASS.

## T12 - Wrong empty message when a filter hides everything

- Initial state: six patients, search "zzz".
- Action: read the empty panel.
- Expected: "No matching patients" with a clear-filters action.
- Actual: "No patients yet" with an add-patient action.
- Diagnosis: the empty branch only looked at whether any rows were shown, not whether the register had records.
- Correction: split empty register and no matches into separate branches with their own action.
- Retest: both messages and actions are correct. PASS.

## T13 - Malformed stored JSON breaks the register

- Initial state: localStorage key set to `{oops`.
- Action: load the page.
- Expected: warning, empty register, add disabled.
- Actual: uncaught SyntaxError, page half rendered.
- Diagnosis: `JSON.parse` was outside a try/catch.
- Correction: wrap parsing and record checks, show the storage warning and keep the bad value in place.
- Retest: warning shown, no console error, add actions disabled. PASS.

## T14 - Long email overflows the details dialog

- Initial state: patient with a long email.
- Action: open details at 360 px wide.
- Expected: email wraps inside the dialog.
- Actual: dialog scrolled sideways and the actions moved off screen.
- Diagnosis: the first dialog styles were written before the long-email case was tried, so nothing wrapped the value.
- Correction: `overflow-wrap: anywhere` on detail values and a max dialog height.
- Retest: long email and long health note wrap, actions stay visible. PASS.

## T15 - Save is active when storage is blocked

- Initial state: storage blocked in browser settings.
- Action: load the page.
- Expected: warning, save disabled.
- Actual: warning showed but Save patient stayed enabled and failed on submit.
- Diagnosis: disabled state was only applied to the navigation buttons.
- Correction: disable the save button when the registry has a warning.
- Retest: save disabled, warning visible. PASS.

## T16 - Names with markup rendered as HTML

- Initial state: add form.
- Action: save a patient named `<b>Jo</b>`.
- Expected: the tags show as text.
- Actual: bold "Jo" with the tags gone.
- Diagnosis: rows and details were built with `innerHTML`.
- Correction: build elements with `textContent`.
- Retest: markup name displays literally in the row, card and details. PASS.

## T17 - Focus lost after save and delete

- Initial state: add form, valid values.
- Action: save.
- Expected: focus on the view heading, status announced.
- Actual: focus fell back to body.
- Diagnosis: focus was set before the scroll, so the browser moved the viewport after it and the heading ended up off screen.
- Correction: scroll first, then focus the heading with `preventScroll`.
- Retest: focus lands on "Patient register", status message announced. PASS.

## T18 - Metric cards under 44 px at 360 px

- Initial state: statistics view at 360 px, first mobile draft.
- Action: measure a metric card.
- Expected: at least a 44 px target.
- Actual: the small-screen padding draft left the cards around 40 px before the value was added.
- Diagnosis: the mobile block set padding but no minimum height.
- Correction: `min-height: 104px` on metrics at the small breakpoint.
- Retest: every metric target measures at least 44 px. PASS.

## T19 - No card layout below 800 px

- Initial state: register at 390 px, before the layout pass.
- Action: open the page.
- Expected: cards, not the table.
- Actual: the table squashed and scrolled sideways.
- Diagnosis: base styles were desktop-only and the media queries had not been written yet.
- Correction: added the tablet and phone block, hid the table when cards show and let cells wrap above that.
- Retest: table above 800 px, cards below, no overlap at either edge. PASS.

## T20 - Field errors stay after cancel

- Initial state: add form with an invalid height.
- Action: submit, then cancel and reopen the form.
- Expected: clean form with no error text.
- Actual: height error and `aria-invalid` stayed.
- Diagnosis: reset cleared values but not the error elements.
- Correction: clear every field error in `openForm`.
- Retest: reopened form is clean, invalid state gone. PASS.

## T21 - Delete button did nothing

- Initial state: details open for P-1004.
- Action: press Delete patient.
- Expected: a confirmation naming P-1004.
- Actual: no dialog, no change.
- Diagnosis: the button was in the footer but no click listener had been wired to it.
- Correction: added the listener, the confirmation message and the cancel path.
- Retest: confirmation names the record, cancel returns to details, delete removes it. PASS.

## Summary

21 tests. 21 pass after correction. The failures above are the ones fixed during the build; the logic test page keeps the regression checks for age, BMI cutoffs, validation, filters, sorting, the id counter and storage.

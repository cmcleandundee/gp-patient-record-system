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


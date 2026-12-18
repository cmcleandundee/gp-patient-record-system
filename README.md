# GP Patient Record System

Coursework for the web development module.

## Features

- Patient register with search by name, ID, email or mobile
- Filters for sex and BMI category, plus age grouping from the statistics page
- Sort by name, age or BMI in either direction
- Add and edit forms with per-field errors, error summary and a live age/BMI preview
- Details dialog, edit and delete confirmation
- Summary metrics and BMI category distribution
- Responsive table that switches to cards on small screens
- Skip link, visible focus, labelled controls and live regions

## Notes

- Data is stored under the key `gp_patient_record_system_v1`.
- A save is refused if another tab has changed the stored records, so one tab cannot silently overwrite another.
- The register starts with six sample records only when nothing has been saved yet. An emptied register stays empty.
- BMI is rounded to two decimals and the label uses the unrounded value at category cutoffs.
- Height is limited to 30-200 cm and weight to 1-200 kg.
- Tested in Chrome and Firefox. Not tested on Safari.

DEPOSIT ID

Files: index.html, app.js, style.css, sw.js, manifest.json, icons/, photos/, tests.js, REVIEW_CHECKLIST.md. Keep them together and serve over HTTPS (open once online first so it works offline).

What it is: a bench screening log based on a sequential solubility chart (hexane, xylene, fresh water, hydrochloric acid with fizz and H2S observations, converter soak). Mixed deposits are common: after a positive result you can choose Keep testing. Acid tests are for a lab or fume hood and require a PPE confirmation. Does not recommend products or doses. Confirm with a lab.

Status: emulator-tested only. Not yet tested on real phones and not reviewed by a chemist (see REVIEW_CHECKLIST.md).

Data: everything is stored in this browser only. Finished samples go to Saved samples automatically. Use Export all (CSV) to back them up and Import CSV to restore (photos are not in the CSV). Sample photos use the phone camera and stay on the device.

Soak timer: starts a saved 4 to 6 hour countdown. Browsers cannot reliably alert while the app is closed, so use Add to calendar for an alarm. The app also notifies when reopened or while open.

Reports: Report / PDF opens the print dialog (choose Save as PDF). Share sends the summary and up to 4 photos where the phone supports it.

Photos: put your own JPEGs in photos/ (see photos/README.txt).

Release: change the cache name in sw.js (deposit-id-v6) every time you change a file.

Tests: run  node tests.js
Keyboard: press 1, 2 or 3 to answer the current question.

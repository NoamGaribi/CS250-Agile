# Yuno Dela Pena

---

## 1. My Part
I built the audit review, where when a student uploads and audit, the upload form now connects to a review page at '/dashboard/review/[auditID]' which lists every course read from the audit and the requirements with its status. Confirm and reject buttons are backed by a server action calling Jania's 'confirmAudit' and 'rejectAudit'. If another student tries to open another person's audit they get sent to the dashboard. 

**Issue:** [#113](https://github.com/NoamGaribi/CS250-Agile/issues/113), [#114](https://github.com/NoamGaribi/CS250-Agile/issues/114), [#116](https://github.com/NoamGaribi/CS250-Agile/issues/116)

---

## 2. My Code
**PR #139**: Add audit review page with Confirm and Reject (https://github.com/NoamGaribi/CS250-Agile/pull/139) (closes #113, #114, #116)

---

## 3. My Tests

**Test File:** [`my-app/tests/review.test.ts`](https://github.com/NoamGaribi/CS250-Agile/blob/main/my-app/tests/review.test.ts) (5 tests, using a fake repository so they run without the database)

| Test | Acceptance criterion |
|---|---|
| Returns the courses and requirements for the student's own audit | AC1: Review after upload |
| Returns null for another student's audit | AC4: Only I can see my audit |
| Confirm calls `confirmAudit` and not `rejectAudit` | AC2: Confirm or reject |
| Reject calls `rejectAudit` and not `confirmAudit` | AC2: Confirm or reject |
| Returns false when the audit is not the student's | AC4: Only I can see my audit |

**Before:** ![Before](screenshots/yuno_delapena_test_before.png)

**After:** ![After](screenshots/yuno_delapena_test_after.png)

Manually checked app as well, when uploading an audit showed the "Review your audit" link, and Confirm set audit 71 to `confirmed` with a `confirmed_at` time, while Reject set audit 72 to `rejected`. After confirming, the dashboard's My Progress card showed 29 courses completed and 5 requirements remaining.

## 4. Full Suite
All 21 tests in 5 files pass on `main`. No test is failing.

![Full suite](screenshots/yuno_delapena_full_suite.png)

---

## 5. My Risks
**R-YD-01:** no automated tests plus a keyword-matching parser, so the review page could show wrong courses or statuses and students could confirm bad data.

**Did the trigger fire?** [No / Yes. The trigger was a test audit where the review page listed a course or status that did not match the original. Say what you saw when you compared the page to your real audit.]
**What I did:** I showed the parsed data exactly as read, so a mistake is visible before the student confirms. I kept the Reject button next to Confirm, so a student can discard a bad parse, and I relied on Jania's parser tests, which now run in the PR check. I tested the page with a real audit upload and checked its output.
**Final status:** [Watching / Closed] [Use Watching if you only tested one or two audits, since other audit formats have not been tried.]

## 6. AI disclosure
I used Claude to help me write this file, design the review logic, and fix lint and type errors. 
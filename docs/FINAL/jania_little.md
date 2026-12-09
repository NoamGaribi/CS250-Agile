# Jania Little, Team 09

## 1. My Part

I built the backend for the audit review step: I fixed the F-grade bug in the audit parser and wrote tests for it ([#110](https://github.com/NoamGaribi/CS250-Agile/issues/110)), added `getAuditForReview(auditId, userId)` so a student can load their own audit for review ([#111](https://github.com/NoamGaribi/CS250-Agile/issues/111)), and added `confirmAudit` and `rejectAudit` so a student can accept or reject an audit ([#112](https://github.com/NoamGaribi/CS250-Agile/issues/112)). I also added the tests to the PR check so they run on every pull request.

## 2. My Code

- [PR #131: Add automated parser tests and run them in the PR check](https://github.com/NoamGaribi/CS250-Agile/pull/131) (closes #110)
- [PR #135: Add getAuditForReview(auditId, userId) to AuditRepository](https://github.com/NoamGaribi/CS250-Agile/pull/135) (closes #111)
- [PR #136: Add confirmAudit and rejectAudit SQL to AuditRepository](https://github.com/NoamGaribi/CS250-Agile/pull/136) (closes #112)

## 3. My Tests

### Issue #110: parser tests

[`my-app/tests/DegreeAudit.test.ts`](https://github.com/NoamGaribi/CS250-Agile/blob/main/my-app/tests/DegreeAudit.test.ts) checks **AC3 (failed classes are not counted)** with five tests: an F, NC and NP, a normal passing grade, a retake (F then B), and CR.

Before (tests fail on the old parser):

![Issue 110 before](screenshots/jania_little_110_test_before.png)

After (tests pass):

![Issue 110 after](screenshots/jania_little_110_test_after.png)

### Issue #111: review data

[`my-app/tests/AuditRepository.review.test.ts`](https://github.com/NoamGaribi/CS250-Agile/blob/main/my-app/tests/AuditRepository.review.test.ts) checks:

- **AC1 (review after upload):** the audit comes back with every course (code, term, grade, status) and every requirement (name, status).
- **AC4 (only I can see my audit):** another student's audit returns null and nothing else is read, and the lookup is filtered by both the audit id and the user id.

Before:

![Issue 111 before](screenshots/jania_little_111_test_before.png)

After:

![Issue 111 after](screenshots/jania_little_111_test_after.png)

### Issue #112: confirm and reject

[`my-app/tests/AuditRepository.status.test.ts`](https://github.com/NoamGaribi/CS250-Agile/blob/main/my-app/tests/AuditRepository.status.test.ts) checks:

- **AC2 (confirm or reject):** `confirmAudit` sets the status to confirmed and records `confirmed_at`, and `rejectAudit` sets the status to rejected.
- **AC4 (only I can see my audit):** another student's audit is not changed and the call returns false, and only a pending audit can be confirmed or rejected.

Before:

![Issue 112 before](screenshots/jania_little_112_test_before.png)

After:

![Issue 112 after](screenshots/jania_little_112_test_after.png)

## 4. Full Suite

All 16 tests pass on main. No test is failing.

![Full suite](screenshots/jania_little_full_suite.png)

## 5. My Risk

### R-JL-02: Database connection

- **Trigger fired?** Partly. The confirm and reject SQL has not been run against a real MySQL database, so the "SQL is still untested" part of the trigger is still true.
- **What I did:** I wrote the tests with a fake database connection, so I could build and test `confirmAudit` and `rejectAudit` without the shared database.
- **Final status:** Watching. I will close it once the SQL has run on a real MySQL database.

### R-JL-01: Parser fix breaks other classes

- **Trigger fired?** No. No old parser test failed after the fix.
- **What I did:** I wrote five parser tests (F, NC and NP, a retake, a normal grade, and CR) before changing the parser, and they now run on every pull request.
- **Final status:** Watching. The review page is not on main yet, so I have not checked a full real audit end to end. I will close it once I have.
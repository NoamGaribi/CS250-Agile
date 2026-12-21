# Sunny Suarez – Team [09]

## 1. My Part

I built the "My Progress" card on the student dashboard. It shows how many courses a student has completed and which degree requirements are still remaining, using only the student's most recent **confirmed** audit. While building it I also fixed `getDegreeProgress` in `DegreeProgressRepository.ts`: it used to read completed courses from every uploaded audit, so pending or rejected audits could show up as completed. Issue:(https://github.com/NoamGaribi/CS250-Agile/issues/117)

## 2. My Code

- Merged PR: https://github.com/NoamGaribi/CS250-Agile/pull/133

Files changed:
- `my-app/app/dashboard/page.tsx` (loads the signed-in student's progress and renders the card)
- `my-app/app/dashboard/MyProgressCard.tsx` (new card component with a "no confirmed audit yet" state)
- `my-app/app/lib/progressSummary.ts` (new, turns a `DegreeProgress` into the numbers the card shows)
- `my-app/app/lib/repos/DegreeProgressRepository.ts` (completed courses now come only from the latest confirmed audit; added `hasConfirmedAudit`)

## 3. My Tests

Tests are in `my-app/tests/myProgress.test.ts`.

| Test | PR5 acceptance criterion |
|---|---|
| Completed courses come only from the confirmed audit | **AC2**: confirmed audits are used on the dashboard, rejected audits never are |
| A student with no confirmed audit gets the empty state | **AC2** |
| The card summary shows completed courses and remaining requirements | **AC2**: dashboard shows completed courses and remaining requirements |
| Both progress queries are scoped to the logged-in student's id | **AC4**: only the student can see their own data |

AC1 (review page) and AC3 (failed classes) belong to my teammates' parts. AC3 is covered by `tests/DegreeAudit.test.ts`.

**Before** my code (tests fail on main's version of the repository file):

![Tests before](screenshots/sunny_suarez_test_before.png)

**After** my code (tests pass):

![Tests after](screenshots/sunny_suarez_test_after.png)

## 4. Full Suite

Full test suite run on `main` after my PR merged:

![Full suite](screenshots/sunny_suarez_full_suite.png)

All tests pass.

## 5. My Risk

**R-SS-01:** My Progress card should only show confirmed audits, and the status change comes from `confirmAudit` and `rejectAudit`, which Jania was still writing. The trigger was that I could not test the card against real confirmed data before Dec 10.

**Did the trigger fire?** Yes

**What I did:** I wrote the tests with a mocked database, so they did not depend on `confirmAudit` / `rejectAudit` or the MySQL connection. I also loaded the dashboard locally and confirmed the card shows the "No confirmed audit yet" state when there is no confirmed audit. I did not get to test a real confirmed audit end to end before the deadline.

**Final status:** Watching

## 6. AI Disclosure

I used Claude to help me plan this sprint and to help draft the My Progress card. I ran and wrote most of the code and tests myself and reviewed and edited everything before committing.
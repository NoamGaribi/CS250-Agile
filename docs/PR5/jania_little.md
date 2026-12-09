# Risks: Jania Little

**Area:** Audit parsing and data

**Scoring:** P = probability (0 to 1). Impact = 1 (low) to 5 (high). Cost = days of work lost if it happens. **Exposure = P × Cost (days).** Sorted by exposure, highest first.

| ID | Risk (CTC) | Category | P | Impact | Cost (days) | Exposure | Response | Trigger | Owner | Status |
|---|---|---|---|---|---|---|---|---|---|---|
| R-JL-02 | Given that our team has had repeated trouble connecting to the shared MySQL database, then there is concern that I won't be able to run or debug the `confirmAudit` / `rejectAudit` SQL until late in the sprint. | Technical | 0.4 | 4 | 4 | **1.6** | Mitigate: set up a local MySQL copy from `database/degree_planner.sql` so I can test without the shared database. | The app shows `ECONNREFUSED` or a login error for more than 1 day, or the SQL is still untested by Dec 6. | Jania | Watching |
| R-JL-01 | Given that the inherited audit parser in `DegreeAudit.ts` was never tested on a full my.sdsu audit, then there is concern that fixing the F-grade bug will cause other classes (retakes, CR/NC, transfer) to be read wrong and the review page will show incorrect progress. | Technical | 0.3 | 5 | 5 | **1.5** | Mitigate: write automated tests for F, NC, retakes and passing grades before changing the parser, and run them on every PR. | Any old parser test (JL-02, the passing-grade test) fails after the fix, or the review page shows a class with the wrong status. | Jania | Watching |
| **— CUTOFF —** | **Both risks above are actively managed this sprint.** | | | | | | | | | |

## RMMM

### R-JL-02: Database connection

- **Mitigation:** Set up a local MySQL database from `database/degree_planner.sql` and a working `.env` on day 1, so I can test without the shared database.
- **Monitoring:** Check every day that the app connects and that I can run the confirm/reject SQL. Watch for `ECONNREFUSED` or login errors.
- **Management:** If I still can't connect by Dec 6, I'll ask Sunny or Yuno to run my SQL on their working setup and send me the results, and test the SQL directly in MySQL instead of through the app.

### R-JL-01: Parser fix breaks other classes

- **Mitigation:** Before changing the parser, write tests for F, NC, NP, a retake (F then B), and normal passing grades, and add them to the PR check.
- **Monitoring:** Run all parser tests on every pull request, and upload a full sample audit to check the review page after the fix.
- **Management:** If the fix breaks other classes, revert to the old parser, show a warning on the review page that grades need checking, and fix the failing cases one by one.

## Close-out (Dec 9)

### R-JL-02: Database connection — Watching

The `confirmAudit` and `rejectAudit` SQL is merged (PR #136) and covered by tests that use a fake database connection, so I could build and test it without the shared database. It has not yet been run against a real MySQL database, so I am leaving it as Watching until it has.

### R-JL-01: Parser fix breaks other classes — Watching

The five parser tests (F, NC and NP, a retake, a normal grade, and CR) pass and now run on every pull request (PR #131), so no old test broke after the fix. The review page is not on main yet, so I have not checked a full real audit end to end. I am leaving this as Watching until I have.
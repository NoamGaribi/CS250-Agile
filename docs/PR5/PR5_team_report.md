# PR5 Team Report

**Team:** Group 09

**Members:** Sunny Suarez, Jania Little, Yuno Dela Pena

---

## 1. Feature Scope

**Feature:** Students review what the app read from their uploaded degree audit and confirm or reject it before it is used on their dashboard.

**PR4 feature Issue:** https://github.com/NoamGaribi/CS250-Agile/issues/125#issue-6756073374

**User story:** As an SDSU student, I want to review what the app read from my uploaded degree audit and confirm it, so that I can trust my progress and see which courses and requirements I still need.

### Acceptance Criteria

1. **Review after upload.** Given I am logged in and upload a valid degree audit, when the upload finishes, then I am taken to a review page that lists every course read from the audit with its course code, term, grade and status (completed or in progress), plus each requirement and its status.
2. **Confirm or reject.** Given I am on the review page for my uploaded audit, when I click **Confirm**, then the audit's status changes to confirmed and my dashboard shows my completed courses and remaining requirements. When I click **Reject** instead, the status changes to rejected and that audit is never used on my dashboard.
3. **Failed classes are not counted.** Given my audit includes a class with a failing grade (F, NC or NP), when I review it, then that class is not listed as completed and does not appear in my completed courses on the dashboard.
4. **Only I can see my audit.** Given I am logged in, when I try to open the review page for another student's audit, then I am blocked from seeing it and sent back to my dashboard.

### In Scope

1. `/dashboard/review/[auditId]`: tables of parsed courses (code, term, grade, status) and requirement results, for the logged-in user's own audit only.
2. **Confirm** and **Reject** buttons. A server action updates `audit_imports.status` and `confirmed_at`.
3. After upload, the form links to the review page instead of only showing "audit #N".
4. A "My Progress" card on the dashboard. It calls `getDegreeProgress()` and shows completed courses and remaining requirements, plus an "upload an audit" message if nothing has been confirmed yet.
5. The F-grade bug fix (JL-01), since the review page would otherwise show failed classes as completed.

### Out of Scope

- Editing a course before confirming (the "Manually Enter Completed Classes" use case)
- Wiring the recommender and roadmap

Anything not listed in scope is a change request (see Change Control).

---

## 2. Top Risks

| Rank | Risk (short) | Exposure | Owner | Why it ranks here |
|------|--------------|----------|-------|-------------------|
| 1 | Given that we've had repeated trouble connecting to the shared MySQL database, then there is concern that I can't debug the confirm/reject SQL until late. | 1.6 | Jania| It has already happened several times, so it's the most likely risk. It also blocks the whole feature: if I can't test confirm/reject, Yuno's buttons and Sunny's progress card can't be tested either. |
| 2 | Given that there are no automated tests and the parser uses keyword matching, then there is concern that the review page shows wrong courses in untested audit formats.| 1.5 | Yuno | The probability of this happening is relatively high, if an audit is misread then the audit review page is will show wrong information to the student, everything is dependent on the result of what the parser outputs. In the original team's handoff they listed missing test framework, meaning we don't know if even small changes can destroy the functionality. |
| 3 | Given that the parser was never tested on a full audit, then there is concern that the F-grade fix misreads other classes and the review page shows wrong progress.| 1.5 | Jania | Wrong progress is the worst outcome for students, so the impact is high. It's less likely than #1 because the JL-01 and JL-02 tests will catch some mistakes when I make the fix, so it ranks just below. |
| 4 | Given that my "My Progress" card depends on Jania's unfinished confirm/reject functions, then there is concern that I can't test the card before Dec 10.\* | 0.8 | Sunny | |

---mv ~/Desktop/Screen

## 3. Change Control

When someone wants something that is not in scope, they write it down as a GitHub Issue labeled "change request" that says what is being asked and why. The team then prices it in days of work and checks what it would push out before Dec 10. The team decides together whether to accept it, defer it, or decline it, and we record the decision on the Issue. If we accept it, we update the scope lists and `risk_register.md` the same day so the documents always match what we are building.

---

## 4. Board Snapshot

![Project board](screenshots/board.png)

---

## 5. Build Plan

| Person (current area) | Work |
|-----------------------|------|
| Jania (parsing + data) | Fix the F bug. Add automated parser tests to the PR check. In `AuditRepository.ts`, add `getAuditForReview(auditId, userId)` plus the SQL for `confirmAudit` and `rejectAudit`. |
| Yuno (upload + review page) | Build the review page UI and the link from the upload form. Add the Confirm/Reject buttons and the server action that calls Jania's confirm/reject functions. |
| Sunny (accounts + dashboard) | Build the dashboard "My Progress" card. Add the login and ownership checks so students only see and confirm their own audits. Write the user story and docs. |
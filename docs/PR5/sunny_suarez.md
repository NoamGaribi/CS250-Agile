# Sunny Suarez

## Risk 1: Ownership check on new review and confirm/reject code
**Given that** the review page, `getAuditForReview`, and the confirm/reject actions are new code and the inherited repository has no function that fetches an audit by id with an owner check, **then there is concern that** one missing user check lets a logged-in student view or confirm another student's audit, failing acceptance criterion #4.

- Category: Technical
- Probability: 0.25
- Impact: 2 (Critical)
- Cost: 2 days
- Exposure: 0.25 × 2 = 0.5

## Risk 2: Dashboard card depends on unfinished confirm/reject work
**Given that** my "My Progress" card should only show confirmed audits, and the status change comes from `confirmAudit` and `rejectAudit`, which Jania is still writing, **then there is concern that** I cannot test the card against real confirmed data before Dec 10.

- Category: Project
- Probability: 0.4
- Impact: 3 (Marginal)
- Cost: 2 days
- Exposure: 0.4 × 2 = 0.8
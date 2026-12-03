# Yuno Dela Pena

---

## Risks

| ID | Risk (CTC) | Tag | P | Impact | Cost (days) | Exposure |
|---|---|---|---|---|---|---|
| R-YD-01 | Given that the project has no automated tests and utilizes a parser that works by keyword matching, then there is concern that the audit review page shows wrong courses or statuses in the audit formats nobody tested. | Technical | 0.5 | 2 Critical | 3 | 1.5 |
| R-YD-02 | Given that the review page URL contains an audit ID, then there is concern that a student can open another student's audit if the ownership check is missing or wrong. | Technical | 0.3 | 1 Catastrophic | 2 | 0.6 |

---

## RMMM

**R-YD-01** 
- **Response:** Mitigate
- **Mitigation:** Test the audit review page with at least 5 real audits.
- **Monitoring:** Trigger: any test audit where the audit review page lists a course or status that doesn't match the original audit.
- **Management:** Log it as a parser bug with Jania and keep Reject prominent.
- **Status:** Open

---

## AI disclosure

I used Claude to help word the risks and the format. I chose the risks, probabilities, and costs.

---
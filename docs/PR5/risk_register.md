# Risk Register

**Scoring:** Probability (P) and Impact (I) are each rated 1 (low) to 5 (high). **Exposure = P × I** (max 25).
Rows are sorted by Exposure, highest first. Risks **above the cutoff** get a response plan this sprint. Risks below it are on the watch list.

| Rank | ID | Risk (CTC) | Tag | Owner | P | I | Exposure |
|---|---|---|---|---|---|---|---|
| 1 | R-JL-02 | Given that our team has had repeated trouble connecting to the shared MySQL database, then there is concern that I won't be able to run or debug the `confirmAudit` / `rejectAudit` SQL until late in the sprint. | Technical | Jania | 4 | 4 | **16** |
| 2 | R-JL-01 | Given that the inherited audit parser in `DegreeAudit.ts` was never tested on a full my.sdsu audit, then there is concern that fixing the F-grade bug will cause other classes (retakes, CR/NC, transfer) to be read wrong and the review page will show incorrect progress. | Technical | Jania | 3 | 5 | **15** |
| 3 | R-SS-__ | *(Sunny's risk)* | | Sunny | | | |
| 4 | R-YD-__ | *(Yuno's risk)* | | Yuno | | | |
| **— CUTOFF —** | | **Everything above this line is actively managed this sprint.** | | | | | |
| 5 | R-SS-__ | *(Sunny's risk)* | | Sunny | | | |
| 6 | R-YD-__ | *(Yuno's risk)* | | Yuno | | | |
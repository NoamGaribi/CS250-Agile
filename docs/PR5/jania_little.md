cat > docs/PR5/jania_little.md <<'EOF'
# Risks: Jania Little

**Area:** Audit parsing and data

| # | Risk (CTC) | Tag |
|---|---|---|
| 1 | Given that the inherited audit parser in `DegreeAudit.ts` was never tested on a full my.sdsu audit, then there is concern that fixing the F-grade bug will cause other classes (retakes, CR/NC, transfer) to be read wrong and the review page will show incorrect progress. | Technical |
| 2 | Given that our team has had repeated trouble connecting to the shared MySQL database, then there is concern that I won't be able to run or debug the `confirmAudit` / `rejectAudit` SQL until late in the sprint. | Technical |

|  Response word | Mitigation | Monitoring | Management | Status |
|---|---|---|---|---|

---
name: verify-real-success
description: "Done" means checked against the real result, never a status flag, a receipt, or "it ran"
metadata:
  type: feedback
---
Never report success from a signal that only means "something happened". Check the actual outcome.
- A transaction receipt existing is not success: read its status.
- A process manager saying "online" is not success: check the log tail and that the service answers.
- A script exiting 0 is not success: check its output (row counts, file sizes, a frame or a screenshot).
- A wrapper that auto-restarts and swallows crashes hides failures. One kept a bot dead for 2 months while it showed "online".

**Why:** each of these once caused a fake "done" that cost real money or weeks of downtime.
**How to apply:** before saying done, name what you checked. If you couldn't check, say so (rule 12).

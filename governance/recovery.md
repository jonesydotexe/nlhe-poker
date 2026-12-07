# recovery inspection

v0.53 classifies verified journal intents as committed, uncertain or interrupted. Committed audits must reconcile integer chip totals. A nonempty journal still blocks fresh manager startup, including when all recorded operations committed: totals alone cannot reconstruct cards, seats, reservations or sessions. No automatic replay, settlement or refund is performed. Use only a single writer and verified journal reader. A separate durable state snapshot and atomic commit protocol are required before live recovery.

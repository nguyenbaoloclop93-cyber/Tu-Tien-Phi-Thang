# R5 to R4 cross-reader evidence

168 checks passed on9 synthetic saves; no persistent storage access or production rollback. The original probe is retained unchanged, including its historical workspace paths. For a new reproduction, create separate checkouts at the recorded R4/R5 sources and adapt a copy of the workspace path; do not run it against unrelated active checkouts. The final raw/envelope artifacts and exact file hash index are included. The original pretty-file hashes differ from compact JSON serialization hashes in the report by design.

This supports a compatible R4 fallback for the tested R5 states. It does not certify the old production89f45 reader or every possible player save, and does not exercise service-worker rollback.

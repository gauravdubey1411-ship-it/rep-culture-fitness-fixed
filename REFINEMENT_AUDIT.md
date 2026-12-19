# Refinement pass 1

- Active workout snapshot stored with regular state, recovered on relaunch. Rest deadline uses wall clock; native background alarm not implemented. Storage write errors visible.
- Explicit set validation; no arbitrary first-session loads. Completed sets protected from edits, swaps and removal. Active plan/unit/reset changes guarded.
- Date-based streak; measured duration; backup validation.
- Automated reliability tests added to CI. Physical Android acceptance still required.

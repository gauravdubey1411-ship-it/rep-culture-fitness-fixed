# Refinement pass 1

- Active workout snapshot stored with regular state, recovered on relaunch. Rest deadline uses wall clock; native background alarm not implemented. Storage write errors visible.
- Explicit set validation; no arbitrary first-session loads. Completed sets protected from edits, swaps and removal. Active plan/unit/reset changes guarded.
- Date-based streak; measured duration; backup validation.
- Automated reliability tests added to CI. Physical Android acceptance still required.

# Refinement pass 2

- Equipment availability now includes bench, pull-up bar, dip bars and resistance bands. Expanded floor/dumbbell/bodyweight options, explicit omitted-exercise messages, strict swap and search filtering, reversible plan adaptation. Missing muscle coverage is not fabricated.
- Fixed local coach streak scope and capped recommended sessions to available days; beginner volume reduced. Tests evaluate actual app planning code against 10,230 equipment/template combinations, plus reversibility, swaps and recommended days. CI result pending.

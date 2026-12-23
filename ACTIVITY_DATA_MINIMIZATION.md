# Activity Data Minimization

Lintasku should collect only the information needed to provide activity recording, history, statistics, and the sharing controls selected by the user.

## Data categories

| Category | Product purpose | Design requirement |
| --- | --- | --- |
| Activity metadata | Activity type, start time, duration, and user-entered title. | Validate inputs and avoid collecting unrelated profile details. |
| Location samples | Build the route and calculate supported metrics. | Request location only for an active recording or a clearly explained feature. |
| Derived statistics | Distance, pace, speed, and elevation where reliable. | Preserve the distinction between measured and estimated values. |
| Sharing preferences | Control visibility of activities and route details. | Apply server-side access rules, not UI-only hiding. |
| Diagnostic events | Understand crashes and recording failures. | Exclude precise route coordinates and secrets unless strictly necessary and explicitly justified. |

## Retention principles

- Keep saved activity data while the account and product purpose remain active, subject to the published retention policy.
- Treat discarded drafts and temporary location buffers separately from saved activities.
- Define deletion behavior for account closure, activity deletion, backups, and derived data before launch.
- Do not retain precise location history indefinitely by default without a clear product need.
- Explain any legal or operational retention exception in the privacy notice.

## Access and sharing

- Private should be the safe default for new activity records.
- Enforce ownership and visibility with database policies such as Supabase Row Level Security.
- Public route previews must not expose a home address or other sensitive starting/ending point.
- Never place service-role credentials in a mobile or web client.

This document is a set of implementation requirements. Product behavior must be verified against the deployed application and its database policies.

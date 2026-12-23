# Location privacy requirements

Location history can reveal home, work, routines, and visits. Lintasku must treat precise GPS data as sensitive product data.

## Collection

- Request foreground or background location permission only when the user starts a feature that needs it.
- Explain why background access is needed before showing the operating-system permission prompt.
- Do not collect location continuously when no recording is active.
- Handle denied, revoked, and approximate-location permissions without blocking unrelated app features.

## Storage and access

- Keep raw route points private by default.
- Enforce ownership in backend authorization and database Row Level Security; client-side filtering is not an access-control boundary.
- Never expose service-role credentials in the mobile client.
- Limit access to route data to the activity owner and explicitly authorized viewers.
- Avoid writing precise coordinates into analytics, crash logs, or ordinary application logs.

## Sharing

- Sharing must be an explicit user action with a clear audience.
- Provide a way to hide or trim sensitive route segments near home or work before publishing.
- Make private, followers-only, and public visibility states understandable.
- Revoking visibility should prevent future reads through the application API; explain any copies already exported by other people.

## Retention and deletion

- Define retention for raw GPS points separately from summary statistics.
- Provide account-level deletion and explain backup-retention windows.
- Ensure exports and shared recap images do not silently reveal hidden route points.

## Acceptance checks

- A user without permission cannot read another user's route.
- A private activity is not discoverable through public profile or route queries.
- Revoked location permission stops new collection.
- An activity can be recorded without granting unrelated permissions.
- Logs and crash reports contain no precise route coordinates.
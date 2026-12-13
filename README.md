# Lintasku

**Move your way. Track every journey.**

Lintasku is a free sports activity platform for runners, cyclists, trail runners, and swimmers. It helps people record activities, understand their progress, discover routes, take on challenges, and share meaningful moments with a community.

## Product principles

- **Free core experience:** essential activity tracking and personal statistics stay free.
- **Reliable tracking:** activity recording must handle interruptions, permissions, and poor GPS conditions gracefully.
- **Privacy by design:** users control what activity and location information they share.
- **Accessible UX:** clear, focused flows for starting, recording, finishing, and reviewing an activity.
- **Distinct identity:** a clean white interface with lime accents, an Oreo Black dark theme, and cinematic activity recaps.

## Supported activities

- Running
- Cycling
- Trail running
- Swimming

## Planned capabilities

- GPS activity recording and activity history
- Distance, duration, pace/speed, elevation, and progress statistics where applicable
- Personal records and goals
- Community profiles and activity interactions
- Challenges and leaderboards
- Route discovery
- Shareable cinematic activity recaps

## Technology direction

| Area | Planned technology |
|---|---|
| Mobile application | React Native + Expo |
| Language | TypeScript |
| Navigation | Expo Router |
| Backend and authentication | Supabase |
| Database and geospatial queries | PostgreSQL + PostGIS |
| Maps | MapLibre |
| Location and background tasks | Expo Location + Expo TaskManager |
| Activity recap rendering | React Native Skia |

Technology choices will be validated against platform support and real-device testing before core implementation.

## Project status

**Early planning / foundation.** Product scope, architecture, privacy, and tracking behavior are being defined before feature implementation.

See [the product and technical blueprint](docs/BLUEPRINT.md) for the initial plan.

## Development principles

- Build in small, reviewable increments.
- Test tracking on physical devices; simulator results are not enough.
- Never expose Supabase service-role credentials in the client.
- Enforce access control in the database with Row Level Security (RLS).
- Do not publish or deploy changes without explicit approval.

## License

MIT. See [LICENSE](LICENSE) once the license file is added.

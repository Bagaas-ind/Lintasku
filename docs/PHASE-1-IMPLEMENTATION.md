# Lintasku — Phase 1

Status: Foundation scaffold in progress. Not field-tested.

## Scope
- Expo + React Native + TypeScript application shell.
- Supabase email authentication and basic profile.
- A focused home screen and simple activity navigation.
- Sport selection for running, cycling, trail running, and swimming.
- Foreground GPS recording for outdoor sports.
- Private-first database schema with Row Level Security.

## Not in this phase
- Social feed, follows, likes, comments, challenges, and leaderboards.
- Route discovery and cinematic recap.
- Background GPS recording until device testing confirms platform behavior.
- Underwater phone GPS. Swimming will need a manual-entry flow.
- Public activity sharing.

## Local setup
1. Install Node.js LTS.
2. Run npm install.
3. Copy .env.example to .env and add Supabase project URL plus publishable/anon key.
4. Apply the SQL migration in Supabase SQL Editor.
5. Run npx expo install --check, then npm run typecheck.
6. Run npx expo start and open the project on a physical Android phone.

## Security
- Never place a service_role key in the mobile app.
- RLS must protect every user-owned table.
- New activities default to private.
- Location is requested only when the user starts a GPS-based activity.

## Acceptance gates
- [ ] Dependencies install without conflicts.
- [ ] TypeScript check passes.
- [ ] App launches on physical Android device.
- [ ] Sign-up, sign-in, email confirmation, and sign-out work.
- [ ] Profile is created for each new account.
- [ ] GPS permission and disabled-location states are handled.
- [ ] Pause/resume does not count paused distance or time.
- [ ] Route and distance are compared with a trusted device/app.
- [ ] A second user cannot read another user's activity or GPS points.
- [ ] Background recording is not advertised until implemented and tested.

This scaffold is not production-ready GPS tracking. It is the starting point for a controlled field-test cycle.
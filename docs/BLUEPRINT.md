# Lintasku — Product & Technical Blueprint

Status: Initial proposal  
Last updated: 13 December 2026

This is the working baseline for product scope and technical decisions. It does not describe implemented features. Validate decisions that affect privacy, tracking accuracy, and user experience before implementation.

## 1. Product vision

Lintasku is a free sports platform for running, cycling, trail running, and swimming. It helps people record activities, understand progress, discover routes, join challenges, and share experiences.

Product principles:
- Essential activity recording and personal history remain free.
- Tracking reliability is more important than decorative features.
- Users control what activity and location information they share.
- The interface remains clear and usable during exercise.
- Show statistics only when the sport and available data support them.
- Phone GPS must not be presented as reliable underwater swim tracking.

## 2. Initial scope

### MVP
- Registration, login, logout, and basic profile.
- Sport selection: running, cycling, trail running, swimming.
- Start, pause, resume, finish, and discard flows.
- GPS recording for outdoor running, cycling, and trail running.
- Activity summary and saved history.
- Basic personal statistics.
- Activity visibility controls.
- Light and dark themes.
- Permission, GPS unavailable, interruption, and error states.

### Later phases
- Community feed, following, likes, comments, and sharing.
- Goals, challenges, and leaderboards.
- Route discovery and saved routes.
- Cinematic shareable activity recap.
- Deeper progress insights and personal records.

### Swimming
Swimming needs a separate tracking design. Phone GPS is generally unreliable when submerged or carried in a waterproof pouch. The first version should support manually entered sessions (such as duration and pool distance). Compatible device imports can be evaluated later. Do not represent a phone GPS trace as accurate swim tracking.

## 3. Main user journeys

### First-time user
1. Open the app and see the Lintasku identity.
2. View short onboarding about tracking and privacy.
3. Register or sign in.
4. Set a display name and optional profile details.
5. Arrive at Home with a clear action to record an activity.
6. Request location permission in context, when starting a GPS-based activity.

### Outdoor activity recording
1. Tap Record and choose Running, Cycling, or Trail Running.
2. Check location permission and GPS readiness.
3. Start only after an explicit user action.
4. Show elapsed time, distance, and relevant live metrics.
5. Allow pause and resume; preserve recoverable session state.
6. Finish and review the activity.
7. Save the activity and show its summary.
8. Apply the user's visibility choice before publishing anything.

### Review and share
1. Open an activity from History or Profile.
2. Review route and available metrics.
3. Edit title and visibility.
4. Preview a recap.
5. Share only after confirmation.

## 4. Information architecture

Proposed primary navigation:
- Home — recent activity, progress snapshot, and record action.
- Explore — routes and community discovery (later phase).
- Record — prominent action to choose and record a sport.
- Community — activity feed and social interactions (later phase).
- Profile — history, statistics, achievements, and settings.

Validate navigation with clickable prototypes before treating it as final.

## 5. Visual design direction

### Light mode
- Clean white main surfaces with restrained soft-neutral layers.
- Near-black primary text and muted gray secondary text.
- Lime green for primary actions, active states, progress, and highlights.
- Avoid harsh glare and excessive decoration.

### Dark mode
- Oreo Black direction: near-black foundations and clearly separated dark surfaces.
- Avoid navy as the dominant background.
- Maintain accessible contrast and the lime accent.

### Shared UI principles
- Strong typography hierarchy and readable numeric statistics.
- Consistent spacing, radii, icon style, and button behavior.
- Clear loading, empty, offline, permission-denied, and error states.
- Large, reachable controls during activity recording.
- No gradients or decorative effects as a substitute for hierarchy.

### Cinematic Activity Recap
The recap should feel cinematic and shareable, not like a raw analytics screenshot. The route/map is a visual anchor. Distance, duration, pace or speed, and elevation appear only when valid for that activity. Provide a privacy-safe option that hides sensitive route details.

## 6. Proposed technical architecture

### Mobile
- React Native + Expo
- TypeScript
- Expo Router
- Expo Location + Expo TaskManager for location/background integration, subject to platform limitations
- MapLibre for maps
- React Native Skia for custom recap visuals

### Backend
- Supabase Auth for identity and sessions
- PostgreSQL for application data
- PostGIS for geospatial storage and route queries
- Supabase Storage for user media and recap assets where appropriate
- Row Level Security (RLS) for user-owned data and explicit sharing rules
- Server-side functions for privileged operations

High-level flow: mobile app → authenticated Supabase client → RLS-protected database and storage.

Collect location samples on-device only during an explicitly started session. Persist recoverable recording state locally, then sync safely. Never include a Supabase service-role key in the mobile application.

## 7. Initial conceptual data model

### profiles
- id — UUID linked to the authenticated user
- username — unique public handle
- display_name
- avatar_path — optional
- bio — optional
- created_at, updated_at

### activities
- id — UUID
- user_id — owner
- sport_type — running, cycling, trail_running, swimming
- title — optional
- started_at, finished_at
- duration_seconds
- distance_meters — optional when unknown
- elevation_gain_meters — optional
- average_pace_seconds_per_km — optional, sport-dependent
- average_speed_mps — optional
- visibility — private, followers, public
- recording_source — phone_gps, manual, imported
- created_at, updated_at

### activity_points
- id
- activity_id
- recorded_at
- location — PostGIS geography point, nullable
- altitude_meters — optional
- accuracy_meters — optional
- speed_mps — optional

### Social tables (later phase)
- follows: follower_id, followed_id, created_at
- activity_reactions: id, activity_id, user_id, reaction_type, created_at
- comments: id, activity_id, user_id, body, created_at, updated_at
- challenges and challenge_participants after challenge rules are defined

The schema is conceptual. Refine it through migrations and security review before production use.

## 8. Privacy and security baseline

- Enable RLS on every user-facing table.
- Enforce private/follower/public visibility in database policies, not only in UI.
- Users may write activity points only to activities they own.
- Validate ownership and authorization on every server-side operation.
- Keep secrets and service-role credentials out of the app bundle and Git history.
- Ask for location permission in context and explain why it is needed.
- Default new activities to private until the user chooses otherwise.
- Plan privacy zones and route trimming before public route sharing.
- Define account export, deletion, and location-data retention before public launch.
- Store only the location precision needed by the product.

## 9. GPS reliability requirements

GPS recording is a critical subsystem, not just a screen.
- Require explicit user action to start recording.
- Track permission state, GPS availability, and location accuracy.
- Handle revoked permissions, disabled location services, backgrounding, and interruptions within platform capabilities.
- Use timestamps and accuracy metadata; detect implausible jumps.
- Avoid duplicate points after pause/resume or sync retries.
- Persist in-progress sessions locally and make sync idempotent.
- Communicate degraded or interrupted tracking clearly.
- Test on physical Android and iOS devices, including battery-saving and background conditions.
- Do not promise uninterrupted background tracking until verified on supported devices and OS versions.

## 10. Suggested repository structure

    Lintasku/
    ├── app/                  # Expo Router routes
    │   ├── (auth)/
    │   ├── (tabs)/
    │   ├── activity/
    │   └── _layout.tsx
    ├── src/
    │   ├── components/
    │   ├── features/
    │   │   ├── auth/
    │   │   ├── tracking/
    │   │   ├── activities/
    │   │   ├── profile/
    │   │   ├── community/
    │   │   └── recap/
    │   ├── lib/
    │   ├── hooks/
    │   ├── theme/
    │   ├── types/
    │   └── utils/
    ├── assets/
    ├── supabase/
    │   ├── migrations/
    │   └── tests/
    ├── docs/
    ├── tests/
    ├── app.config.ts
    ├── package.json
    └── tsconfig.json

Create folders as features are implemented; do not add empty scaffolding without a purpose.

## 11. Roadmap and acceptance gates

### Phase 0 — foundation
Confirm MVP scope, validate Expo SDK/native module compatibility, define design tokens, navigation, linting, formatting, type-checking, and test commands.
Gate: app launches on a physical Android device and an iOS build path is understood.

### Phase 1 — account and app shell
Build authentication, profile, navigation, themes, and loading/offline/error states.
Gate: session flows work and database access is protected by RLS.

### Phase 2 — GPS tracking
Build permissions, GPS readiness, start/pause/resume/finish, local recovery, safe sync, summary, and history.
Gate: real-device field tests confirm acceptable recording behavior and document limitations.

### Phase 3 — statistics and privacy
Build personal progress, records, visibility controls, route redaction, and privacy review.
Gate: unauthorized accounts cannot access private activity or route data.

### Phase 4 — community and discovery
Build feed, follows, reactions, comments, challenges, and routes.
Gate: visibility and abuse controls are tested before public rollout.

### Phase 5 — cinematic recap and polish
Build recap templates, map rendering, sharing/export, accessibility, and performance.
Gate: recap output is accurate, readable, and does not reveal private location data.

## 12. Immediate next steps

1. Confirm MVP scope and user journeys.
2. Create the Expo + TypeScript application shell.
3. Add design tokens for Light and Oreo Black themes.
4. Build initial screens for Home, sport selection, GPS readiness, recording, and activity summary.
5. Validate the flows on a physical phone before integrating the full backend.

## Open decisions to confirm

- Should Android be the first field-test target while preserving iOS compatibility?
- Should swimming start as manual-entry only, with device integrations evaluated later?
- Should new activities default to private until the user explicitly changes visibility?

## 11. MVP acceptance checklist

Use this checklist to decide whether a capability is ready to move from development to testing. A screen existing is not enough to mark a feature complete.

### Authentication and profile
- [ ] A user can register, sign in, sign out, and recover from an expired session.
- [ ] Profile records are associated with the authenticated user ID.
- [ ] One user cannot read or modify another user's private profile data.

### Activity recording
- [ ] Recording starts only after an explicit user action.
- [ ] The app explains location permission before requesting it.
- [ ] Permission denied, location disabled, and poor accuracy states are visible and actionable.
- [ ] Pause and resume do not add duplicate time or route points.
- [ ] An interrupted session can be recovered or is clearly reported as unavailable.
- [ ] Implausible GPS jumps and inaccurate samples are handled without silently presenting false precision.
- [ ] Finish and discard are separate, clearly labeled actions.

### Activity history and privacy
- [ ] A saved activity belongs to exactly one authenticated owner.
- [ ] New activities default to private.
- [ ] Visibility changes are enforced by database authorization, not only by hiding UI elements.
- [ ] Route details are hidden from people who are not allowed to view the activity.
- [ ] Retry/sync operations do not create duplicate activities or points.

### Sport-specific data
- [ ] Running, cycling, and trail running show only metrics supported by recorded data.
- [ ] Swimming sessions can be entered manually in the MVP.
- [ ] The app does not claim phone GPS provides accurate underwater swim tracking.

### Release readiness
- [ ] Automated tests cover ownership, visibility, and duplicate-sync behavior.
- [ ] GPS behavior is tested on physical devices for each supported platform.
- [ ] Loading, empty, offline, permission, and error states are reviewed.
- [ ] No service-role key or other privileged secret is bundled in the client.
- [ ] Account deletion and location-data retention behavior are documented before public launch.

Keep unchecked items unchecked until they have been implemented and verified. This checklist is a release gate, not a statement that the features already exist.


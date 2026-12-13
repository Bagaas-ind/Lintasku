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

## Current foundation

- Expo SDK 54, React Native, TypeScript, and Expo Router.
- Supabase authentication, private-by-default activity storage, and Row Level Security.\n- Community feed with opt-in public activity sharing, athlete follows, and kudos.
- GPS recording foundation for running, cycling, and trail running.
- Manual activity entry for swimming.
- Separate browser GPS adapter for the web build.
- Installable web-app metadata and static web export configuration.

## Platform strategy

| Platform | Technology | Tracking capability |
|---|---|---|
| Android / iOS | Expo + React Native | Native location APIs; background tracking is the target |
| Web / PWA | Expo Web | Browser geolocation while the app is open and active |

The PWA is a companion experience, not a full replacement for the native app. Browser GPS can be paused or throttled when the tab is backgrounded, the screen is locked, or the browser is closed. Use the native app for dependable long-duration GPS sessions.

## Development

Install dependencies:

```bash
npm install
```

Run the native app:

```bash
npx expo start
```

Run the web companion:

```bash
npm run web
```

Create a production web export:

```bash
npm run build:web
```

The static web output is written to `dist/` and can be deployed to Vercel, Expo Hosting, or another static host.

## Backend configuration

Copy `.env.example` to `.env` and provide the Supabase project URL and publishable/anon key. Never put a Supabase service-role key in a client app. Apply the SQL migrations in `supabase/migrations` in filename order before testing account, activity, and community flows. The social migration adds follows and kudos; GPS coordinates remain private to the activity owner.

## Important limitations

- Browser GPS requires HTTPS (or localhost) and explicit location permission.
- PWA GPS is foreground-only; background recording and reliable screen-off tracking require the native app.
- Apply and test Supabase Row Level Security with separate accounts before allowing real users.
- Physical-device testing is required before treating GPS recording as release-ready.

## Planned capabilities

- Activity history and progress statistics
- Personal records and goals
- Community profiles and activity interactions
- Challenges and leaderboards
- Route discovery
- Shareable cinematic activity recaps

## License

MIT. A license file will be added before public distribution.

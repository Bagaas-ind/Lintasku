# Activity Recording Lifecycle

This document defines expected product behavior for recording an activity. It is a product contract for implementation and testing, not a claim that every state is already shipped.

## States

| State | Meaning |
| --- | --- |
| Ready | The user can review permissions and start a new recording. |
| Recording | Location samples and elapsed time are being collected according to the selected activity and platform capabilities. |
| Paused | The user has intentionally paused collection. |
| Interrupted | The app or operating system interrupted collection; recovery may be possible. |
| Completed | The user reviewed and saved the activity. |
| Discarded | The user explicitly chose not to keep the recording. |

## Expected transitions

- Ready → Recording: require the user's explicit start action and necessary permissions.
- Recording → Paused: preserve the samples already collected.
- Paused → Recording: resume without silently filling the paused interval.
- Recording → Interrupted: record the interruption reason when available.
- Interrupted → Recording: resume only after the user can see that recording is continuing.
- Recording / Paused → Completed: show a review step before saving.
- Any unfinished state → Discarded: require clear confirmation before deleting the draft.

## Data integrity

- Use timestamps for samples; do not infer distance from elapsed time alone.
- Represent missing or low-accuracy samples honestly.
- Avoid inventing a straight-line route across long gaps.
- Keep pause and interruption intervals distinguishable from active time.
- Prevent duplicate saves when the user taps a completion action more than once.

## User experience

Show a persistent recording indicator while tracking is active. If permissions are revoked, GPS is unavailable, or background execution is restricted, explain the impact and offer a clear next step. Never imply that a recording continued when the operating system stopped it.

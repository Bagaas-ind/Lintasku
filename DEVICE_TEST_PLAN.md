# Real-device activity tracking test plan

GPS tracking must be validated on physical devices. Simulator success alone is insufficient for release.

## Test matrix

Run the scenarios on at least one supported Android device and, when iOS support is introduced, one supported iPhone.

| Scenario | Expected behavior |
| --- | --- |
| Precise location granted | Recording starts and route points are timestamped |
| Approximate location only | UI explains reduced accuracy; app does not imply precision |
| Permission denied | Clear explanation and manual exit; no crash |
| Permission revoked during recording | Recording pauses or ends safely with visible state |
| App sent to background | Recording follows the declared platform capability and permission state |
| Screen locked | No silent loss of the active recording state |
| GPS signal weak or unavailable | Accuracy is surfaced; invalid jumps are not presented as reliable distance |
| Incoming call / app interruption | User can resume or finish without duplicate activity |
| Low battery / OS task termination | Recovery behavior is explicit; incomplete data is not fabricated |
| Network unavailable | Local recording remains coherent; sync can retry safely |
| User finishes activity twice | Only one completed activity is created |

## Data integrity checks

- Verify timestamps are monotonic or handle out-of-order points explicitly.
- Reject malformed coordinates and impossible values.
- Detect large GPS jumps without silently rewriting the raw evidence.
- Calculate distance from accepted points using a documented method.
- Keep elapsed time distinct from moving time.
- Do not claim swimming GPS tracking works reliably underwater; evaluate device-specific recording limitations.

## Privacy checks

- Confirm no location collection occurs before the user starts recording.
- Confirm private activities are inaccessible to other accounts.
- Confirm exported recaps respect visibility and route-trimming settings.
- Inspect logs for coordinates and other sensitive location data.

Record device model, OS version, permission state, app build, and reproduction steps for every failure.
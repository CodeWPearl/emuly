# Where Emuly makes decisions

Start with the caller. The dashboard uses [server actions](../app/actions/phones.ts)
and the [CLI](../bin/emuly.mjs) calls the [public API](../app/v1/).
[API wiring](../lib/api.ts) connects routes to their handlers. For a phone
operation, follow the request through the server to the runner in the user's
Codespace, then trace the result back to the caller.

## Creating and starting a phone

| Decision | Where to look | What to preserve |
| --- | --- | --- |
| Which creation options are valid? | [API fields](../lib/phone/phone-api.ts) and the dashboard form feed [shared creation rules](../lib/phone/creation.ts). | Omitted fields from older clients still get defaults. Existing phones keep their saved choices. |
| Can the phone start, stop or retry? | [Lifecycle decisions](../lib/phone/phone-lifecycle.ts) guide [mutations](../lib/phone/phone-mutations.ts). | Check transitions against the latest stored state, including a stop during start. |
| What should the caller see? | [Phone status](../lib/phone/phone-status.ts) describes the phone. [API recovery](../lib/phone/phone-not-ready.ts) gives the next step. | A running Codespace can still be waiting for Android. Check both the displayed state and the suggested action. |
| Which files does the phone need? | [Setup](../lib/phone/phone-setup.ts) uses the [configuration manifest](../lib/phone/phone-setup-files.ts) and [device settings](../lib/phone/device-env.ts). | Check the uploaded files and settings for standard and Play Store phones on creation, wake and update. |
| Can this server use or update the runner? | [Runner compatibility](../lib/phone/runner-compatibility.ts) covers startup, Apps updates and automatic updates. | Check the version, scripts and key separately. An older server must leave a newer runner's files intact. |

## Checking support and running an operation

| Decision | Where to look | What to preserve |
| --- | --- | --- |
| What does the runner report? | [Health](../phone/runner/health.mjs) returns device state and capabilities. The server [caches reports](../lib/phone/runner-capabilities.ts). | Older callers still read `booted`. A failed probe leaves support unknown. |
| Can the caller use an action? | [Action requirements](../lib/phone/phone-actions.ts) map Apps and live feed operations to capabilities. [Server checks](../lib/phone/apps-runner-gate.ts) apply them. | Check caller access separately. A missing optional transport can still allow a fallback. |
| How does Android start or stop? | [Android lifecycle](../phone/runner/android-lifecycle.mjs) coordinates work. [Device state](../phone/runner/device-state.mjs) reconciles probes with that work. | Check overlapping operations and late probe results. |
| How does a command run? | [Runner HTTP handling](../phone/runner/runner.mjs) uses [parsed routes](../phone/runner/routes.mjs) and [Android command execution](../phone/runner/android-adb.mjs). | Preserve command limits and distinguish a refusal before execution from a timeout after launch. |
| Where do screenshots and video come from? | The [Android device](../phone/runner/android-device.mjs) shares captures and attaches viewers to the [scrcpy hub](../phone/runner/scrcpy-hub.mjs). | Check capture reuse after input and viewer cleanup. A recording also counts as a viewer. |

For example, when changing APK upload, follow the dashboard or CLI request
through the [Apps API](../lib/phone/phone-apps-api.ts) and its action checks.
Check whether the client received a direct ticket or used the relay, then
verify the install result that the caller sees.

# Enjoyce Health for iPhone

Tap **Read Apple Health** and choose which readings to share. Tap **Refresh numbers** for a new snapshot. This screen only reads HealthKit. It keeps the snapshot in memory and has no web view, export, clipboard access or network requests. It does not send data to the food app.

| Reading | What the screen shows |
| --- | --- |
| Steps and active energy | HealthKit cumulative totals for samples starting today, in steps and kcal |
| Time asleep | From 6 pm on the previous local day until noon today or the current time, whichever comes first. Asleep, core, deep and REM periods count once even when devices overlap. Awake and in-bed records are excluded. |
| Resting heart rate | Most recent reading today, in beats per minute |
| Weight, height and body fat | Most recent completed reading of each, with its own date, in kg, cm and percent |

A dash means a reading is unavailable. There might be no record, the read might have failed, or access may be off. HealthKit keeps individual read permission decisions private. No writes, date of birth or biological sex are requested.

## Build and check on a Mac

Use Xcode with an available iOS 17 or later iPhone simulator and XcodeGen. From this directory run

```sh
xcodegen generate --spec project.yml
xcodebuild -project EnjoyceHealth.xcodeproj -scheme EnjoyceHealth \
  -configuration Debug -destination 'generic/platform=iOS Simulator' \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY="" build
```

When this folder's parent is the repository root, the **Enjoyce Health simulator** workflow in `.github/workflows/native.yml` also runs the sleep interval tests, creates a fresh simulator and takes a screenshot after launch. Download **EnjoyceHealth-simulator** and inspect **EnjoyceHealth.png**. It should show seven rows before permission, with no sample values. This checks the opening screen only. The unsigned build cannot establish that a signed device can read HealthKit.

## Try on a real iPhone

1. Use a Mac and a compatible iPhone running iOS 17 or later. Use an Apple Developer Program team for HealthKit provisioning and distribution. **Price to check** — US$99 per year is the last known standard price. Confirm local pricing, eligibility and current capability requirements before enrolling.
2. Generate the project as above. In Xcode open `EnjoyceHealth.xcodeproj`. Select your team, replace `org.example.EnjoyceHealth` with a unique bundle identifier, and use a development signing certificate and profile for the device. Verify **HealthKit** is enabled for that app ID and under **Signing & Capabilities**. The read usage text is in `Info.plist`. Device signing is separate from the simulator workflow.
3. Pair the iPhone with Xcode, enable Developer Mode if required, select that phone and run. On the unlocked phone, share only the readings you want to see.
4. Compare results and dates with Health. Try a missing reading, a switch turned off in Health, a second refresh, and a night recorded by two devices. Check steps again after midnight. Refresh after the band finishes syncing.

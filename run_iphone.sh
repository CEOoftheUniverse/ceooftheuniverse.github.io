#!/usr/bin/env bash
# iPhone simulator: builds the open-source rival Fud AI from its public code (MIT) and looks at its first minute.
# Maestro reads the screen and presses; it never agrees to a contract and never signs in.
mkdir -p out/iphone
X=$(ls -d /Applications/Xcode_2[6-9]*.app 2>/dev/null | grep -vi beta | sort -V | tail -1); [ -n "$X" ] && sudo xcode-select -s "$X"
xcodebuild -version
UDID=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
d=json.load(sys.stdin)['devices']
L=[(k,x) for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone') and 'Pro' in x['name']]
print(sorted(L,key=lambda a:a[0])[-1][1]['udid'])")
xcrun simctl boot "$UDID"; xcrun simctl bootstatus "$UDID" -b | tail -1
xcrun simctl list devices booted | grep -i iphone | tee out/iphone/device.txt
curl -fsSL https://get.maestro.mobile.dev | bash > /dev/null 2>&1; export PATH="$PATH:$HOME/.maestro/bin" MAESTRO_CLI_NO_ANALYTICS=1; maestro --version
git clone -q --depth 1 --branch "$(cat fud_ios_tag.txt)" https://github.com/apoorvdarshan/fud-ai.git fud || exit 0
python3 strip_ios27.py fud/ios/calorietracker/Services/OnDeviceFoodService.swift
cd fud/ios
set -o pipefail
xcodebuild -project calorietracker.xcodeproj -scheme calorietracker -configuration Debug -sdk iphonesimulator -destination "id=$UDID" -derivedDataPath ../../dd CODE_SIGNING_ALLOWED=NO -quiet build > ../../out/iphone/fud_build.txt 2>&1
echo "build exit $?"; grep -m 12 "error:" ../../out/iphone/fud_build.txt; tail -c 700 ../../out/iphone/fud_build.txt; cd ../..
APP=$(find dd/Build/Products/Debug-iphonesimulator -maxdepth 1 -name '*.app' | grep -vi 'runner\|watch' | head -1)
[ -z "$APP" ] || [ ! -f "$APP/Info.plist" ] && { echo "Fud AI did not build"; exit 1; }
ID=$(/usr/libexec/PlistBuddy -c 'Print CFBundleIdentifier' "$APP/Info.plist"); echo "installed $ID"
xcrun simctl install "$UDID" "$APP"; xcrun simctl launch "$UDID" "$ID"; sleep 12
python3 first_minute_ios.py fud-ai "$ID" "$UDID" out/iphone
exit 0

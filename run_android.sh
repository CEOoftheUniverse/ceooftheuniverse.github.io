#!/usr/bin/env bash
# Runs inside the emulator step. One line per app in apps.txt: name|package|address of the APK. One failing app never stops the others.
mkdir -p out/android
for s in window_animation_scale animator_duration_scale transition_animation_scale; do adb shell settings put global $s 0; done
while IFS='|' read -r name pkg url <&3; do
  [ -z "$name" ] && continue
  if curl -sSL -m 240 -A 'Mozilla/5.0' -o "$name.apk" "$url"; then
    timeout 420 python3 first_minute.py "$name" "$pkg" "$name.apk" out/android < /dev/null || echo "$name stopped early"
  else
    echo "$name could not be downloaded"
  fi
done 3< apps.txt
exit 0

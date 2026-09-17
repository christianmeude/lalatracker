# Path 2 — emulator verification (2026-09-17)

- AVD `Pixel_7` (API 37) booted; `adb install -t apk/base.apk` → `Success`.
- Cold launch `am start -n com.example.deliverytracker/.MainActivity`
  → process running (pid 9374), `installed=true, stopped=false,
  notLaunched=false`.
- Conclusion: the recovered APK is installable and launchable; starts
  with empty data on a fresh target, as expected.
- Side effect: the adb-server restart for the emulator handshake
  regenerated the host key — the phone (`R5CRB1NNQDE`) now shows
  `unauthorized` and will re-prompt the RSA fingerprint on next
  connection. Accept on the phone; phone data untouched.

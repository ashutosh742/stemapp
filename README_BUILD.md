# STEM App — Android (Capacitor) · Build on Windows

A native Android app that loads `https://stemapp.in` in a full-screen WebView **plus**
native **GPS, camera, and push** for field BDs. Reuses 100% of your existing web app.
**Builds entirely on Windows** (no Mac needed).

App id: `in.stemapp.crm` · App name: **STEM App**

---

## 0. One-time setup on this Windows PC
1. **Node.js** — already installed (v24 ✓).
2. **Android Studio** — https://developer.android.com/studio (includes the Android SDK + emulator).
   During setup let it install: Android SDK, Platform-Tools, an SDK Platform (API 34), and a device image.
3. **JDK 17** — Android Studio bundles it; set `JAVA_HOME` if building from CLI.
4. **Google Play Console account** — $25 one-time (for publishing). Not needed to build/test.

## 1. Create the native project (run in this `android-app/` folder)
```bash
npm install
npx cap add android
npx cap sync android
```
This generates the `android/` native project.

## 2. Wire the native features
- **Permissions:** paste the entries from `android-config/AndroidManifest-permissions.xml`
  into `android/app/src/main/AndroidManifest.xml`.
- **Native bridge:** serve `www/native-bridge.js` from your web app (or include it on the
  pages that need GPS/camera/push) and call `window.STEMNative` (see that file's header).
  Guard every call with `STEMNative.isApp` so the desktop site is unaffected.
- **App icon / splash:** drop your logo in and run `npx @capacitor/assets generate` (optional).

## 3. Push notifications (FCM) — required for reminders
1. Create a Firebase project (free) → add an **Android app** with package `in.stemapp.crm`.
2. Download `google-services.json` → place in `android/app/`.
3. Capacitor's push plugin is already a dependency; follow the plugin's FCM gradle snippet.
4. On login, call `STEMNative.registerPush(token => /* POST token to your server */)`.
5. Server sends pushes via FCM (day-close reminder, MoM pending, huddle, approvals).

## 4. Build & test
```bash
npx cap open android      # opens Android Studio
```
- Run on an emulator or a plugged-in phone (USB debugging on).
- Confirm: site loads, login works, GPS check-in returns a location, camera opens, push token prints.

## 5. Release build (signed) for Play Store
1. In Android Studio: **Build → Generate Signed Bundle/APK → Android App Bundle (.aab)**.
2. Create a **keystore** (keep it safe — you need the same one for every update).
3. Upload the `.aab` in **Google Play Console → your app → Production**.

## 6. Play Store review — what makes it pass (it's not "just a website")
- Native **GPS check-in**, **camera capture**, and **push** = real device value ✓
- Fill **Data Safety** form (location, photos, account data — how used/stored).
- **Privacy Policy URL** (required when collecting location/personal data).
- Request location/camera **only when the feature is used**, with clear rationale.

---

## Effort / timeline (realistic)
| Phase | What | Est. |
|---|---|---|
| 1 | Wrapper loads stemapp.in, runs on device | ~0.5–1 day |
| 2 | Native GPS + camera wired into Day Mgmt / Fieldcheck / meeting photo | ~2–4 days |
| 3 | FCM push + server-side token store & send | ~2–3 days |
| 4 | Icon/splash, Data Safety, privacy policy, signed .aab, Play submit | ~1–2 days |

## Important notes
- **Responsive check:** the app shows your site at phone width — confirm key pages
  (login, Day Management, Task Planner, meeting/MoM) are mobile-friendly; fix any that aren't.
- **Session/login:** WebView keeps cookies, so your existing login works. For push you
  additionally need the FCM token tied to the logged-in user server-side.
- **iOS later:** the same Capacitor project adds iOS with `npx cap add ios` — but that step
  needs a Mac. Android first (Windows) is the right call.

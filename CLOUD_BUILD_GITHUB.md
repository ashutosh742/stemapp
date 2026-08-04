# Get the STEM APK from the cloud (GitHub Actions) — no local tools

This builds an **installable debug APK** in the cloud and lets you download it.
No Android Studio / Java / SDK needed on your PC.

## Steps

### 1. Create a free GitHub account + repo
- https://github.com → sign up → **New repository** → name it `stemapp-android` → **Private** is fine → Create.

### 2. Upload the project
Easiest (no git needed): on the new repo page click **"uploading an existing file"**, then
drag in **the entire contents of this `android-app/` folder** (including the hidden
`.github/` folder). If the drag-drop hides `.github`, use GitHub Desktop or git:
```bash
cd android-app
git init && git add -A && git commit -m "STEM android app"
git branch -M main
git remote add origin https://github.com/<you>/stemapp-android.git
git push -u origin main
```

### 3. The build runs automatically
- Go to the repo's **Actions** tab → you'll see **"Build STEM Android APK"** running
  (or click it → **Run workflow** to start manually).
- It takes ~3–6 minutes.

### 4. Download the APK
- Open the finished run → scroll to **Artifacts** → download **`STEM-App-debug-apk`**.
- Unzip it → you get **`app-debug.apk`**.

### 5. Install on an Android phone
- Copy `app-debug.apk` to the phone (or open the download link on the phone).
- Tap it → allow **"Install from unknown sources"** when prompted → Install.
- Open **STEM App** → it loads stemapp.in in the app → log in.

## What this first APK does
- ✅ Full-screen STEM App loading `stemapp.in`, native splash screen.
- ✅ Location + camera **permissions** are included (so the native bridge can use them
  once you wire `native-bridge.js` into the web pages).
- ⏳ **Push (FCM)** is not in this debug build yet — needs a Firebase `google-services.json`
  (add it under `android/app/` and re-run). Everything else works.

## From debug APK → Play Store (later)
The debug APK is for testing/pilot (installs via "unknown sources"). For Play Store you'll
produce a **signed release .aab** (README_BUILD.md §5) — I can add a release-signing workflow
that takes a keystore from GitHub Secrets and outputs a signed bundle.

## Troubleshooting
- If the build fails at `cap add android`, confirm `capacitor.config.json` and `package.json`
  were uploaded (they're in this folder).
- If Actions doesn't show the workflow, the `.github/workflows/android-build.yml` file didn't
  upload — re-add it (hidden-folder issue). Using git (step 2) avoids this.

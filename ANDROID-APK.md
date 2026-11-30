# MR RICH CONNECT Android APK

This repository now includes a Capacitor Android wrapper for the existing live Next.js application.

## App identity

- App name: MR RICH CONNECT
- Android application ID: `com.mrrich.connect`
- Live web application: `https://mrrich-connect.onrender.com`
- Android app icon and splash artwork: `assets/`

## Build an installable test APK

The GitHub Actions workflow at `.github/workflows/android-apk.yml` builds a debug APK. It creates the Android project during the workflow, so the Android Gradle project does not need to be checked into this repository. After a successful build on `main`, the workflow also replaces `public/MR-RICH-CONNECT.apk` with that exact APK and commits the update, so the website download does not keep serving an older build.

1. Push these changes to the repository's `main` branch, or open **Actions → Build MR RICH CONNECT Android APK → Run workflow** on GitHub.
2. Open the completed workflow run.
3. Under **Artifacts**, download `MR-RICH-CONNECT-Android-APK`.
4. Extract the ZIP and install `app-debug.apk` on an Android phone. Android may ask you to allow installation from that download source.

The debug APK is for testing and direct evaluation. Before broad public distribution, create a private Android signing keystore and configure a signed release build. Never commit the keystore or its passwords to the repository.

## Important architecture note

The Android wrapper loads the existing HTTPS Render deployment rather than exporting Next.js as static files. This preserves the existing server-side API routes and backend integrations. An internet connection is required. The website remains the source of truth, so deployed website changes are reflected in the app without reinstalling it.

The APK is a WebView-based Android shell around the live site. The service worker caches the app shell and static assets on-device, while the app stores recent conversation lists, recent messages, and public directory/ad data locally for faster reopening and offline viewing. Live changes still synchronize with Supabase when the app is online; sending messages and other server actions require a connection. Microphone access is requested when the user starts a voice note (or taps the microphone permission control). Notifications request the Android runtime permission in the APK and web push permission in supported browsers. Camera is declared as optional for future camera-based features; the app should request it only when a camera feature is actually used.


## Downloading the APK from the website

The supplied test build is also included at `public/MR-RICH-CONNECT.apk`. After deploying this repository, the website's **Download Android App** button downloads it from `/MR-RICH-CONNECT.apk` on Android devices. Users must open the downloaded APK and confirm installation in Android's package installer; browsers and websites cannot silently install APK files. This is a debug/test APK, not a Play Store release.

## Device cache and permissions

- The service worker uses a cache-first strategy for the app shell and same-origin static assets so those files can be reopened without downloading them on every launch.
- The app stores recent conversations and message history, plus public directory/group/ad data, in device storage for up to seven days. Recent data is reused for three minutes before a background refresh is needed. Private chat cache is cleared when the user signs out or switches accounts.
- Voice-note recording asks for microphone access when the user starts recording. The Messages heading also has a microphone control for granting the permission ahead of time.
- The notification control requests browser push permission on the web and Android's runtime notification permission in the Capacitor APK. Native remote-push delivery still requires a configured native push provider; granting permission alone does not configure that provider.
- Camera access is declared as optional in the generated Android manifest, but is not requested until a camera feature actually needs it. Android's system photo picker handles normal image selection without broad storage permissions.

## Removing uploaded adverts

The `/admin` Adverts tab lists active, disabled, and expired campaigns. An administrator can permanently delete any campaign from this list; the server deletes the database row and then attempts to remove its stored image from the `ad-images` bucket.

## Rebuild after native permission/plugin changes

The Android workflow now installs the Capacitor Local Notifications plugin and patches the generated Android manifest with the required runtime permission declarations. Run **Actions → Build MR RICH CONNECT Android APK → Run workflow**, download the new APK artifact, and replace `public/MR-RICH-CONNECT.apk` with that newly built APK before redeploying if the website's Android download button should serve the updated native build.


## Latest Android rebuild notes

- The launcher icon is generated from `assets/icon-only.png` (1024×1024) by `npx capacitor-assets generate --android` after Capacitor sync during the GitHub Actions build. The generated APK, not an already-installed APK, contains the new launcher icon. The workflow verifies the generated native launcher resources and then publishes the same APK to `public/MR-RICH-CONNECT.apk` on `main`.
- Each workflow run now increments Android `versionCode` from the GitHub Actions run number. Install the new APK over the existing app; if Android continues showing a cached launcher icon, uninstall the old app and install the new APK.
- The service worker now uses network-first navigation and a new cache version so a deployed site update is not hidden behind an old cached HTML shell. Static hashed assets remain cached.
- Messages use a versioned device cache for instant display, then always refresh from Supabase. The chat fetch requests the newest 200 messages and ignores stale overlapping responses.
- The automatic install nudge has been removed. The explicit Download Android App button remains available.
- The Admin entry button is visible to signed-in users; `/admin` and its API routes still enforce the Supabase `is_admin()` check. If an authorized account is denied, verify that its user ID exists in `public.admin_users` and that `is_admin()` returns true.


## Launcher icon source and verification

- The Android launcher uses Capacitor Assets custom mode: `assets/icon-only.png`, `assets/icon-foreground.png`, and `assets/icon-background.png` (each 1024×1024). The foreground/background pair is required for Android adaptive icons.
- The workflow generates Android launcher resources after Capacitor sync. Verification checks the 1024px source artwork, launcher and foreground PNGs at all five densities, both adaptive icon XML files, their foreground/background resource references, and the manifest. Capacitor Assets may represent the adaptive background as a shared `@color` resource rather than per-density `ic_launcher_background.png` files; those PNGs are therefore not required.

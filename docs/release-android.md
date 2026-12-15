# Android APK releases

Mosaic ships Android APKs from this repository. There is no EAS cloud build and
no store submission. Preview and production are both built locally with Gradle,
signed with the same release keystore.

## Flow

```text
dev: bump app.json version
     └─ preview APK ──► install on the test device
main: merge the tested commit
     └─ production APK ──► install on the phone
                          └─ GitHub Release vX.Y.Z with the APK
```

The version in `apps/mobile/app.json` is the release gate. If the version did not
change, the release script finds the existing tag and skips the release.

## One-time setup

### 1. Create the release keystore

Run this yourself and back up the resulting file. Losing the keystore means users
must uninstall the app before they can install a future APK.

```bash
keytool -genkeypair -v -storetype PKCS12 \
  -keystore "$HOME/.android/mosaic-release.jks" \
  -alias mosaic -keyalg RSA -keysize 2048 -validity 10000
```

At the key-password prompt, press Enter so it uses the same password as the
keystore. Then restrict the file to your user:

```bash
chmod 600 "$HOME/.android/mosaic-release.jks"
```

### 2. Store the passwords outside the repository

Add the following to `~/.gradle/gradle.properties` and set the file mode to 600.
Do not wrap the values in quotes; Gradle treats them as literal characters. Use a
password made of letters and digits so Gradle properties escaping cannot alter
it.

```properties
MOSAIC_KEYSTORE_PATH=/home/aditya/.android/mosaic-release.jks
MOSAIC_KEYSTORE_PASSWORD=<your-keystore-password>
MOSAIC_KEY_ALIAS=mosaic
MOSAIC_KEY_PASSWORD=<your-key-password>
```

```bash
chmod 600 ~/.gradle/gradle.properties
```

Gradle reads these properties automatically. The build script only checks that
the keys exist; it never prints their values.

### 4. Install dependencies

```bash
pnpm install
```

### 3. Keep the existing app identity

Preview and production use `com.mosaic.mobile` and the same signing key. A
preview APK therefore replaces the installed production app on the same device.
Use the test device for preview testing.

## Versioning

- `version` in `apps/mobile/app.json` is the public version, for example `1.0.0`.
- The build script computes the Android `versionCode` from that version:
  `major * 1_000_000 + minor * 10_000 + patch * 100`, then adds `2` for
  preview and `3` for production. Production is the highest code for a version
  and can replace a preview; preview is higher than the previous version's
  production, so it can replace the installed production app on the test device.
- The Git tag is `v<version>`, for example `v1.0.0`.
- Bump the version on `dev` before building a preview, then merge that exact
  commit into `main`.

## Preview build

```bash
pnpm android:preview:install
```

This command:

1. loads the public `EXPO_PUBLIC_*` values from `apps/mobile/.env.local`
2. runs `expo prebuild` from the local config plugins
3. runs `./gradlew assembleRelease`
4. verifies that the APK is not debug-signed and that its `versionCode` matches
5. copies the APK to `dist/mosaic-<version>-preview.apk`
6. installs it on the connected device with `adb install -r`

Without a device, use `pnpm android:preview` and install
`dist/mosaic-<version>-preview.apk` manually.

### Preview test checklist

- Google sign-in completes and the session persists.
- The habits dashboard, habit detail, analytics, and profile screens load.
- The flip-clock timer and the Android overlay work.
- Deep links back into the app work.
- The API calls reach `https://api.mosaic.iamadi.xyz/api/v1`.
- The app opens after a cold start.
- If Sentry is enabled, a test event appears in the correct project.

## Production release

After the tested commit is merged into `main`:

```bash
git checkout main
git pull
pnpm android:release:install
```

The script requires an authenticated GitHub CLI with repository access
(`gh auth login`).

The release script:

1. refuses to run unless the working tree is clean and `HEAD` is on `origin/main`
2. refuses to release if tag `v<version>` already exists
3. builds the production APK with its own version code
4. verifies the signature and version code
5. installs it on the connected phone
6. creates a public GitHub Release with the APK attached

Use `pnpm android:release` if you want to install it manually afterwards.

The GitHub Release is public because the repository is public. The APK contains
only public values, but treat everything inside it as public.

## Secret rules

- `EXPO_PUBLIC_*` values are embedded in the JavaScript bundle. Put only public
  URLs there. Never put a token, password, database URL, or OAuth secret behind
  an `EXPO_PUBLIC_` prefix.
- `SENTRY_AUTH_TOKEN`, `MOSAIC_KEYSTORE_PASSWORD`, and `MOSAIC_KEY_PASSWORD`
  are build-time secrets. Keep them in `~/.gradle/gradle.properties` or the
  process environment, never in the repository.
- `.env`, `.env.*`, `*.jks`, `*.keystore`, `*.p12`, `*.apk`, and `*.aab` are
  ignored. `.env.example` contains placeholders only.
- The pre-commit hook runs `scripts/check-secrets.sh --staged`; CI runs the same
  script with `--all`. GitHub secret scanning and push protection are enabled as
  the backstop.
- If a secret is exposed, rotate it first. Removing it from a later commit does
  not remove it from Git history.

## Troubleshooting

### `adb` sees more than one device

Set `ANDROID_SERIAL` to the target device serial:

```bash
ANDROID_SERIAL=<serial> pnpm android:preview:install
```

### The APK will not install over the installed app

- Preview and production share the same package and signing key.
- A lower `versionCode` is rejected by Android. Bump the version in
  `apps/mobile/app.json`.
- A debug build has a different signature. Uninstall it once before installing
  a release-signed APK.

### Sentry upload fails during Gradle

Local builds set `SENTRY_DISABLE_AUTO_UPLOAD=true` by default, so source-map
upload is skipped. To enable uploads for one build, export a valid
`SENTRY_AUTH_TOKEN` in your shell (never in an `EXPO_PUBLIC_*` variable) and run:

```bash
SENTRY_DISABLE_AUTO_UPLOAD=false pnpm android:preview
```

The Sentry CLI is installed at `apps/mobile/node_modules/@sentry/cli`.

### The API takes too long to wake

The Render free service spins down after 15 minutes idle. Open
`https://api.mosaic.iamadi.xyz/api/v1/health` before testing, or move the API to
a paid instance before real users depend on it.

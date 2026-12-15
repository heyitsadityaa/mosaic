#!/usr/bin/env bash
set -euo pipefail

MODE="${1:-preview}"
INSTALL="${2:-}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MOBILE_DIR="$ROOT_DIR/apps/mobile"
APP_JSON="$MOBILE_DIR/app.json"
ENV_FILE="$MOBILE_DIR/.env.local"
GRADLE_PROPS="${GRADLE_USER_HOME:-$HOME/.gradle}/gradle.properties"
DIST_DIR="$ROOT_DIR/dist"

case "$MODE" in
	preview | production) ;;
	*)
		echo "Usage: $0 [preview|production] [--install]" >&2
		exit 1
		;;
esac

if [ -n "$INSTALL" ] && [ "$INSTALL" != "--install" ]; then
	echo "Unknown option: $INSTALL" >&2
	echo "Usage: $0 [preview|production] [--install]" >&2
	exit 1
fi

if [ -f "$ENV_FILE" ]; then
	while IFS='=' read -r key value; do
		case "$key" in
			EXPO_PUBLIC_*)
				value="${value%$'\r'}"
				case "$value" in
					\"*\") value="${value#\"}" && value="${value%\"}" ;;
					\'*\') value="${value#\'}" && value="${value%\'}" ;;
				esac
				export "$key=$value"
				;;
		esac
	done < <(grep -E '^EXPO_PUBLIC_[A-Za-z0-9_]+=' "$ENV_FILE")
fi

: "${EXPO_PUBLIC_API_URL:?EXPO_PUBLIC_API_URL is required in apps/mobile/.env.local}"
: "${EXPO_PUBLIC_BETTER_AUTH_URL:?EXPO_PUBLIC_BETTER_AUTH_URL is required in apps/mobile/.env.local}"

for key in MOSAIC_KEYSTORE_PATH MOSAIC_KEYSTORE_PASSWORD MOSAIC_KEY_ALIAS MOSAIC_KEY_PASSWORD; do
	if ! grep -q "^${key}=" "$GRADLE_PROPS" 2>/dev/null; then
		echo "Missing ${key} in ${GRADLE_PROPS}" >&2
		exit 1
	fi
done

KEYSTORE_PATH="$(
	awk -F= '/^MOSAIC_KEYSTORE_PATH=/{print substr($0, index($0, "=") + 1)}' "$GRADLE_PROPS"
)"
KEYSTORE_PATH="${KEYSTORE_PATH%\"}"
KEYSTORE_PATH="${KEYSTORE_PATH#\"}"

if [ ! -f "$KEYSTORE_PATH" ]; then
	echo "Release keystore not found at ${KEYSTORE_PATH}" >&2
	exit 1
fi

if ! command -v node >/dev/null 2>&1; then
	echo "node is required" >&2
	exit 1
fi

if [ -z "${ANDROID_HOME:-}" ] && [ -n "${ANDROID_SDK_ROOT:-}" ]; then
	export ANDROID_HOME="$ANDROID_SDK_ROOT"
fi

if [ -z "${ANDROID_HOME:-}" ] && [ -d "${HOME}/Android/Sdk" ]; then
	export ANDROID_HOME="${HOME}/Android/Sdk"
fi
: "${ANDROID_HOME:?ANDROID_HOME is not set}"

VERSION="$(node -p "require('${APP_JSON}').expo.version")"

if ! [[ "$VERSION" =~ ^([0-9]+)\.([0-9]+)\.([0-9]+)$ ]]; then
	echo "Unsupported version format: ${VERSION}. Use MAJOR.MINOR.PATCH." >&2
	exit 1
fi

MAJOR="${BASH_REMATCH[1]}"
MINOR="${BASH_REMATCH[2]}"
PATCH="${BASH_REMATCH[3]}"

if ((10#$MAJOR > 2100 || 10#$MINOR > 99 || 10#$PATCH > 99)); then
	echo "Version ${VERSION} is outside the supported versionCode range." >&2
	exit 1
fi

BASE_CODE=$((10#$MAJOR * 1000000 + 10#$MINOR * 10000 + 10#$PATCH * 100))

if [ "$MODE" = "preview" ]; then
	VERSION_CODE=$((BASE_CODE + 2))
else
	VERSION_CODE=$((BASE_CODE + 3))
fi

export MOSAIC_VERSION_CODE="$VERSION_CODE"
export SENTRY_DISABLE_AUTO_UPLOAD="${SENTRY_DISABLE_AUTO_UPLOAD:-true}"

echo "Building Mosaic ${VERSION} (${MODE}), versionCode=${VERSION_CODE}"

cd "$MOBILE_DIR"
CI=1 pnpm exec expo prebuild --platform android --no-install
cd android
./gradlew assembleRelease

APK_PATH="$MOBILE_DIR/android/app/build/outputs/apk/release/app-release.apk"
if [ ! -f "$APK_PATH" ]; then
	echo "Release APK was not produced at ${APK_PATH}" >&2
	exit 1
fi

mkdir -p "$DIST_DIR"
OUTPUT_APK="$DIST_DIR/mosaic-${VERSION}-${MODE}.apk"
cp "$APK_PATH" "$OUTPUT_APK"

BUILD_TOOLS="$(find "$ANDROID_HOME/build-tools" -mindepth 1 -maxdepth 1 -type d | sort -V | tail -1)"
CERT_INFO="$("$BUILD_TOOLS/apksigner" verify --print-certs "$OUTPUT_APK")"

if echo "$CERT_INFO" | grep -qi "Android Debug"; then
	echo "Refusing to use a debug-signed APK." >&2
	exit 1
fi

PACKAGE_INFO="$("$BUILD_TOOLS/aapt" dump badging "$OUTPUT_APK" | grep '^package:')"
ACTUAL_CODE="$(echo "$PACKAGE_INFO" | sed -n "s/.*versionCode='\([0-9]*\)'.*/\1/p")"

if [ "$ACTUAL_CODE" != "$VERSION_CODE" ]; then
	echo "APK versionCode ${ACTUAL_CODE} does not match expected ${VERSION_CODE}" >&2
	exit 1
fi

echo "$CERT_INFO" | grep "Signer #1 certificate DN" | head -1
echo "$PACKAGE_INFO"

if [ "$INSTALL" = "--install" ]; then
	if ! command -v adb >/dev/null 2>&1; then
		echo "adb is not available; cannot install." >&2
		exit 1
	fi
	adb install -r "$OUTPUT_APK"
fi

echo "APK: ${OUTPUT_APK}"

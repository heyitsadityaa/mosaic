#!/usr/bin/env bash
set -euo pipefail

INSTALL="${1:-}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if [ -n "$INSTALL" ] && [ "$INSTALL" != "--install" ]; then
	echo "Unknown option: $INSTALL" >&2
	echo "Usage: $0 [--install]" >&2
	exit 1
fi

if [ -n "$(git status --porcelain)" ]; then
	echo "Working tree is not clean. Commit or stash your changes before releasing." >&2
	exit 1
fi

if ! gh auth status >/dev/null 2>&1; then
	echo "gh is not authenticated. Run 'gh auth login' first." >&2
	exit 1
fi

git fetch origin main --tags >/dev/null

if [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ]; then
	echo "HEAD is not at origin/main. Pull main before releasing." >&2
	exit 1
fi

VERSION="$(node -p "require('./apps/mobile/app.json').expo.version")"
TAG="v${VERSION}"

if git rev-parse -q --verify "refs/tags/${TAG}" >/dev/null; then
	echo "Tag ${TAG} already exists locally. Nothing to release."
	exit 0
fi

if gh release view "$TAG" >/dev/null 2>&1; then
	echo "Release ${TAG} already exists. Nothing to release."
	exit 0
fi

BUILD_ARGS=(production)
if [ "$INSTALL" = "--install" ]; then
	BUILD_ARGS+=(--install)
fi

"$ROOT_DIR/scripts/android-build.sh" "${BUILD_ARGS[@]}"

APK_PATH="$ROOT_DIR/dist/mosaic-${VERSION}-production.apk"
if [ ! -f "$APK_PATH" ]; then
	echo "APK not found at ${APK_PATH}" >&2
	exit 1
fi

gh release create "$TAG" "$APK_PATH" \
	--target "$(git rev-parse HEAD)" \
	--title "Mosaic ${TAG}" \
	--notes "Android APK for Mosaic ${TAG}. Built from commit $(git rev-parse --short HEAD)."

echo "Released ${TAG}"

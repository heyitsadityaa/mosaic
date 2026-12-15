#!/usr/bin/env bash
set -euo pipefail

MODE="${1:---staged}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

case "$MODE" in
	--staged)
		FILES="$(git diff --cached --name-only --diff-filter=ACMR)"
		;;
	--all)
		FILES="$(git ls-files)"
		;;
	*)
		echo "Usage: $0 [--staged|--all]" >&2
		exit 2
		;;
esac

FAIL=0

while IFS= read -r file; do
	[ -z "$file" ] && continue

	case "$file" in
		.env.example | */.env.example) continue ;;
		.env | */.env | .env.* | */.env.* | *.jks | *.keystore | *.p12 | *.pfx | *.apk | *.aab | credentials/* | */credentials/*)
			echo "Refusing to stage secret or build artifact: ${file}" >&2
			FAIL=1
			;;
	esac
done <<<"$FILES"

SECRET_PATTERN='-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----|sntrys_[A-Za-z0-9_=-]{20,}|SENTRY_AUTH_TOKEN=[^<"[:space:]][^"[:space:]]*|BETTER_AUTH_SECRET=[^<"[:space:]][^"[:space:]]*|DATABASE_URL=[^<"[:space:]][^"[:space:]]*|GOOGLE_CLIENT_SECRET=[^<"[:space:]][^"[:space:]]*|MOSAIC_KEYSTORE_PASSWORD=[^<"[:space:]][^"[:space:]]*|MOSAIC_KEY_PASSWORD=[^<"[:space:]][^"[:space:]]*|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}'

if [ "$MODE" = "--staged" ]; then
	MATCHES="$(git grep --cached -l -I -E -e "$SECRET_PATTERN" -- . ':!*.example' ':!scripts/check-secrets.sh' 2>/dev/null || true)"
else
	MATCHES="$(git grep -l -I -E -e "$SECRET_PATTERN" -- . ':!*.example' ':!scripts/check-secrets.sh' 2>/dev/null || true)"
fi

if [ -n "$MATCHES" ]; then
	echo "Potential secret found in tracked file(s):" >&2
	echo "$MATCHES" >&2
	echo "Remove the secret, rotate it, and commit only placeholders." >&2
	FAIL=1
fi

if [ "$FAIL" -ne 0 ]; then
	exit 1
fi

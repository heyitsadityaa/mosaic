const { withAppBuildGradle } = require("expo/config-plugins");

const RELEASE_SIGNING_MARKER = "@mosaic-release-signing";
const RELEASE_SIGNING_BLOCK = `
        release {
            // ${RELEASE_SIGNING_MARKER}
            // Values are read from ~/.gradle/gradle.properties or the build environment.
            def mosaicKeystorePath =
                project.findProperty("MOSAIC_KEYSTORE_PATH") ?: System.getenv("MOSAIC_KEYSTORE_PATH")
            def mosaicKeystorePassword =
                project.findProperty("MOSAIC_KEYSTORE_PASSWORD") ?: System.getenv("MOSAIC_KEYSTORE_PASSWORD")
            def mosaicKeyAlias =
                project.findProperty("MOSAIC_KEY_ALIAS") ?: System.getenv("MOSAIC_KEY_ALIAS")
            def mosaicKeyPassword =
                project.findProperty("MOSAIC_KEY_PASSWORD") ?: System.getenv("MOSAIC_KEY_PASSWORD")

            if (mosaicKeystorePath) {
                storeFile file(mosaicKeystorePath)
                storePassword mosaicKeystorePassword
                keyAlias mosaicKeyAlias
                keyPassword mosaicKeyPassword
            }
        }
`;

function addReleaseSigningConfig(contents) {
	if (contents.includes(RELEASE_SIGNING_MARKER)) {
		return contents;
	}

	const signingConfigs = contents.match(/signingConfigs\s*\{/);

	if (!signingConfigs) {
		throw new Error(
			'Could not find the "signingConfigs" block in android/app/build.gradle',
		);
	}

	const insertAt = signingConfigs.index + signingConfigs[0].length;

	return `${contents.slice(0, insertAt)}${RELEASE_SIGNING_BLOCK}${contents.slice(insertAt)}`;
}

function useReleaseSigningConfig(contents) {
	const buildTypesIndex = contents.indexOf("buildTypes {");

	if (buildTypesIndex === -1) {
		throw new Error(
			'Could not find the "buildTypes" block in android/app/build.gradle',
		);
	}

	const releaseIndex = contents.indexOf("release {", buildTypesIndex);

	if (releaseIndex === -1) {
		throw new Error(
			'Could not find the "release" build type in android/app/build.gradle',
		);
	}

	const debugSigning = "signingConfig signingConfigs.debug";
	const debugSigningIndex = contents.indexOf(debugSigning, releaseIndex);

	if (debugSigningIndex === -1) {
		if (contents.indexOf("signingConfig signingConfigs.release", releaseIndex) === -1) {
			throw new Error(
				"Could not switch the release build type to the release signing config",
			);
		}

		return contents;
	}

	const releaseSigning = "signingConfig signingConfigs.release";

	return (
		contents.slice(0, debugSigningIndex) +
		releaseSigning +
		contents.slice(debugSigningIndex + debugSigning.length)
	);
}

function withReleaseSigning(config) {
	const versionCode = process.env.MOSAIC_VERSION_CODE;

	if (versionCode) {
		const parsed = Number(versionCode);

		if (!Number.isInteger(parsed) || parsed <= 0) {
			throw new Error(
				`MOSAIC_VERSION_CODE must be a positive integer, received "${versionCode}"`,
			);
		}

		config.android = config.android ?? {};
		config.android.versionCode = parsed;
	}

	return withAppBuildGradle(config, (gradleConfig) => {
		let contents = gradleConfig.modResults.contents;
		contents = addReleaseSigningConfig(contents);
		contents = useReleaseSigningConfig(contents);
		gradleConfig.modResults.contents = contents;
		return gradleConfig;
	});
}

module.exports = withReleaseSigning;

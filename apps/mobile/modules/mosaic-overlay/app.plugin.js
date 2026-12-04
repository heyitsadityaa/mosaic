const { withAndroidManifest } = require("expo/config-plugins");

const SERVICE_NAME = "com.mosaic.mobile.overlay.OverlayService";
const SPECIAL_USE_PROPERTY = "android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE";
const PERMISSIONS = [
	"android.permission.SYSTEM_ALERT_WINDOW",
	"android.permission.FOREGROUND_SERVICE",
	"android.permission.FOREGROUND_SERVICE_SPECIAL_USE",
	"android.permission.POST_NOTIFICATIONS",
];

function ensurePermission(manifest, name) {
	manifest["uses-permission"] = manifest["uses-permission"] ?? [];

	if (
		!manifest["uses-permission"].some(
			(entry) => entry.$["android:name"] === name,
		)
	) {
		manifest["uses-permission"].push({ $: { "android:name": name } });
	}
}

function ensureService(application) {
	application.service = application.service ?? [];

	let service = application.service.find(
		(entry) => entry.$["android:name"] === SERVICE_NAME,
	);

	if (!service) {
		service = {
			$: {
				"android:name": SERVICE_NAME,
				"android:exported": "false",
				"android:foregroundServiceType": "specialUse",
			},
		};
		application.service.push(service);
	} else {
		service.$["android:exported"] = "false";
		service.$["android:foregroundServiceType"] = "specialUse";
	}

	service.property = service.property ?? [];

	if (
		!service.property.some(
			(entry) => entry.$["android:name"] === SPECIAL_USE_PROPERTY,
		)
	) {
		service.property.push({
			$: {
				"android:name": SPECIAL_USE_PROPERTY,
				"android:value": "focus session timer overlay",
			},
		});
	}
}

module.exports = function withMosaicOverlay(config) {
	return withAndroidManifest(config, (configWithManifest) => {
		const manifest = configWithManifest.modResults.manifest;

		for (const permission of PERMISSIONS) {
			ensurePermission(manifest, permission);
		}

		const application = manifest.application?.[0];

		if (application) {
			ensureService(application);
		}

		return configWithManifest;
	});
};

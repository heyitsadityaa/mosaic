import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	output: "export",
	distDir: "dist",
	images: {
		unoptimized: true,
	},
	trailingSlash: true,
	reactStrictMode: true,
	turbopack: {
		rules: {
			"*.css": {
				loaders: ["@tailwindcss/turbopack"],
			},
		},
	},
};

export default nextConfig;

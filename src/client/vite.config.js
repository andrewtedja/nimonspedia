import { defineConfig } from "vite";
import { fileURLToPath } from "url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
	plugins: [react(), tailwindcss()],
	server: {
		host: true,
		port: 5173,
		strictPort: true,
		watch: {
			usePolling: true,
		},
		hmr: {
			clientPort: 5173,
		},
		proxy: {
			"/api/node": {
				target: "http://node:3000",
				changeOrigin: true,
				rewrite: (path) => path.replace(/^\/api\/node/, ""),
			},
		},
	},
	resolve: {
		alias: {
			"@": fileURLToPath(new URL("./src", import.meta.url)),
		},
	},
	build: {
		assetsDir: "react_assets",
	},
});

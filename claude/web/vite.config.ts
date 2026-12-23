import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin, type PreviewServer, type ViteDevServer } from "vite";

const currentDir = dirname(fileURLToPath(import.meta.url));

// The runtime config (apiBaseUrl) lives in usr/web/public/config.json -- it is
// hand-edited, gitignored, and shared with the generated client, so it is the
// single source of truth for which API to talk to.
//
// Without this plugin a request for /config.json falls through to Vite's SPA
// fallback, which answers with index.html and a 200. The app then either
// throws a JSON parse error or, worse, silently drops back to a default base
// URL and looks "offline" while the API is running perfectly well. Serving the
// real file for both dev and preview is what keeps that from happening. The
// generated client's vite.config.ts does the same thing for the same reason.
function serveUsrConfigPlugin(): Plugin {
  const configPath = resolve(currentDir, "../../usr/web/public/config.json");

  function middleware(
    req: { url?: string },
    res: {
      setHeader: (name: string, value: string) => void;
      end: (chunk?: unknown) => void;
      statusCode?: number;
    },
    next: () => void,
  ) {
    if (req.url?.split("?")[0] === "/config.json") {
      try {
        const body = readFileSync(configPath);
        res.setHeader("Content-Type", "application/json");
        res.setHeader("Cache-Control", "no-store");
        res.end(body);
        return;
      } catch {
        // No config.json yet: answer with an explicit, parseable 404 rather
        // than letting the SPA fallback hand back HTML.
        res.statusCode = 404;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ error: `config.json not found at ${configPath}` }));
        return;
      }
    }
    next();
  }

  return {
    name: "serve-usr-config",
    configureServer(server: ViteDevServer) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server: PreviewServer) {
      server.middlewares.use(middleware);
    },
  };
}

// Port 5064 -- deliberately one above the generated client's 5063 so both
// front ends can run side by side for comparison.
export default defineConfig({
  plugins: [react(), serveUsrConfigPlugin()],
  server: {
    port: 5064,
    strictPort: true,
  },
  preview: {
    port: 5064,
    strictPort: true,
  },
});

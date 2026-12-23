// Verifies the client actually talks to a REST backend, and that each failure
// mode produces an accurate, actionable message instead of a silent fallback.
//
// loadConfig() memoises its promise for the life of the process, so each
// scenario runs as its own process, selected by SCENARIO=<name>.
//   live        config.json points at a running API   -> expect mode "live"
//   spa-html    no config.json; dev server returns HTML (the original bug)
//   wrong-port  config.json points at a dead port
//   unseeded    API is up but returns empty tables
import { JSDOM } from "jsdom";

const SCENARIO = process.env.SCENARIO ?? "live";
const API = process.env.API_URL ?? "http://localhost:5200";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost:5064/",
  pretendToBeVisual: true,
});
const g = globalThis as unknown as Record<string, unknown>;
g.IS_REACT_ACT_ENVIRONMENT = true;
g.window = dom.window;
g.document = dom.window.document;
Object.defineProperty(g, "navigator", { value: dom.window.navigator, configurable: true });
g.HTMLElement = dom.window.HTMLElement;
g.requestAnimationFrame = (cb: FrameRequestCallback) =>
  setTimeout(() => cb(0), 0) as unknown as number;
dom.window.matchMedia = (() => ({
  matches: false,
  addEventListener() {},
  removeEventListener() {},
})) as never;
g.EventSource = class {
  addEventListener() {}
  removeEventListener() {}
  close() {}
};

const CONFIG: Record<string, string | null> = {
  live: JSON.stringify({ apiBaseUrl: API }),
  unseeded: JSON.stringify({ apiBaseUrl: API }),
  "wrong-port": JSON.stringify({ apiBaseUrl: "http://localhost:5999" }),
  "spa-html": null,
};

const realFetch = globalThis.fetch;
g.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(
    typeof input === "string" ? input : input instanceof URL ? input.href : input.url,
  );
  if (url.endsWith("/config.json")) {
    const body = CONFIG[SCENARIO];
    if (body === null) {
      // Exactly what a Vite dev server without the serve-usr-config plugin
      // does: SPA fallback, HTML body, status 200.
      return Promise.resolve(
        new Response("<!doctype html><html><body></body></html>", {
          status: 200,
          headers: { "Content-Type": "text/html" },
        }),
      );
    }
    return Promise.resolve(
      new Response(body, { status: 200, headers: { "Content-Type": "application/json" } }),
    );
  }
  if (SCENARIO === "unseeded" && url.includes("/api/")) {
    return Promise.resolve(
      new Response("[]", { status: 200, headers: { "Content-Type": "application/json" } }),
    );
  }
  return realFetch(input as RequestInfo, init);
};

const { createRoot } = await import("react-dom/client");
const { act } = await import("react");
const { MemoryRouter } = await import("react-router-dom");
const { StoreProvider, useStore } = await import("../data/store");

let captured = { mode: "", reason: null as string | null, projects: 0, sample: "" };
function Probe() {
  const { mode, offlineReason, data } = useStore();
  captured = {
    mode,
    reason: offlineReason,
    projects: data.project.length,
    sample: data.project[0]?.name ?? "",
  };
  return null;
}

const container = dom.window.document.createElement("div");
const root = createRoot(container);
await act(async () => {
  root.render(
    <MemoryRouter>
      <StoreProvider>
        <Probe />
      </StoreProvider>
    </MemoryRouter>,
  );
});
await act(async () => {
  await new Promise((r) => setTimeout(r, 800));
});

let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`  ${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : `  -> ${detail}`}`);
  if (!ok) failed += 1;
}

console.log(`[${SCENARIO}] mode=${captured.mode} projects=${captured.projects} first="${captured.sample}"`);
if (captured.reason) console.log(`[${SCENARIO}] reason: ${captured.reason}`);

const reason = captured.reason ?? "";
switch (SCENARIO) {
  case "live":
    check("mode is live", captured.mode === "live", captured.mode);
    check("rows came from the server", captured.sample.startsWith("[LIVE]"), captured.sample);
    check("no offline reason", captured.reason === null, reason);
    break;
  case "spa-html":
    check("does not crash on HTML config", captured.mode !== "loading", captured.mode);
    check("still renders data", captured.projects > 0, String(captured.projects));
    break;
  case "wrong-port":
    check("falls back to offline", captured.mode === "offline", captured.mode);
    check("names the unreachable URL", reason.includes("5999"), reason);
    check("suggests a remedy", /bin\/api\.sh|config\.json/.test(reason), reason);
    check("app still usable", captured.projects > 0, String(captured.projects));
    break;
  case "unseeded":
    check("falls back to offline", captured.mode === "offline", captured.mode);
    check("says it connected but found nothing", /returned no projects/.test(reason), reason);
    check("names the seeding script", reason.includes("import_data.sh"), reason);
    break;
}

await act(async () => root.unmount());
console.log(failed === 0 ? `[${SCENARIO}] OK` : `[${SCENARIO}] ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);

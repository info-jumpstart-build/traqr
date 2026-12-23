// Mounts every route in a real DOM (jsdom) to catch runtime errors that the
// type checker and the bundler cannot see: bad hook order, undefined reads
// during render, broken selectors against the seed data.
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", {
  url: "http://localhost:5064/",
  pretendToBeVisual: true,
});

const g = globalThis as unknown as Record<string, unknown>;
g.IS_REACT_ACT_ENVIRONMENT = true;
g.window = dom.window;
g.document = dom.window.document;
Object.defineProperty(g, "navigator", { value: dom.window.navigator, configurable: true });
g.HTMLElement = dom.window.HTMLElement;
g.Node = dom.window.Node;
g.Event = dom.window.Event;
g.KeyboardEvent = dom.window.KeyboardEvent;
g.MouseEvent = dom.window.MouseEvent;
g.getComputedStyle = dom.window.getComputedStyle;
// jsdom ships no matchMedia; the app guards against this but stub it anyway
// so the smoke run exercises the normal browser path.
dom.window.matchMedia = ((q: string) => ({
  matches: false,
  media: q,
  onchange: null,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
  dispatchEvent: () => false,
})) as unknown as typeof dom.window.matchMedia;
g.requestAnimationFrame = (cb: FrameRequestCallback) => setTimeout(() => cb(0), 0) as unknown as number;
g.cancelAnimationFrame = (id: number) => clearTimeout(id);
// The app probes /config.json then the API; make both fail so it takes the
// offline path and renders the bundled sample data.
g.fetch = () => Promise.reject(new Error("offline smoke test"));
g.EventSource = class {
  addEventListener() {}
  removeEventListener() {}
  close() {}
};

const { createRoot } = await import("react-dom/client");
const { act } = await import("react");
const { MemoryRouter, Route, Routes } = await import("react-router-dom");
const { AppShell } = await import("../app/AppShell");
const { ProjectProvider } = await import("../app/project");
const { ThemeProvider } = await import("../app/theme");
const { StoreProvider } = await import("../data/store");
const { AdminPage } = await import("../pages/Admin");
const { BacklogPage } = await import("../pages/Backlog");
const { BoardPage } = await import("../pages/Board");
const { DashboardPage } = await import("../pages/Dashboard");
const { RoadmapPage } = await import("../pages/Roadmap");
const { TaskDetailPage } = await import("../pages/TaskDetail");

const ROUTES = ["/", "/board", "/backlog", "/roadmap", "/task/101", "/task/114", "/admin/member", "/admin/epic", "/admin/label"];

const errors: string[] = [];
const originalError = console.error;
console.error = (...args: unknown[]) => {
  errors.push(args.map(String).join(" "));
  originalError(...args);
};

let failures = 0;

for (const route of ROUTES) {
  const container = dom.window.document.createElement("div");
  dom.window.document.body.appendChild(container);
  const before = errors.length;

  try {
    const root = createRoot(container);
    await act(async () => {
      root.render(
        <ThemeProvider>
          <StoreProvider>
            <ProjectProvider>
              <MemoryRouter initialEntries={[route]}>
                <Routes>
                  <Route element={<AppShell />}>
                    <Route index element={<DashboardPage />} />
                    <Route path="board" element={<BoardPage />} />
                    <Route path="backlog" element={<BacklogPage />} />
                    <Route path="roadmap" element={<RoadmapPage />} />
                    <Route path="task/:taskId" element={<TaskDetailPage />} />
                    <Route path="admin/:table" element={<AdminPage />} />
                  </Route>
                </Routes>
              </MemoryRouter>
            </ProjectProvider>
          </StoreProvider>
        </ThemeProvider>,
      );
    });
    // Let the offline fallback settle.
    await act(async () => {
      await new Promise((r) => setTimeout(r, 30));
    });

    const text = container.textContent ?? "";
    const newErrors = errors.slice(before).filter((e) => !e.includes("not wrapped in act") && !e.includes("not configured to support act"));

    if (container.innerHTML.length < 400) {
      throw new Error(`rendered almost nothing (${container.innerHTML.length} chars)`);
    }
    if (newErrors.length > 0) {
      throw new Error(`console.error during render: ${newErrors[0].slice(0, 160)}`);
    }
    console.log(`PASS ${route.padEnd(16)} ${container.innerHTML.length} chars | "${text.slice(0, 52).replace(/\s+/g, " ")}…"`);
    await act(async () => root.unmount());
  } catch (err) {
    failures += 1;
    console.log(`FAIL ${route}: ${err instanceof Error ? err.message : String(err)}`);
  }
}

console.log(failures === 0 ? "\nAll routes mounted cleanly." : `\n${failures} route(s) failed.`);
process.exit(failures === 0 ? 0 : 1);

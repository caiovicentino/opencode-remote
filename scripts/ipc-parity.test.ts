/**
 * P2-357: the desktop shell's IPC surface is one contract split across two
 * files. main.ts registers `ipcMain.handle` / `ipcMain.on` and pushes with
 * `webContents.send`; preload.ts calls `ipcRenderer.invoke` / `.send` and
 * listens with `.on`. Nothing imported them together, so a channel renamed on
 * only one side stayed green until runtime (a hung promise or "No handler
 * registered for …"). This suite reads both REAL sources, extracts the literal
 * channel names and fails with the exact difference when:
 *   - preload invokes a channel main never handles (or vice versa);
 *   - preload sends a channel main never listens to (or vice versa);
 *   - main pushes a channel preload never listens to (or vice versa);
 *   - the same channel is registered in two `ipcMain.handle` calls.
 *
 * Extraction is fail-closed: zero channels on ANY side is a failure, never an
 * empty green run. The in-memory fixtures below pin each failure message, so
 * a broken regex or a silently skipped comparison is caught too.
 *
 * Run: npx tsx scripts/ipc-parity.test.ts
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "OK  " : "FAIL"} ${name}`);
  if (!ok) {
    failures++;
    if (detail) console.error("  ", detail);
  }
}

/** A channel that intentionally exists on one side only. */
export interface IpcException {
  /** Literal channel name as written in the source. */
  channel: string;
  /** Why the one-sided channel is legitimate (one short sentence). */
  why: string;
}

/**
 * Legitimate one-sided channels. There are none today: the six sets pair up
 * exactly (invoke/handle, send/on, push/listen). A hermetic-only hatch, if one
 * ever appears, gets one line here with its reason — never a widened regex.
 */
const IPC_EXCEPTIONS: readonly IpcException[] = [];

export interface IpcChannels {
  /** `ipcMain.handle("…")` in apps/desktop/src/main.ts */
  mainHandle: string[];
  /** `ipcMain.on("…")` in apps/desktop/src/main.ts */
  mainOn: string[];
  /** `webContents.send("…")` in apps/desktop/src/main.ts */
  mainPush: string[];
  /** `ipcRenderer.invoke("…")` in apps/desktop/src/preload.ts */
  preloadInvoke: string[];
  /** `ipcRenderer.send("…")` in apps/desktop/src/preload.ts */
  preloadSend: string[];
  /** `ipcRenderer.on("…")` in apps/desktop/src/preload.ts */
  preloadListen: string[];
}

const CALLS: ReadonlyArray<readonly [keyof IpcChannels, string, string]> = [
  ["mainHandle", "main", "ipcMain.handle"],
  ["mainOn", "main", "ipcMain.on"],
  ["mainPush", "main", "webContents.send"],
  ["preloadInvoke", "preload", "ipcRenderer.invoke"],
  ["preloadSend", "preload", "ipcRenderer.send"],
  ["preloadListen", "preload", "ipcRenderer.on"],
];

const SOURCE_LABEL: Readonly<Record<string, string>> = {
  main: "apps/desktop/src/main.ts",
  preload: "apps/desktop/src/preload.ts",
};

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** `<api>(<quote>channel<same quote>` — whitespace allowed around the call. */
function callPattern(api: string): RegExp {
  const body = api.split(".").map(escapeRegExp).join("\\s*\\.\\s*");
  return new RegExp(`${body}\\s*\\(\\s*(["'\`])([^"'\`\\r\\n]+)\\1`, "g");
}

/** Every literal channel passed to one call, in source order (duplicates kept). */
export function extractChannels(source: string, api: string): string[] {
  const out: string[] = [];
  for (const match of source.matchAll(callPattern(api))) out.push(match[2]!);
  return out;
}

export function extractIpcChannels(mainSource: string, preloadSource: string): IpcChannels {
  const sourceOf = (side: string): string => (side === "main" ? mainSource : preloadSource);
  const channels = {} as IpcChannels;
  for (const [key, side, api] of CALLS) channels[key] = extractChannels(sourceOf(side), api);
  return channels;
}

function duplicates(channels: readonly string[]): string[] {
  const seen = new Set<string>();
  const twice = new Set<string>();
  for (const channel of channels) {
    if (seen.has(channel)) twice.add(channel);
    else seen.add(channel);
  }
  return [...twice].sort();
}

function oneSided(
  leftName: string,
  left: readonly string[],
  rightName: string,
  right: readonly string[],
  exempt: ReadonlySet<string>,
  message: (channel: string) => string,
): string[] {
  const rightSet = new Set(right);
  return [...new Set(left)]
    .filter((channel) => !rightSet.has(channel) && !exempt.has(channel))
    .sort()
    .map(message);
}

/**
 * Compare the six channel sets. `exceptions` defaults to the declared list;
 * fixtures inject their own so the allowance itself is pinned.
 */
export function analyzeIpcParity(
  mainSource: string,
  preloadSource: string,
  exceptions: readonly IpcException[] = IPC_EXCEPTIONS,
): { channels: IpcChannels; problems: string[] } {
  const channels = extractIpcChannels(mainSource, preloadSource);
  const problems: string[] = [];

  // Fail closed: an extractor that finds nothing must never read as "parity".
  for (const [key, side, api] of CALLS) {
    if (channels[key].length === 0) {
      problems.push(
        `ipc-parity: zero channels extracted from ${api} in ${SOURCE_LABEL[side]} — the call or the regex drifted; refusing to pass empty`,
      );
    }
  }

  for (const channel of duplicates(channels.mainHandle)) {
    problems.push(`ipc-parity: duplicate ipcMain.handle for "${channel}" — a channel can only be registered once`);
  }

  const exempt = new Set(exceptions.map((e) => e.channel));

  problems.push(
    ...oneSided(
      "preload",
      channels.preloadInvoke,
      "main",
      channels.mainHandle,
      exempt,
      (channel) => `ipc-parity: renderer invokes "${channel}" but main has no ipcMain.handle`,
    ),
    ...oneSided(
      "main",
      channels.mainHandle,
      "preload",
      channels.preloadInvoke,
      exempt,
      (channel) => `ipc-parity: main handles "${channel}" but preload never invokes it`,
    ),
    ...oneSided(
      "preload",
      channels.preloadSend,
      "main",
      channels.mainOn,
      exempt,
      (channel) => `ipc-parity: preload sends "${channel}" but main has no ipcMain.on`,
    ),
    ...oneSided(
      "main",
      channels.mainOn,
      "preload",
      channels.preloadSend,
      exempt,
      (channel) => `ipc-parity: main listens on "${channel}" but preload never sends it`,
    ),
    ...oneSided(
      "main",
      channels.mainPush,
      "preload",
      channels.preloadListen,
      exempt,
      (channel) => `ipc-parity: main pushes "${channel}" but preload never listens with ipcRenderer.on`,
    ),
    ...oneSided(
      "preload",
      channels.preloadListen,
      "main",
      channels.mainPush,
      exempt,
      (channel) => `ipc-parity: preload listens on "${channel}" but main never pushes it with webContents.send`,
    ),
  );

  return { channels, problems };
}

// --- fixtures: each failure class is provable in memory ---------------------
{
  const baseMain = [
    'ipcMain.handle("app:known", () => 1);',
    'ipcMain.on("ocr:known", () => {});',
    'win.webContents.send("ocr:event", 1);',
  ].join("\n");
  const basePreload = [
    'ipcRenderer.invoke("app:known");',
    'ipcRenderer.send("ocr:known");',
    'ipcRenderer.on("ocr:event", () => {});',
  ].join("\n");

  const report = (problems: string[]) => problems.join("\n");
  const withMain = (extra: string) => `${baseMain}\n${extra}`;
  const withPreload = (extra: string) => `${basePreload}\n${extra}`;

  const baseline = analyzeIpcParity(baseMain, basePreload);
  check("fixture: the paired baseline is clean", baseline.problems.length === 0, report(baseline.problems));

  const onlyPreload = analyzeIpcParity(baseMain, withPreload('ipcRenderer.invoke("app:ghost");'));
  check(
    "fixture: a channel only in preload names the missing handler",
    onlyPreload.problems.some((p) => p.includes('renderer invokes "app:ghost" but main has no ipcMain.handle')),
    report(onlyPreload.problems),
  );

  const onlyMain = analyzeIpcParity(withMain('ipcMain.handle("app:orphan", () => 1);'), basePreload);
  check(
    "fixture: a handler nobody invokes is named as unused",
    onlyMain.problems.some((p) => p.includes('main handles "app:orphan" but preload never invokes it')),
    report(onlyMain.problems),
  );

  const duplicate = analyzeIpcParity(withMain('ipcMain.handle("app:known", () => 2);'), basePreload);
  check(
    "fixture: a duplicated ipcMain.handle is rejected",
    duplicate.problems.some((p) => p.includes('duplicate ipcMain.handle for "app:known"')),
    report(duplicate.problems),
  );

  const emptyMain = analyzeIpcParity("const nothing = true;", basePreload);
  check(
    "fixture: an empty extraction fails closed instead of passing",
    emptyMain.problems.some((p) => p.includes("zero channels extracted from ipcMain.handle")),
    report(emptyMain.problems),
  );

  const pushOnlyMain = analyzeIpcParity(withMain('win.webContents.send("ocr:nowhere", 1);'), basePreload);
  check(
    "fixture: a push without a renderer listener is named",
    pushOnlyMain.problems.some((p) => p.includes('main pushes "ocr:nowhere" but preload never listens with ipcRenderer.on')),
    report(pushOnlyMain.problems),
  );

  const listenOnlyPreload = analyzeIpcParity(baseMain, withPreload('ipcRenderer.on("ocr:orphan", () => {});'));
  check(
    "fixture: a listener without a main push is named",
    listenOnlyPreload.problems.some((p) => p.includes('preload listens on "ocr:orphan" but main never pushes it with webContents.send')),
    report(listenOnlyPreload.problems),
  );

  const sendOnlyPreload = analyzeIpcParity(baseMain, withPreload('ipcRenderer.send("ocr:one-way", 1);'));
  check(
    "fixture: a send without an ipcMain.on is named",
    sendOnlyPreload.problems.some((p) => p.includes('preload sends "ocr:one-way" but main has no ipcMain.on')),
    report(sendOnlyPreload.problems),
  );

  const listenOnlyMain = analyzeIpcParity(withMain('ipcMain.on("ocr:unheard", () => {});'), basePreload);
  check(
    "fixture: an ipcMain.on nobody sends to is named",
    listenOnlyMain.problems.some((p) => p.includes('main listens on "ocr:unheard" but preload never sends it')),
    report(listenOnlyMain.problems),
  );

  const exempted = analyzeIpcParity(
    withMain('ipcMain.handle("app:hermetic", () => 1);'),
    basePreload,
    [{ channel: "app:hermetic", why: "fixture: pins that a declared exception is honored" }],
  );
  check("fixture: a declared exception silences its one-sided channel", exempted.problems.length === 0, report(exempted.problems));

  check(
    "fixture: extraction accepts single quotes and backticks too",
    extractChannels("ipcMain.handle('app:single'); ipcMain.handle(`app:template`);", "ipcMain.handle").join(",") === "app:single,app:template",
  );
}

// --- the real shell: both files must agree today ---------------------------
{
  const mainSource = readFileSync(join(import.meta.dirname, "..", "apps", "desktop", "src", "main.ts"), "utf8");
  const preloadSource = readFileSync(join(import.meta.dirname, "..", "apps", "desktop", "src", "preload.ts"), "utf8");
  const { channels, problems } = analyzeIpcParity(mainSource, preloadSource);
  check(
    "real shell: app/main.ts and app/preload.ts IPC channels match in all six sets",
    problems.length === 0,
    problems.join("\n"),
  );
  check(
    "real shell: extracted channel sets are non-empty (fail-closed guard)",
    CALLS.every(([key]) => channels[key].length > 0),
    CALLS.map(([key]) => `${key}=${channels[key].length}`).join(" "),
  );
}

if (failures > 0) {
  console.error(`\nipc-parity tests: ${failures} failure(s)`);
  process.exit(1);
}
console.log("\nipc-parity tests: all green");

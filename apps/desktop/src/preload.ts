import { contextBridge, ipcRenderer } from "electron";
import type { MicAccessVerdict } from "./micaccess";
import type { CameraAccessVerdict } from "./camaccess";
import type { ScreenAccessVerdict } from "./screenaccess";
import type { RelayProbeVerdict } from "./relayprobe";
import type { RelayRedialOutcome } from "./relaylink";

/** Result shape of the /api/browse proxy in apps/desktop/src/main.ts. */
export interface DaemonBrowseResponse {
  status: number;
  contentType: string;
  /** Base64 of the raw response body (JSON text or PNG bytes). */
  body: string;
}

/** P1-061: loopback WS credentials for the direct local transport. P1-070:
 * room + ecdhPub ride along so the renderer can derive the local pairing
 * (they come from the same 0600 state file — no new trust domain). */
export interface LocalLink {
  port: number;
  token: string;
  room?: string;
  ecdhPub?: string;
  /** P2-143: why this port was picked ("reused" | "preferred" | "fallback" |
   * "none"); absent before the one-shot port resolution ran. */
  portReason?: string;
}

/** P2-138: upstream (agent server / opencode) health detail from the daemon's
 * /api/health — the P2-135 classifier verdict, passed through verbatim.
 * reason/hint are static daemon strings and are rendered as text only.
 * P3-392: binaryFound rides along additively (null for legacy daemons). */
export interface DaemonUpstreamDetail {
  state: string;
  reason: string;
  hint: string;
  checkedAt: string | null;
  binaryFound?: boolean | null;
}

/** First-run pairing state pushed/pulled from the main process (P2-007). */
export interface PairingState {
  /** P1-070: "local" (auto-connected to the daemon on this machine, uri/qr
   * always null), "remote" (explicit QR ceremony) or undefined (legacy). */
  mode?: "local" | "remote";
  uri: string | null;
  qrDataUrl: string | null;
  devices: number;
  phonePaired: boolean;
  /** P2-017: sidecar gave up respawning — surfaced so the UI can warn. */
  daemonDown?: boolean;
  /** P1-053: adopted daemon lost, shell still probing (yellow banner). */
  reconnecting?: boolean;
  /** P1-053: failed probes since the loss was detected (banner counter). */
  reconnectAttempts?: number;
  /** P3-054: shell + live daemon versions and the mismatch verdict. */
  appVersion?: string | null;
  daemonVersion?: string | null;
  versionMismatch?: boolean;
  /** P2-138: upstream opencode health detail — optional and additive so a
   * legacy daemon (no field) still renders every existing surface. */
  opencode?: DaemonUpstreamDetail;
  /** P2-140: why the local daemon sidecar died — P2-140 classifier verdict
   * (kind port-busy | entry-missing | runtime-error | killed | unknown plus
   * static reason/hint), set only on the daemon-down states. Optional and
   * additive: absent before the first unintentional exit. */
  sidecarExit?: { kind: string; reason: string; hint: string };
  /** P2-324: wedged-daemon probe verdict (apps/desktop/src/sidecarwedge.ts) —
   * the shell's own sidecar child alive but not answering health probes.
   * Optional and additive: absent while the daemon answers. state is one of
   * observe | degraded | restart | give-up; message is a static pt-BR phrase
   * with no path, port, identifier or secret. Same tolerant shape as the
   * sidecarExit field above — no new channel, no new IPC. */
  sidecarWedge?: { state: string; message: string };
  /** P2-346: the ONE storage-write probe verdict of the app's data folder
   * (apps/desktop/src/storageprobe.ts), computed once at boot before the
   * sidecar starts. Optional and additive: absent means legacy shell — the
   * renderer treats it as unknown and renders nothing. state is one of ok |
   * no-permission | read-only | disk-full | unknown; message is a static
   * pt-BR phrase with no path, no user name and no raw errno text. */
  storage?: { state: string; message: string };
  /** P2-189: step one of the pairing journey — the address the phone opens,
   * derived from the relay address unless stored. Optional and additive so a
   * legacy shell payload still renders every existing surface. qrDataUrl is
   * null whenever reason is non-empty (no QR for a problem-bearing address). */
  webApp?: { url: string; origin: "stored" | "derived" | "unavailable"; reason: string; qrDataUrl: string | null };
  /** P2-193: the combined pair link — the app address with the pairing
   * credential moved into the URL fragment (never sent to any server).
   * Optional and additive; qrDataUrl is null whenever problems is non-empty
   * (no QR for a problem-bearing link — the two-QR fallback stays). */
  pairLink?: { url: string; qrDataUrl: string | null; problems: string[] };
  /** P2-197: how the last reach probe of the app address went (state ok |
   * unreachable | timeout | tls-error | dns-error | http-error | not-our-app
   * plus a static pt-BR message). Optional and additive: absent means the
   * probe has not run (or the shell is legacy) — an unknown state renders
   * nothing and never blocks pairing. */
  reach?: { state: string; message: string };
  /** P2-199: how the daemon↔relay link is doing (state connected | local |
   * dialing | refused | misconfigured | unknown plus a static pt-BR message).
   * Optional and additive: absent only when the health call itself failed or
   * the overlay cannot be needed (quiet local / already paired) — a 200
   * health answer without relay fields (legacy daemon) travels as the
   * unknown state instead, rendered as a discreet line that never blocks
   * pairing. */
  relayLink?: { state: string; message: string };
  /** P2-211: install-location verdict (state ok | dmg-volume | translocated |
   * downloads | unknown plus a static pt-BR message), computed once at boot.
   * Optional and additive: absent means legacy shell — the renderer treats it
   * as the unknown state and renders nothing. Never blocks pairing. */
  installLocation?: { state: string; message: string };
}

/** P2-187: the phone relay address resolution (Settings → "Relay do celular").
 * origin says where the effective address comes from; problems is empty for a
 * valid address and non-empty when the UI must show the error instead of a
 * pairing QR. Mirrors apps/desktop/src/relaysetting.ts. */
export interface RelaySetting {
  url: string;
  origin: "env" | "stored" | "default" | "stored-invalid";
  problems: string[];
}

/** Result of a write: ok=false carries the validation problems and nothing
 * was persisted; ok=true carries the new resolution (env still wins over a
 * saved value). */
export interface RelaySettingWriteResult extends RelaySetting {
  ok: boolean;
}

/** P2-189: the app address the phone opens (Settings → "Endereço do app").
 * origin says how the address was reached — "stored" (operator saved it),
 * "derived" (mapped from the relay address) or "unavailable" (no usable
 * address: show the reason, never a QR). Mirrors
 * apps/desktop/src/webappurl.ts. */
export interface WebAppSetting {
  url: string;
  origin: "stored" | "derived" | "unavailable";
  problems: string[];
}

/** Result of a write: ok=false carries the validation problems and nothing
 * was persisted; ok=true carries the new resolution. */
export interface WebAppSettingWriteResult extends WebAppSetting {
  ok: boolean;
}

/** P2-289: the machine-proxy owner choice (Settings → machine proxy). mode
 * is the stored choice (null = no choice yet — the machine environment
 * decides), origin says whether the ACTIVE boot mode came from the stored
 * choice or the machine environment, and reason is a short static phrase
 * with no address and no credential. Mirrors
 * apps/desktop/src/proxystore.ts. */
export interface ProxySetting {
  mode: "system" | "direct" | "fixed" | null;
  address: string | null;
  origin: "owner" | "environment";
  reason: string;
}

/** Result of a write: ok=false carries the module's static refusal reason
 * and nothing was persisted; the live session is never reconfigured — the
 * choice applies on the next app start. */
export interface ProxySettingWriteResult extends ProxySetting {
  ok: boolean;
}

contextBridge.exposeInMainWorld("ocrDesktop", {
  platform: process.platform,
  version: ipcRenderer.invoke("app:version"),
  // Boot pairing URI captured from the daemon sidecar's stdout (P0-003);
  // null when unavailable — the renderer then falls back to manual pairing.
  getPairUrl: (): Promise<string | null> => ipcRenderer.invoke("app:pairUrl"),
  approveClient: (pub: string): Promise<boolean> => ipcRenderer.invoke("app:approveClient", pub),
  // P2-011: browser pane — proxy GET/POST to the daemon's /api/browse routes.
  daemonBrowse: (req: { path: string; method?: string; body?: unknown }): Promise<DaemonBrowseResponse | null> =>
    ipcRenderer.invoke("app:daemonBrowse", req),
  // P2-048: Mission Control — narrow /api/pilot-* bridge (forensic reads +
  // takeover), same response shape as daemonBrowse.
  daemonApi: (req: { path: string; method?: string; body?: unknown }): Promise<DaemonBrowseResponse | null> =>
    ipcRenderer.invoke("app:daemonApi", req),
  // P2-007: first-run QR overlay — current snapshot plus change pushes.
  getPairingState: (): Promise<PairingState | null> => ipcRenderer.invoke("app:pairingState"),
  // P1-070: explicit remote-pairing opt-in/out (Settings action + overlay
  // dismiss). Main re-publishes the pairing state right away.
  setRemotePairing: (on: boolean): Promise<boolean> => ipcRenderer.invoke("app:setRemotePairing", on),
  // P1-053: banner button — manual daemon restart (same path as the tray).
  reconnectDaemon: (): Promise<boolean> => ipcRenderer.invoke("app:reconnectDaemon"),
  // P2-197: pairing overlay "test again" — re-runs the pairing tick, which
  // re-probes the app address; the next ocr:pairing-state push carries it.
  recheckWebApp: (): Promise<void> => ipcRenderer.invoke("app:recheckWebApp"),
  // P2-187: phone relay address — current resolution and the validated write
  // (null clears the stored setting; validation happens in the main process).
  getRelaySetting: (): Promise<RelaySetting> => ipcRenderer.invoke("app:relaySetting"),
  setRelayUrl: (url: string | null): Promise<RelaySettingWriteResult> =>
    ipcRenderer.invoke("app:setRelayUrl", url),
  // P2-328: relay card "Test connection" — one /healthz probe of the address
  // as typed (main decides; at most one probe in flight). No test-only hatch
  // under OCR_DESKTOP_SESSION: a hermetic session probes what it is given.
  testRelay: (url: string): Promise<RelayProbeVerdict> => ipcRenderer.invoke("app:relayTest", url),
  // P2-340: Settings relay card "Reconnect now" — one best-effort anticipation
  // of the daemon's relay redial, the SAME path the wake event uses
  // (app:redialRelay → nudgeRelayRedial). Resolves with the sanitized
  // closed-set verdict only; never a token, a URL or a port.
  redialRelay: (): Promise<RelayRedialOutcome> => ipcRenderer.invoke("app:redialRelay"),
  // P2-189: the app address the phone opens — same read + validated write
  // shape as the relay setting (null clears the stored override; validation
  // happens in the main process).
  getWebAppUrl: (): Promise<WebAppSetting> => ipcRenderer.invoke("app:webAppUrl"),
  setWebAppUrl: (url: string | null): Promise<WebAppSettingWriteResult> =>
    ipcRenderer.invoke("app:setWebAppUrl", url),
  // P2-289: machine proxy — current stored choice + validated write (the
  // main process refuses a credential-bearing, wrong-scheme or unparseable
  // address and returns the static reason instead).
  getProxySetting: (): Promise<ProxySetting> => ipcRenderer.invoke("app:proxySetting"),
  setProxyChoice: (choice: { mode: "system" | "direct" | "fixed"; address?: string }): Promise<ProxySettingWriteResult> =>
    ipcRenderer.invoke("app:saveProxyChoice", choice),
  // P2-312: microphone-permission verdict for the composer's error path —
  // read at request time (never cached at boot) through the same bridge as
  // the proxy setting above. Shape mirrors apps/desktop/src/micaccess.ts.
  getMicAccess: (): Promise<MicAccessVerdict> => ipcRenderer.invoke("app:micAccess"),
  // P2-319: camera-permission verdict for the scanner's unavailable state —
  // read at request time (never cached at boot) through the same bridge.
  // Shape mirrors apps/desktop/src/camaccess.ts.
  getCamAccess: (): Promise<CameraAccessVerdict> => ipcRenderer.invoke("app:camAccess"),
  // P3-404: screen-peek — verdict of the OS screen-capture permission, one
  // label-only entry per screen/window and a single-frame capture, all read
  // at request time (never cached at boot). Shape mirrors
  // apps/desktop/src/screenaccess.ts; captureScreen answers
  // { ok:false, verdict } when the OS refuses and a fixed synthetic frame in
  // hermetic sessions (never the operator's real screen).
  getScreenAccess: (): Promise<ScreenAccessVerdict> => ipcRenderer.invoke("app:screenAccess"),
  listScreens: (): Promise<{ id: string; name: string; type: "screen" | "window" }[]> =>
    ipcRenderer.invoke("app:listScreens"),
  captureScreen: (req: { sourceId?: string }): Promise<{
    ok: boolean;
    bytes?: Uint8Array;
    width?: number;
    height?: number;
    name?: string;
    verdict?: ScreenAccessVerdict;
    reason?: "no-sources" | "empty-frame";
  }> => ipcRenderer.invoke("app:captureScreen", req),
  // P3-053: dock unread badge — the web UI derives the count (lib/unread.ts)
  // and pushes it on every change; main maps it to app.setBadgeCount. The
  // getter exists so tests can verify the IPC round-trip via the harness.
  sendUnread: (n: number): void => ipcRenderer.send("ocr:unread", n),
  getUnreadBadge: (): Promise<number> => ipcRenderer.invoke("app:unreadBadge"),
  // P3-399: pending permission-ask count — the web UI publishes it so main
  // can decide the "agent asks approval" toast. One-way push on its OWN
  // channel; the unread channel above and the badge behavior are untouched.
  sendAsks: (n: number): void => ipcRenderer.send("ocr:asks", n),
  // P3-409: busy-session count — the web UI derives it (lib/busy.ts) and
  // pushes it on every change; main feeds the keep-awake verdict
  // (awakeplan.ts) with it. One-way push on its OWN channel; the unread and
  // asks channels above are untouched.
  sendBusy: (n: number): void => ipcRenderer.send("ocr:busy", n),
  // P2-276: the shell (menu bar + tray) follows the language chosen in the
  // app — one-way push, same pattern as sendUnread above. Main resolves it
  // through shelllang.ts (an invalid payload counts as no preference) and
  // rebuilds both OS surfaces on the change.
  sendLang: (lang: string): void => ipcRenderer.send("ocr:shell-lang", lang),
  // P2-356: the renderer's theme choice reaches the native shell through this
  // bridge — main sanitizes it (themesource.ts) and applies nativeTheme, so
  // the title bar, context menus and native dialogs follow Dark/Light. The
  // promise resolves with the sanitized value; nothing is stored in main
  // (localStorage stays the single source of truth).
  setThemeSource: (source: "dark" | "light" | "system"): Promise<"dark" | "light" | "system"> =>
    ipcRenderer.invoke("app:setThemeSource", source),
  // P1-050: Settings "Copy diagnostic" — support bundle (versions, daemon
  // state, desktop.log tail, crash-file names). Text only, no secrets.
  getDiagnostics: (): Promise<string> => ipcRenderer.invoke("app:diagnostics"),
  // P3-407: Settings "Save to file" — writes the SAME redacted bundle through
  // the native save dialog (hatch path in hermetic sessions). The result is
  // status-only: ok + the optional user-cancel flag; never a path.
  saveDiagnostics: (): Promise<{ ok: boolean; canceled?: boolean }> =>
    ipcRenderer.invoke("app:saveDiagnostics"),
  // P1-061: fresh loopback WS credentials (port + token) for the local direct
  // transport; null when the state file has no token yet (first health poll).
  getLocalLink: (): Promise<LocalLink | null> => ipcRenderer.invoke("app:localLink"),
  onPairingState: (cb: (state: PairingState | null) => void): (() => void) => {
    const listener = (_e: Electron.IpcRendererEvent, state: PairingState | null): void => cb(state);
    ipcRenderer.on("ocr:pairing-state", listener);
    return () => ipcRenderer.removeListener("ocr:pairing-state", listener);
  },
  // P3-014: opencode-remote:// pair link (already validated in main) — late
  // pull plus live push, mirroring the pairing-state channel above.
  getDeepLink: (): Promise<string | null> => ipcRenderer.invoke("app:deepLink"),
  onDeepLink: (cb: (uri: string) => void): (() => void) => {
    const listener = (_e: Electron.IpcRendererEvent, uri: string): void => cb(uri);
    ipcRenderer.on("ocr:deep-link", listener);
    return () => ipcRenderer.removeListener("ocr:deep-link", listener);
  },
  // P1-046: Go-menu accelerators (Cmd+T / Cmd+K / Cmd+1..5) — the main menu
  // pushes the action id; the renderer routes it through the view reducer.
  onMenuAction: (cb: (id: string) => void): (() => void) => {
    const listener = (_e: Electron.IpcRendererEvent, id: string): void => cb(id);
    ipcRenderer.on("ocr:menu-action", listener);
    return () => ipcRenderer.removeListener("ocr:menu-action", listener);
  },
});

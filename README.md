# OpenCode Remote

[🇧🇷 Português](README.pt-BR.md) | 🇬🇧 English

Control the [opencode](https://opencode.ai) agent on your machine from your
phone, from anywhere. **Your machine, your code, your keys** — nothing leaves
your hardware; the relay is a blind pipe that cannot read the traffic.

```
[PWA (phone)] ⇄ [Relay] ⇄ [Daemon] ⇄ [opencode serve]
   passkey+QR      blind       E2E          localhost
```

<p align="center">
  <a href="assets/demo.mp4"><img src="assets/demo-poster.jpg" width="300" alt="OpenCode Remote demo — tap to watch"></a>
</p>

## Why this exists

Claude Code, Codex and friends run your agent in *their* cloud. OpenCode
Remote runs it on **your** machine — full filesystem, real terminal, your
API keys, any model — and gives you a phone cockpit that is end-to-end
encrypted. The relay never sees plaintext, so even a hosted relay stays
private. That is the product: **local power, remote control, zero trust**.

## What you get

- **Full chat** with streaming, markdown, images and tool-activity history;
  the chat header shows the conversation's title (generic "session" while the
  session has no title yet) and carries quiet ghost action buttons (handoff,
  export, tool activity) matching the composer's icon chrome; a fresh
  conversation shows a welcome empty state
  with quick tips (audio, photo or text). Assistant replies paint straight
  onto the canvas — the bubble is reserved for your own messages. The view
  only auto-follows the
  newest message while you are already at the bottom — scroll up to read and
  a small ↓ pill appears to jump back to the tail; when the connection drops
  a slim banner with the reconnection attempt count replaces the old header dot.
  The model's reasoning streams into a collapsible "Thought for Xs" block —
  expanded while it thinks, collapsed as soon as the answer starts, click to
  re-open; a streaming caret marks the live tail. 
  Code blocks and long lines never clip at the right edge: text and URLs wrap,
  and wide code/diff blocks scroll horizontally inside their own block, so
  nothing ever leaves the viewport (chat, diff modal and artifact pane)
- **AutoMode** — the agent runs hands-free; every auto-approved action is
  audited and pushable. In AutoMode the chat shows no approval cards for
  auto-approved asks — just a passive badge. When the auto-approval itself
  fails (one quick retry, then a final failure), the ask never stalls
  silently: a red note appears above the composer and the ask surfaces as a
  normal actionable card for manual review. Asks that are already answered
  collapse into "resolved" lines, duplicates of the same request render once,
  and tapping a stale card says "Permission already resolved" instead of a
  raw 404. An ask the daemon never answers (asked before AutoMode was switched
  on, or while the daemon restarted) surfaces the same way after 10 s
  ("AutoMode hasn't answered"), and every reconnect re-reads the pending
  approvals and questions — an ask made while the phone slept is never
  invisible
- **Approval preview** — permission cards show the first lines of the
  command/patch being requested (from the permission event payload) before
  you Approve/Deny, so you always know what you're green-lighting
- **Interactive questions** — the model asks, you tap an option from the beach
- **Rewind** — go back to any point of the conversation *and* the code, one tap
- **In-conversation search (P2-281)** — find any message inside the open chat,
  not just the session titles: `Cmd+F` / `Ctrl+F` or the header magnifier opens
  a floating find bar with a position/total counter, `Enter`/`↑`/`↓` walk the
  matches and `Esc` closes. Matching ignores case and accents (the term is
  never read as regex), the active occurrence is scrolled to the center of the
  transcript and highlighted (inline marks on plain prose, an accent rail on
  markdown-heavy bubbles), and a term with no hits gets a calm "no matches"
  state. Search covers the messages already loaded in the view — page in older
  history to search deeper
- **Conversation search, server side (P3-400)** — the daemon answers
  `GET /__ocr/search?q=…` over the content of ALL conversations (titles and
  messages), not just the open one: matching ignores case and accents (the
  term is never read as regex), results come back recency-sorted, one hit per
  conversation with a short snippet around the occurrence. Hard caps — the 200
  most recent conversations, the 200 newest messages each, a 1.5 s budget —
  mark the answer `truncated` when hit, and an origin failure degrades to an
  empty truncated answer instead of an error. The conversation list and the
  `Cmd+K` palette consume it (next bullet)
- **Search inside conversations (eval-20)** — typing 2+ characters in the
  conversation search (desktop sidebar or phone list) adds an **In messages**
  section below the title matches: the conversations whose messages mention
  the term, each with a one-line snippet and the occurrence highlighted; the
  `Cmd+K` palette lists the same hits after its title matches. Opening a hit
  opens the conversation with the find bar already on the term (when the
  loaded messages contain it). Calm states only: a quiet "searching" line,
  one "Nothing found for “…”" line, a partial-scan note when the host capped
  the scan, a retryable error line, and a one-line notice when the computer
  runs a daemon older than the route
- **Keyboard shortcuts sheet (eval-20)** — `Cmd+/` (`Ctrl+/` on Windows and
  Linux) or `?` outside a text field opens the keyboard map; the palette rows
  show each action's keys and the palette has a **Keyboard shortcuts** action.
  One table (`apps/web/src/lib/shortcuts.ts`) feeds both and is pinned by test
  against the **Ir** menu accelerators
- **Copy message (P2-282)** — every chat bubble gets a copy action, so the
  phone (no right-click, no native context menu) can lift an answer — code
  included — out of the conversation. The action sits under each bubble: a
  44×44 touch target that is always visible on touch devices, revealed by
  hover or keyboard focus on pointer devices, with a calm two-second "copied"
  confirmation on the button itself. The copied text is the answer only —
  the model's reasoning and tool trails are stripped, code blocks keep their
  fences and language, and a bubble with nothing copyable offers no button at
  all. Copy failures surface in the same place as conversation errors
- **Context gauge** — when the model's context window is known, the chat
  header shows how full it is for that session (token totals from opencode,
  yellow from 70%, red from 85%), refreshed whenever the agent goes idle
- **Pinned recap** — a one-line strip under the composer shows where the
  conversation left off: the first sentence of the agent's last reply (or the
  session summary when the backend provides one)
- **Voice** — hold to talk, local whisper transcription, no cloud. Transcription
  is an **optional** host capability: when the machine has no whisper engine
  (or the engine's model file is missing) the mic button renders disabled with
  a short actionable sentence from the daemon instead of recording into a dead
  end — and the daemon serves the same verdict on
  `GET /__ocr/voice/stt-status` (`{ available, state, message }`, mirroring the
  tts-status route). Since P2-296 the same verdict also rides `GET /api/health`
  (`voiceState` / `voiceMessage` / `voiceCheckedAt`) and the
  `GET /__ocr/settings` channel the Settings screen reads — and since P2-297
  apps/web has the key: the Machine-state panel renders the voice row from
  that pair. Install
  it on the host with `./scripts/setup-whisper.sh`.
  `OCR_STT_BLOCK=1` on the daemon is a test hatch that forces the
  missing-binary verdict so the disabled-mic UI can be evidenced
  deterministically even on hosts that do have whisper installed
- **Answer by voice (P3-403)** — the camera-ask "Voz" loop turns one chat into
  a hands-free conversation: a per-session toggle in the composer makes every
  new agent reply speak itself on the DEVICE (Web Speech API — no daemon
  round-trip) and transcribed mic questions go straight into the session
  transcript instead of stopping at the input draft, so you can ask by voice
  and hear the answer while the camera flow is open. The toggle only appears
  when both sides can speak: the pairing handshake now carries `caps.tts`
  (the host's spoken-answer verdict, next to `caps.transcribe`) and the device
  must have a speech synthesizer — missing either, the toggle never shows and
  the previous global spoken-replies button stays. Because the first
  device-side utterance on iOS standalone is silently dropped outside a user
  gesture, every answer card also carries a play action that speaks it from a
  real tap. The daemon bounds the loop's cost with a per-session rate limit
  (20 transcription/spoken-brief requests per minute; over the budget answers
  with a calm "wait a few seconds" phrase instead of an error wall)
- **Mic denied guidance (desktop)** — when the OS refuses the microphone
  inside the desktop app, the composer no longer shows the old Safari/iOS
  sentence: the shell reports what the system actually says (never asked yet,
  denied in the system, or unreadable — fail-closed) with one calm pt-BR
  sentence, and — on macOS and Windows — an **Open system settings** action
  that opens the microphone privacy panel through the shell's external-link
  gate. The phone keeps the mobile-browser advice untouched
- **Screen-peek "View the machine's screen"** — the composer's monitor button
  opens the "Machine screen" card: one frame of the machine's display per
  explicit request (never streaming), with the capture timestamp, a Refresh
  action and **Ask about the screen**, which sends the frame through the
  normal attachment pipeline with your question as the message text. The
  capture always happens in the desktop shell — the TCC-responsible context,
  never the daemon — and the shell flashes a calm indicator whenever it
  captures; on multi-display machines the indicator lists the screens and
  windows to recapture from. When the OS refuses screen capture the card
  shows the actionable verdict sentence, and a request that goes unanswered
  (desktop app closed) times out with a labeled escape instead of spinning
- **Spoken replies** — the agent's answer can be read aloud by an optional
  host tool (edge-tts): since P2-298 the refusal is a short actionable pt-BR
  sentence from the same verdict the status route serves (no more raw English
  install instructions), the daemon finds the tool on Windows too (native
  `where` locator instead of a POSIX-only probe), and an install made after
  boot is picked up by the lazy re-probe. Since P2-300 the same verdict also
  rides `GET /api/health` (`ttsState` / `ttsMessage` / `ttsCheckedAt`) and the
  `GET /__ocr/settings` channel the Settings screen reads — and since P2-305
  apps/web has the key: the Machine-state panel renders the spoken-replies
  row from that pair (`ready` → ok, `missing-tool` → unavailable).
  `OCR_TTS_BLOCK=1` on the daemon is a test hatch that forces the
  missing-tool verdict for deterministic screenshots
- **Camera ask ("Olho")** — a camera button in the composer opens a live
  viewfinder sheet: the shutter stages the current frame locally (canvas →
  JPEG in memory, no upload), you type a question and press send — only then
  is each staged photo downscaled (≤1568px) and uploaded through the same
  chunked attachment pipeline as file images, so photo and text ride one
  message; the sheet stays open so a follow-up question never reopens the
  camera, and abandoning it transmits nothing. Nothing streams: the frame
  leaves the device only when you press send, and the sheet says so. The
  composer draft is never wiped by a camera question; sending with nothing
  typed makes the draft itself (text and attachments) the message — the
  sheet says so before you press send. The
  camera state machine reuses the pairing scanner's
  proven patterns (back camera first, iOS abort retry, dead-feed watchdog)
  and, inside the desktop shell, the same camera-permission verdict with the
  system-panel shortcut. If the model rejects images, the readable
  daemon/opencode error becomes a warning card suggesting a model switch
  (torch and camera flip appear when the device supports them)
- **Model readiness** — the composer warns before the first send when the
  machine hosting the daemon has no usable model configured (no provider
  credential, or credentials without models): a single calm line above the
  composer says what to do, derived from the same provider catalog the
  context gauge already fetches. The indicator describes the machine hosting
  the daemon and **never blocks sending** — the message can still go through
  if a model is reachable anyway. The same verdict is served on
  `GET /__ocr/model/status` (`{ available, state, message }`, mirroring the
  stt-status route). `OCR_MODEL_BLOCK=1` on the daemon is a test hatch that
  forces the no-provider verdict for deterministic screenshots. The verdict is
  no longer frozen at the last catalog fetch: the status route re-observes the
  provider catalog lazily while the verdict is not ready (at most once per
  `OCR_MODEL_READINESS_MIN_MS`, default 60000 ms, ceiling 3600000; invalid
  values fail the boot; `OCR_MODEL_READINESS_DISABLE=off` turns it off), so
  configuring a credential is picked up without restarting the daemon
- **opencode version readiness** — the Settings machine section warns when the
  opencode installed on the machine hosting the daemon is older than the
  minimum the daemon's API surface expects (`1.18.0`): a single calm line says
  the machine's agent server should be updated and restarted. The indicator
  describes the machine hosting the daemon — never the phone — is probed once
  at boot from the resolved binary, and **never blocks anything**: sending,
  voice and every control stay enabled even when the verdict is too-old, and
  ok/unknown verdicts stay silent. The same verdict rides
  `GET /api/health` (`opencode.versionState` / `opencode.versionMessage`) and
  `GET /__ocr/settings` (`opencodeVersion`). To update the machine, install the
  latest opencode (e.g. `curl -fsSL https://opencode.ai/install | bash` or
  `brew upgrade opencode`) and restart the daemon;
  `OCR_OPENCODE_OLD=1` on the daemon is a test hatch that forces the too-old
  verdict for deterministic screenshots
- **Disk-space readiness** — the Settings machine section warns when the
  volume hosting the daemon's state directory is running out of free space
  (the daemon writes artifacts, upload staging, the audit log and the state
  file there): a single calm line asks the machine's owner to free space
  before writes start failing mid-conversation. Two thresholds are watched,
  whichever is more severe wins: **warning** below 2 GB free or 10% of the
  volume free, **critical** below 500 MB free or 5% of the volume free. The
  indicator describes the machine hosting the daemon — never the phone — is
  read once at boot, then on the same cycle as the artifacts retention
  janitor, and since P2-347 also lazily at the upload surface itself (at most
  once per `OCR_READINESS_MIN_MS`, honoring the documented
  `OCR_READINESS_DISABLE` kill switch, with no new timer). Since P3-462 the
  chat composer consults the same verdict from the
  settings read it already performs (no new poll): with **critical** the
  attach button is disabled beside one short line under the composer (the
  machine's own phrase, verbatim, or the app's static line when the machine
  sent none); with **low** only a discreet warning renders, nothing is
  blocked; with **ok** or an unknown verdict the composer stays exactly what
  it was. Everything else — sending, voice, camera, every other control —
  keeps the P2-215 fail-open discipline: only attaching is gated. On the
  daemon side P2-347 adds the matching backstop: with **critical** a new
  upload is refused up front with HTTP 507 and the machine's own phrase
  instead of letting the write fail mid-file with a raw filesystem error —
  the phrase rides the 507 body and `GET /api/health`, while the phone's own
  upload-error line keeps its generic wording for now (a follow-up surfaces
  the phrase there); `ok`, `low` and an unknown verdict keep every route
  exactly as before. The
  same verdict rides `GET /api/health` (`diskState` / `diskMessage`, plus the
  additive `diskCheckedAt` instant of the last reading) and
  `GET /__ocr/settings` (`disk`). To free
  space on that machine, remove or archive large files (old session
  artifacts under `~/.opencode-remote/artifacts/` are trimmed automatically
  by the retention janitor); `OCR_DISK_FULL=1` on the daemon is a test hatch
  that forces the critical verdict for deterministic screenshots, and
  `OCR_DISK_OK=1` is the symmetric hatch forcing the ok verdict so hermetic
  tests exercise the healthy upload paths on a genuinely full host
- **Machine state panel** — Settings → **Machine state** gathers in one calm
  list every readiness verdict the machine itself reports, in eight lines:
  the remote relay link, the agent server and its version, disk space,
  document→PDF conversion, site browsing, voice transcription and spoken
  replies. Worst
  verdict first, one row per verdict with a severity marker and **the
  machine's own phrase, verbatim** — the app never rewrites it and never
  invents one. No line is pending a future channel (P2-297 wires the last
  four from the same settings read), verdicts the connected daemon does not
  report simply don't appear (calm empty state), and nothing in the panel
  ever blocks: it describes the machine hosting the daemon — never the phone
- **Files** — upload from the phone, preview anything, export a conversation
  as markdown with one tap; every file card has a ⧉ button that copies the
  file's full path (Clipboard API with an execCommand fallback)
- **Document → PDF conversion** — send a document (docx/doc/rtf/html/csv/xlsx/pptx)
  and the agent converts it locally: LibreOffice gives full fidelity and is
  discovered from PATH plus the default install paths (macOS app bundle,
  `C:\Program Files\LibreOffice\program\soffice.exe` on Windows); on macOS a
  native textutil+cupsfilter fallback covers doc/docx/rtf/html/csv without
  preserving formatting. The machine's readiness is announced by `GET /api/health`
  (`docConvertState` / `docConvertMessage` / `docConvertExts`, probed once at
  boot) and mirrored onto the `GET /__ocr/settings` channel the Settings
  screen already reads (P2-288) before you send anything; with no converter
  installed the tool answers
  with one short sentence asking for LibreOffice — never a raw English error —
  and the original file is never modified
- **Lazy capability revalidation (P2-250)** — the machine-capability verdicts
  (voice transcription, document→PDF conversion, opencode version) are still
  probed once at boot, but they are no longer frozen: right before the daemon
  answers "this machine can't do that" (a voice transcription refused, the
  health/settings read of the conversion, version or voice verdict) it
  re-probes the
  capability lazily, at most **once per minute per capability** — so
  installing LibreOffice or whisper, or updating opencode, is picked up
  without restarting the daemon. A verdict that already works is never
  re-probed (the happy path costs nothing), a probe in flight is never
  duplicated, and `GET /api/health` carries additive
  `docConvertCheckedAt` / `opencode.versionCheckedAt` instants so a screen
  can say when each capability was last checked. Set `OCR_READINESS_MIN_MS`
  to change the minimum interval (whole milliseconds, default 60000, ceiling
  3600000) or `OCR_READINESS_DISABLE=off` to turn revalidation off entirely
  (invalid values fail the boot, fail-closed)
- **Site-opening readiness (P2-284)** — the machine announces in
  `GET /api/health` (`browseState` / `browseMessage` / `browseCheckedAt`)
  whether it knows how to open sites, before you ask; the Settings
  **Machine state** panel renders that verdict as its red/amber/green
  "Web browsing" row from the `GET /__ocr/settings` channel the screen
  already reads (P2-287/P2-288) — and since P2-297 every panel line rides
  that same channel, so no line stays pending a future channel.
  Installing the
  Playwright browser is optional, and when it is missing the agent answers
  with one short pt-BR sentence instead of a raw English error
- **Handoff** — continue the exact session on your Mac (laptop icon in the
  chat header)
- **Live board** — every session's state at a glance: working, waiting for
  your approval, asked a question, done, errored; cards show relative
  last-activity time (`5m`, `2h`, `3d`); sessions are sorted by most recent
  activity first. The listing itself is a bounded operation: a dropped
  request retries once silently (a few seconds) before the calm error card
  with its Retry button shows up — no minute-long skeleton limbo
- **Demoted mobile chrome (P2-108)** — below the desktop breakpoint the shell
  header reads as a muted uppercase overline (the "Conversas" line between the
  drawer and new-chat buttons), matching the wizard's step indicator instead
  of a full-size page title
- **Back lands on the board (P3-374)** — on the phone layout, leaving a
  conversation with the back arrow always shows the conversations list (even
  when the chat was opened by a deep link, which replaces the navigation
  history); the home stays the app's default surface and one more back arrow
  from the list returns to it
- **Session filters** — chips above the search (All / With badge / No badge)
  narrow the board to sessions with or without an unread badge
- **Fast session switching (P1-064)** — opening a conversation fetches only
  the last 50 messages (paged by the daemon with `?limit&before`, sized in
  exact bytes — huge tool outputs are clipped — to stay under the relay's
  frame limit); older history loads on demand via
  "Load older messages" or by scrolling to the top. The last 3 visited
  conversations stay cached in memory, so switching back repaints instantly
  (a background refetch still refreshes the tail), and a timed-out history
  fetch shows an error with a Retry button instead of an eternal skeleton.
  Sessions titled like the autonomous pilot's tasks (`P3-123 …`) collapse
  into a "Pilot sessions" group at the end of the board. The match is by
  task id anywhere in the title (the heuristic cannot tell agent naming
  intent from yours), so one of your own conversations that mentions e.g.
  `P2-049` in its title is grouped as well — rename it to bring it back
- **Per-conversation drafts (P1-088)** — the composer keeps one draft per
  conversation: switch sessions mid-typing and each chat holds its own text;
  sending clears only the conversation you sent from
- **Paste to attach (P2-277)** — pasting into the composer attaches a copied
  screenshot, image or file directly (up to 4 items per paste, 25 MB each);
  pasting text keeps pasting text
- **Drag a file anywhere (P3-398)** — dropping files from the Finder works on
  every surface, not only inside a chat: on the home the drop creates a new
  conversation with the file already attached, and at the first-boot gate the
  drop answers with the calm pair-first warning instead of doing nothing (up
  to 4 files per drop, with a clear line when the drop carried none or too
  many); a drag in progress highlights the whole window
- **Complete composer (P3-086)** — the chat input is one raised card: a "+"
  button attaches files with an inline preview chip (thumbnail, name, one-tap
  remove), a mic button sits next to it (functional placeholder — disabled,
  with an explanatory tooltip, until the daemon reports transcription
  capability; since P2-201 the tooltip and the quiet line under the composer
  carry the daemon's actionable verdict phrase — missing engine vs missing
  model — and an unknown verdict keeps the mic usable, failing open on
  purpose), an inline **agent · model** dropdown replaces the old header
  select and the full-width model list, the textarea auto-grows up to ~6 lines
  and then scrolls internally, Enter sends / Shift+Enter breaks the line.
  Since P3-462 the "+" attach button also follows the machine's disk verdict
  (disabled only while the volume hosting the daemon is critical — see the
  Disk-space readiness bullet; every other state keeps it exactly as before)
- **Routines** — real cron: daily, specific weekdays, or interval loop; a run
  stuck in flight (daemon restarted mid-execution, lost session event) is
  released automatically after a 2 h run lease (`OCR_RUN_LEASE_MS`, `off` to
  disable) and the routine fires again at its next scheduled time; the
  routines file is written atomically (the same tmp+rename write, created
  0600, that protects the daemon state file) and an illegible or unreadable
  file is never overwritten — the daemon keeps going with an empty list
  while the original bytes land in a `routines.json.<timestamp>.quarantine`
  copy beside it, staying in place untouched until that move can happen; a
  fire only happens within a 30-minute window after the scheduled time (a
  routine created after its time is marked done for today instead of firing
  immediately) and fire failures retry at most 3 times per day before the day
  closes with an error state, while interval mode keeps its own pacing by
  design; every trigger also leaves exactly one record in a per-routine
  execution history (`GET /__ocr/routines` returns it beside `lastRun`) —
  start instant, duration, `completed`/`failed`/`skipped` and the created
  session id, newest first and capped at the 30 most recent records, so a
  routine that has been failing every day is finally visible; the record
  never carries the prompt, an agent reply, an error text, a path or any
  other user data, and a malformed record is discarded alone at load without
  ever dropping the routine; the Settings screen renders that history as a
  calm collapsible per routine — the ten most recent runs with relative time,
  translated outcome and duration, plus a short empty-state phrase when
  there are no records
- **Secure by construction** — passkey (WebAuthn) gate, ECDH P-256 + AES-256-GCM,
  replay protection, device allowlist, audit log, biometric unlock
- **Distinguishable devices** — every pairing gets a stable, personal-data-free
  label (`Telefone 1`, `Telefone 2`, …) instead of the old hardcoded `first`, and
  the Settings device list shows an approximate last-seen stamp (`last seen 5m`,
  or `never seen` for entries that predate the field) next to the key prefix —
  so a lost phone can be revoked without guessing between public-key prefixes.
  The stamp is throttled to one `daemon.json` write per device per hour
  (`DEVICE_TOUCH_INTERVAL_MS`): deliberately coarse, never per frame, and it
  never changes admission decisions. Each entry also carries a derived
  staleness verdict (`ativo`, `ocioso`, `dormente`, `nunca visto`, with a short
  pt-BR hint) computed read-only from those stamps — the product never revokes
  a device on its own; revocation stays an explicit owner action.
- **Bounded, redacted push (P2-272)** — at most **10 phones** hold a push
  subscription at once (a new phone past the ceiling is refused, never a silent
  eviction of a working one), and the push diagnostics screen shows only a
  short host-based label per endpoint, never the full address — a push endpoint
  is itself the credential to notify that phone. The subscriptions file is
  written atomically (same tmp+rename 0600 contract as the daemon state).
- **BYOM** — opencode supports any provider; pick the model per session
- **API + SDK** — drive sessions from code (`packages/sdk`)
- **Artifacts** — the agent writes documents (html, md, csv, pdf) to
  `~/.opencode-remote/artifacts/<sessionId>/`; the desktop app gains an
  **Artifacts pane** that lists and renders them in-app (sandboxed html,
  markdown/tables, inline PDF) and chat messages that mention an artifact get
  an attached card; on viewports ≥ 900 px wide, clicking the card opens the
  preview in a **side-by-side pane** next to the chat (draggable divider, chat
  stays visible and navigable — Claude/Codex style), while narrower screens
  keep the full-screen overlay; also listed programmatically via `GET /api/artifacts`.
  The listing comes newest-first and is capped at the **500 most recent**
  artifacts (`total`/`truncated` fields report the real count), so a long-lived
  install never pays a multi-megabyte payload per pane open over the E2E tunnel.
  The global Artifacts list groups by **conversation title** (the daemon resolves
  session ids against the opencode session list; unknown ids fall back to the raw
  id) and, on wide viewports, clicking a list item jumps back to Conversas with
  the preview in the side-by-side pane — no full-screen detour. An empty pane
  reads as designed (P3-414): a centered document glyph with a title and hint —
  the same composed empty state as the Browser pane — with a quiet sync line
  while the machine is offline.
  When the agent writes a new artifact the daemon emits a `session.artifact`
  event, and on the turn's next idle the desktop app opens the preview pane
  by itself — never overriding a manual pick, a pane the user closed, or an
  open Browser pane. Previews are capped at **5 MB**: larger artifacts show a
  clear "too large to preview" note instead of stalling the app (the daemon
  answers `413`; the header Save button is hidden because there are no bytes
  to save). The PDF preview runs in a sandboxed iframe (scripts/forms/popups
  blocked). Every session created by the daemon carries the artifacts
  protocol — it is
  injected into the agent's system prompt even in workspaces without an
  `AGENTS.md` (a workspace AGENTS.md that already documents the protocol
  suppresses the injection; sessions created directly in the opencode CLI/TUI
  are not touched). The injected-session registry lives in memory: sessions
  created before a daemon restart are not re-injected after it — only
  sessions created from the fresh daemon are
- **Artifact retention** — the artifacts folder is bounded by a janitor so a
  long-lived install never silently fills the disk: a daemon sweep (once at
  boot, then every **6 h**) deletes whole session dirs under
  `~/.opencode-remote/artifacts/` that are older than **30 days**, oldest
  first, until the folder fits within **1 GB** total. The **48 h** grace
  period keeps freshly written artifacts safe no matter what, and the **3
  most recently modified** session dirs are always preserved even when every
  ceiling is blown. Only the artifacts root is ever touched by this janitor —
  `clips/` and every other state dir are never scanned or deleted (`uploads/`
  has its own retention janitor, next bullet). Set `OCR_ARTIFACT_RETENTION=off` in the daemon
  environment to disable the janitor entirely (default: on). Each sweep logs
  one line with the deleted count and bytes and bumps the
  `ocr_artifact_retention_deleted_total` metric
- **Uploads retention** — `~/.opencode-remote/uploads/` (videos and documents
  sent from the phone, plus files generated for download) is bounded by the
  same janitor sweep and cadence (once at boot, then every **6 h**): files
  older than **30 days** are deleted and, oldest first, enough of the rest
  goes to keep the folder within **2 GB**. Files written in the last **24 h**
  are never touched and the **5 most recently modified** files always
  survive, even when every ceiling is blown — and anything deleted here still
  exists on the phone that sent it. Only the uploads root is scanned (flat
  regular files; subdirectories, hidden files and symlinks are ignored). Each
  sweep logs one line with the deleted count and bytes (never file names) and
  bumps the `ocr_upload_retention_deleted_total` metric. Set
  `OCR_UPLOAD_RETENTION=off` in the daemon environment to disable it entirely
  (default: on); the ceilings are overridable via
  `OCR_UPLOAD_RETENTION_GRACE_HOURS`, `OCR_UPLOAD_RETENTION_MAX_AGE_DAYS`,
  `OCR_UPLOAD_RETENTION_MAX_BYTES` and `OCR_UPLOAD_RETENTION_MIN_FILES`
  (invalid values fail the boot, fail-closed)
- **Clips retention** — `~/.opencode-remote/clips/` (the rendered social clips
  plus the extracted transcription audio, the heaviest files the product
  produces) is bounded by the same janitor sweep and cadence (once at boot,
  then every **6 h**): the decision unit is the **group** — one folder per
  source video, or one loose work file at the root — deleted whole, never by
  halves. Groups older than **30 days** go and, oldest first, enough of the
  rest goes to keep the folder within **4 GB**. Groups modified in the last
  **24 h** are never touched and the **3 most recently modified** groups
  always survive, even when every ceiling is blown. Only the clips root is
  scanned (immediate children; symlinks are never followed and the uploads,
  artifacts and every other state dir stay out of reach). Each sweep logs one
  line with the deleted count and bytes (never file or folder names — those
  come from your video titles) and bumps the
  `ocr_clip_retention_deleted_total` metric. Set `OCR_CLIP_RETENTION=off` in
  the daemon environment to disable it entirely (default: on); the ceilings
  are overridable via `OCR_CLIP_RETENTION_GRACE_HOURS`,
  `OCR_CLIP_RETENTION_MAX_AGE_DAYS`, `OCR_CLIP_RETENTION_MAX_BYTES` and
  `OCR_CLIP_RETENTION_MIN_GROUPS` (invalid values fail the boot, fail-closed)
- **Desktop shell (early)** — Electron app wrapping the same UI, with tray and native menu;
  includes a **Browser pane**: in the desktop shell it renders a real sandboxed Electron
  `<webview>` (scroll, click and edit work like in a browser; `contextIsolation`/`sandbox` on,
  `nodeIntegration` off, popups off), with an editable URL bar, reload and a maximize toggle
  (~80% width). The webview guest always fills the whole pane — including after the maximize
  toggle or a window resize — instead of painting in a top strip (P2-092). The pane's first
  paint is a designed new-tab empty state (P3-379): nothing loads until you type an address
  or a preview event arrives — it never auto-navigates to a host service (the old default URL
  silently reached the machine's daemon dashboard from unpaired boots). Behind the unpaired
  gate the empty hint defers the chat path (P3-446): "After pairing, you can also open a
  preview from the chat" instead of pointing at Conversas — the pane that needs pairing. The
  URL bar's action button reads the moment (P3-416): before any page exists it draws the
  shared SVG Go arrow (P3-452) — navigating to the typed address, inert while the bar is
  empty — and swaps to the shared SVG reload icon only once a page is loaded (the old bar
  showed a reload that did nothing on the empty pane). While empty the bar shows only a
  generic `https://…` placeholder (P3-448) — never a concrete URL that reads as already
  typed. The bar answers every typed address (P3-378): a schemeless host is completed the
  way a browser omnibox does — `localhost:5173` or `127.0.0.1:8080` load over http (dev
  servers), `example.com/docs` over https; a `file://` URL or a pasted local path is
  rejected with named feedback — the address bar flags red (its focus ring too) and a
  specific sentence explains the sandbox's http(s)-only rule and the way out (serve the
  folder over HTTP and open its localhost URL); any other scheme (`javascript:`, `data:`,
  `about:`, …) gets its own "only http(s) addresses" sentence. The sentence is announced to
  screen readers, the page already loaded stays put, and editing the address dissolves the
  verdict — a typed URL is never silently ignored. A download started
  in the pane follows the shell's one download policy — no native dialog, sanitized name,
  saved to the system Downloads folder or refused with a log line (P2-241). The Playwright
  screenshot mode (`/api/browse`) remains the fallback in the PWA
  and the reviewer-driving path (`tools/browse.mjs`)
- **Auto-preview** — when the agent mentions a `http(s)://localhost:<port>` / `127.0.0.1:<port>`
  URL in a reply, the daemon emits a synthetic `ocr.preview` event (deterministic URL parse,
  deduped per session for 10 minutes) and the desktop app opens the Browser pane side-by-side
  with the chat, pointed at that URL, with a back button to the chat. In the PWA the event is
  ignored (the machine's localhost is unreachable from the phone)
- **Mission Control** — navigable post-mortem of the pilot's autonomous runs in the desktop
  app: a card per agent task (goal, progress, effort, ETA) and a forensic timeline parsed
  from the real `pilot.log`/`events.jsonl` (decisions, reviewer verdicts, gate failures with
  output tails, deploys), post-deploy shots, a live dashboard shot and a one-click
  **Take over** (Terminal attached to the agent's opencode session); also served
  programmatically via `GET /api/pilot-forensic`
- **Consistent icon language** — every chrome icon (desktop nav rail, tab bar, chat header,
  artifact cards, status dots) is the same inline-SVG stroke set on top of CSS design tokens;
  every color literal lives in `apps/web/src/tokens.css` (dark + light theme), and
  Settings → Appearance accepts **System/Dark/Light** — System follows the OS
  `prefers-color-scheme` live, with no reload. Native form controls follow the theme too
  (P3-467): each theme block declares `color-scheme` (dark root, light override) and
  `index.html` ships the `color-scheme` meta, so select popups, checkboxes, date fields and
  autofill render in the active scheme instead of the browser's light default. The choice also
  reaches the desktop shell's native surfaces (P2-356): `applyTheme` pushes it through the preload
  bridge and `main.ts` applies `nativeTheme.themeSource`, so the Windows title bar, context menus
  and native dialogs follow Dark/Light instead of staying light over a dark UI
- **Bilingual UI + keyboard access** — every screen (pairing, chat composer, tool
  activity and diff dialogs) reads from one EN/pt-BR dictionary, dialogs close
  with Esc and trap focus, and the session board is fully reachable by keyboard.
  Connection screens follow one locale end-to-end: daemon-down/reconnecting
  banners, the QR scanner and the desktop home screen resolve their copy from
  the same dictionary as the actions next to them — no pt-BR/English mix on a
  single screen. The whole Settings screen is dictionary-driven too (P2-275):
  About, Caption style, Appearance, Push notifications, Share to agent, Skills,
  Scheduled routines and the Security log all translate, with a unit-test drift
  lock that fails when a literal English phrase is written back into the
  component. The Browser pane chrome is dictionary-driven as well (P3-382):
  its header reuses the rail's label verbatim ("Browser"/"Navegador"), and the
  Go button, loading/empty states, aria labels and error copy — including the
  screenshot fallback's raw throws — all localize, with the same drift lock
  guarding the pane (it is reachable from the unpaired first-boot gate).
  Mission Control's paired-world error line gets the same treatment (P3-381):
  internal throws like "daemon unreachable" or "HTTP 502" no longer paint raw
  English in red — they resolve to the same calm load-failed sentence the
  phone shows, through the shared error humanizer
- **Pairing gate with a map (P3-364)** — the unpaired screens (manual ceremony and the
  degraded first boot) carry a persistent card listing the app's panes — Conversations,
  Artifacts, Browser, Mission Control, Settings — each with a one-line description, so a
  first-time user sees what the product offers instead of a transient toast flashing the
  only explanation away. On the first-boot shell skeleton (P3-365) the card retitles to
  "Before pairing" — the rail beside it already opens the other panes, including Settings
  offline (P3-389) — and since P3-422 it condenses to a single quiet line ("Conversations
  needs pairing; the rest already opens beside it") so the rail is never listed twice on
  one screen. Since P3-413 the lock glyph belongs to the chat alone everywhere in the
  desktop shell: the ceremony and classic centered screens retitle to "Before pairing" and
  mark only Conversations as locked — the same shot had shown Mission Control open
  unpaired, so four padlocks understated real offline capability and nudged users to pair
  before it was needed. The phone (no shell, no offline panes) keeps the fully locked
  "After pairing" map. The shell's primary "+ New" CTA reads as disabled there — grayed
  chrome plus the same hint tooltip the rail's Conversations slot carries — instead of
  silently swallowing the first click (P3-380); since P3-442 the hint also shows as a
  visible caption directly under the CTA (a tooltip is invisible in a static view) and the
  disabled state dims only the label over the firm border, so the resting button reads as
  deliberately waiting rather than broken; since P3-430 the locked Conversations slot itself
  also drops the selected pill — the gate used to paint the home screen's chat fallback on
  the one disabled item, so it read as the open pane while its own tooltip said otherwise
- **Offline panes stay calm at the gate (P3-327)** — behind the first-boot gate shell the
  reachable panes read as expected empty worlds, not errors: Mission Control opens on the
  forensic view with its "no sessions recorded yet" copy (the dashboard and live-shot
  actions stay hidden — they need the daemon), and the artifact list shows its quiet empty
  state instead of the paired-world red "not paired" error; Mission Control's header also
  wraps to a second row at pane width instead of painting its view tabs over the title,
  and in the paired world it now fits its own controls at the desk pane's default
  1440x900 size (P3-376): compact pane-chrome pills (the Browser header's treatment),
  a natural flex basis on the title so the wrap fires before the title collapses to an
  ellipsis, and the dashboard tab renamed to the short "Dashboard" — "Dashboard ao
  vivo" duplicated the adjacent "Ao vivo" live-shot pill and pushed the row past the
  pane edge. P3-375: the calm artifact state now lives in the pane itself — any
  "not connected" load failure (first boot, machine switch) renders the muted empty
  copy plus a quiet "syncs on its own once the machine connects" hint, so the red
  "not paired — pair again" line is reserved for real failures on every mount.
  Since P3-444 Mission Control's zero-session state is that same composed empty
  world — radar glyph, "no sessions recorded yet" title, a hint about what fills
  it, and the mission card beneath (its state and clear action stay reachable) —
  replacing the old two-column grid whose divider painted a dead half-pane;
  the split forensic layout only returns once the first session card exists
- **Quiet chrome, one status surface** — the mobile sessions header reads as a
  0.72rem overline (machine name + connection dot) instead of a page title, the
  shell title included (P3-373: the build-5 token bump had briefly promoted it
  to the 0.95rem display step, past the demoted ≤14px contract — it now sits
  back on the `--font-size-xs` overline step), the
  badge filters fold into a menu attached to the search field (active filter
  marked with a dot on the funnel icon), the desktop empty state ends in a
  composer-styled "New conversation" action, and the daemon status is stated
  once: the shell's reconnecting/down strip replaces — never duplicates — the
  in-chat connection banner

## Quick Start (Mac → iPhone, ~5 min)

```bash
git clone https://github.com/caiovicentino/opencode-remote.git
cd opencode-remote && npm ci
opencode serve --port 4096    # if not already running
node cli.mjs setup --relay=wss://your-host.ts.net:8788
```

The wizard checks node/opencode/whisper/ffmpeg, builds the phone web app on
the first run (`apps/web/dist` — what the `com.ocr.pwa` origin serves),
installs launchd services with KeepAlive and prints the pairing QR with the
relay you passed. Point the camera at it from the PWA and you are in. The
relay address is dialed by the **phone**, so `setup` refuses an empty or
loopback one (`127.0.0.1`, `localhost`) instead of printing a QR that can never
pair. Install from this repository only: the name `opencode-remote` on the npm
registry belongs to an unrelated project.

The phone's PWA origin is the `com.ocr.pwa` launchd service — it serves the
built `apps/web/dist` statically on `127.0.0.1:5173` (P2-075), never a dev
server. The daemon watches `/healthz` and flags a dead origin on the
dashboard (red chip + `[pwa] origin` event).

### Keep the pairing on the iPhone: add to Home Screen (P2-220)

If the phone opens the app as a **regular Safari tab** (never installed to the
Home Screen), iOS may wipe that website's saved storage — including the
pairing key — after about a week of no use, and the only recovery would be
walking back to the Mac to scan another QR. To prevent that silent loss, the
app shows a **calm one-line hint** above the conversation list explaining how
to add it to the Home Screen (Share button → Add to Home Screen). The hint:

- appears **only on iPhone/iPad** browsers, outside the installed
  (standalone) mode, while a saved pairing exists;
- never appears in the desktop app (its storage is never swept) and never on
  the first-run screen with nothing to lose;
- can be dismissed — **dismissal is definitive** on that device; and
- never blocks anything: it is a normal element in the page flow, it never
  covers the message field or disables a control.

`?installhint=1` on the address forces the hint to show for screenshots and
support reproduction (test-only hatch; nothing is persisted by it).

### Ask the browser to keep the pairing (P3-463)

The same eviction story has a second layer: the app now **asks the browser
once to persist its storage** (`navigator.storage.persist`), at the moment a
fresh pairing is saved — never at boot, never on a reconnect, and never in
the desktop app. The ask is best-effort and silent: every failure (API
missing, promise rejected, malformed answer) degrades to `unknown` and
nothing breaks. The verdict (`granted` / `denied` / `unknown`) is kept in a
one-word flag with no key material.

When the browser answers **denied**, Settings gains one discreet line in the
About card saying the browser may clear the pairing when storage runs low and
recommending the Home Screen install — the only surface that ever mentions
it (no banner in the chat). When a pairing disappears at boot and a minimal
marker proves this storage once held one (deliberate wipes clear the
marker; the browser cannot), the pairing screen shows a calm line explaining
that the browser cleared the site's data instead of pretending it is a first
use. A full wipe of all site data erases the marker too, in which case the
app falls back to the plain first-use screen as before.

`?storagepersist=denied` on the address forces the denied verdict for
screenshots and support reproduction (test-only hatch; nothing is persisted
by it). `?pairwiped=1` forces the pairing screen's eviction line the same
way.

### Offline on the phone (P2-239)

After one online visit the PWA keeps its shell: on install the service worker
caches the root document and every same-origin, hash-versioned asset it
references (`assets/index-*.js`, `assets/index-*.css`…), so reopening the app
with the network down still renders the UI. Hash-named files are answered
cache-first, the navigation document is revalidated network-first, and
everything else — plus any non-GET request — goes to the network without being
recorded. Each publication installs into a fresh versioned cache, and activate
evicts hash-named leftovers of an earlier publication, so the cache never
grows forever.

A new version never breaks the tab that is already open (P2-246): the updated
service worker waits while a window from the previous publication is live and
takes over on the next app opening, so the assets that document still requests
are never swept from the cache mid-conversation.

The installed app no longer waits for that closing to happen (P2-266): when
the app is opened again, the shell checks for a published update (at most once
every 30 minutes, never while an answer is streaming or a draft is unsent) and,
when a new version is already waiting, shows a one-line banner whose
"Update now" action swaps it in and reloads the app — no uninstall, no
re-pairing, nothing else to do. `?swupdate=demo` on the address forces the
banner for screenshots and support reproduction, and is honored only inside
the desktop shell during an automation-driven harness session — every normal
boot ignores it.

- With nothing cached yet (the first visit happened offline or the precache
  was interrupted), the app shows a minimal static page in Portuguese — "Você
  está sem conexão … recarregue a página" — instead of a white screen or the
  browser's raw error. Reconnect and reload.
- To force a clean re-download, clear the site's data for the app origin in
  the phone browser settings (or remove and re-add the Home Screen entry);
  the next online visit rebuilds the cache. Shipping a new version also
  rotates the cache automatically.

## Install as a third party (no tailnet — LAN mode)

The `wss://…ts.net` in the Quick Start is just one way to reach the relay.
Any Mac on the same Wi-Fi can host everything with a locally-trusted
certificate — no tailnet, no public hostname (WebAuthn's passkey gate needs a
secure context, hence the TLS):

```bash
git clone https://github.com/caiovicentino/opencode-remote.git
cd opencode-remote && npm ci
npm run build --workspace @ocr/web
opencode serve --port 4096    # if not already running

# one-time: local CA + certificate for your LAN IP (brew install mkcert)
mkcert -install
LAN_IP=$(ipconfig getifaddr en0)
mkdir -p .certs
mkcert -cert-file .certs/lan.pem -key-file .certs/lan.key "$LAN_IP" localhost 127.0.0.1

# relay + daemon + static PWA origin as launchd services (KeepAlive)
RELAY_URL="wss://$LAN_IP:8788" \
RELAY_TLS_CERT="$PWD/.certs/lan.pem" RELAY_TLS_KEY="$PWD/.certs/lan.key" \
PWA_HOST=0.0.0.0 PWA_TLS_CERT="$PWD/.certs/lan.pem" PWA_TLS_KEY="$PWD/.certs/lan.key" \
NODE_EXTRA_CA_CERTS="$(mkcert -CAROOT)/rootCA.pem" \
  ./deploy/install.sh

RELAY_URL="wss://$LAN_IP:8788" node cli.mjs qr   # pairing QR (embeds the relay URL)
```

Then on the phone (same Wi-Fi): AirDrop `$(mkcert -CAROOT)/rootCA.pem` →
install profile → enable in **Settings → General → About → Certificate Trust
Settings**; open `https://<LAN_IP>:5173` in Safari → **Add to Home Screen** →
scan the QR. Omit the `PWA_*`/`RELAY_TLS_*` overrides to keep the default
tailscale layout — **but note that a fresh clone has no `.certs/`**: without
generated certificates the relay installs plain-ws on 8788, so pair it with
`RELAY_URL="ws://$LAN_IP:8788"` and leave the `PWA_TLS_*`/`NODE_EXTRA_CA_CERTS`
vars out too. `RELAY_TLS_CERT`/`RELAY_TLS_KEY` are a mandatory pair: set both
for direct `wss://` termination or neither — setting only one, leaving a
blank value, or pointing at an unreadable file makes the relay refuse to boot
(exit 1) instead of silently serving plain `ws://`. The relay also watches the
certificate's validity: it refuses to boot when it is expired or not yet valid
by more than 24 h, warns from 14 days before expiry on, and picks up a
renewed certificate live — no restart needed (details in
docs/RELAY-HOSTING.md). Every port and cert path is an environment variable
(`RELAY_PORT`, `PWA_PORT`, `PWA_HOST`…). The autonomous pilot service follows
the same rule: `deploy/install-pilot.sh` has no hardcoded hostname — set
`RELAY_URL` in the environment (re-installs without it keep the value already
stored in the plist), plus `NODE_EXTRA_CA_CERTS` when the relay uses a local
CA — recovered from the plist on re-install as well, never silently dropped;
Node never trusts the macOS keychain.

### Desktop app installer (DMG)

**Release status.** Pushing a `v*` tag runs `.github/workflows/release.yml`,
which ends with a complete, verified **draft** release (installers for both
Mac architectures and Windows, update feeds, checksums, winget manifests,
Homebrew cask and pinned formula). The draft only goes public when the owner
publishes it (`gh release edit vX.Y.Z --draft=false`) or when the repository
variable `RELEASE_AUTO_PUBLISH` is `true`. Until the first release is
published the Releases page is empty — build from source (Quick Start above)
in the meantime.

Every GitHub release ships a real macOS installer in **two** architectures
(P2-191): `OpenCode-Remote-<version>-arm64.dmg` for Apple Silicon and
`OpenCode-Remote-<version>-x64.dmg` for Intel (electron-builder `dmg` target,
branded window). Pick the file that matches your Mac: Apple menu → **About This Mac**
→ **Chip** says "Apple" → `-arm64`; it says "Intel" → `-x64`. A signing
preflight (`apps/desktop/scripts/signing-profile.mjs`) runs
before packaging and picks one of two modes:

- **Developer ID + notarized** — when the runner has a Developer ID
  Application certificate (`CSC_LINK` or `CSC_NAME` secret, with
  `CSC_IDENTITY_AUTO_DISCOVERY` unset or `true`) plus the Apple notarization
  credentials (`APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`,
  `APPLE_TEAM_ID`). The bundle is signed with hardened runtime and the
  `build/entitlements.mac.plist` entitlements, then notarized.
- **Ad-hoc (default)** — without those secrets the DMG ships ad-hoc signed
  (electron-builder `identity: "-"`, hardened runtime + entitlements) and
  Gatekeeper blocks the first launch once. On **macOS 15 (Sequoia) or newer**:
  try to open the app, then go to **System Settings → Privacy & Security** and
  click **Open Anyway** (Apple removed the right-click override in macOS 15).
  On macOS 14 or older: right-click the app → **Open**. The preflight only turns
  notarization on when the certificate is actually usable: a certificate
  configured while `CSC_IDENTITY_AUTO_DISCOVERY=false` (electron-builder would
  silently ignore it) or notarization credentials without a certificate are
  reported as problems and the build falls back to ad-hoc instead of failing.

The two modes differ in what first launch looks like, and the release pipeline
holds each one to its own bar (P2-170). A **notarized** release must open with
no friction: the desktop-dmg job runs the three Gatekeeper verdicts on the
packaged app (`codesign --verify`, `spctl` assessment and `stapler validate`
via `scripts/gatekeeper-verify.ts`) between the bundle smoke-check and the
upload, so a DMG whose notarization ticket never got stapled, whose identity
expired mid-release, or whose profile silently dropped to ad-hoc fails the job
before `gh release upload` — never as a published "app is damaged" surprise. An
**ad-hoc** release is held to the ad-hoc bar: the signature itself must verify
and the tools must produce readable verdicts, but spctl rejecting the build and
an absent staple are exactly the documented first-open flow (above), so the
no-secrets release path stays green. Since P2-295 the same three verdicts also
run against every DMG **container** you actually download (`spctl -t open` and
`stapler validate` on each image, one per architecture): the release ships only
when the containers' own Gatekeeper verdicts match the documented packaging
shape — the signature and, on a notarized release, the stapled ticket live on
the app inside the DMG, and an unsigned container being rejected still just
means the one-time first-open step above.

Homebrew users get the same code via the `Formula/opencode-remote.rb` formula
(AGPL-3.0-only). Homebrew only installs formulae **from a tap** — a
downloaded `.rb` file is refused ("Homebrew requires formulae to be in a
tap") unless `HOMEBREW_DEVELOPER` is set — so tap this repository:

```bash
brew tap caiovicentino/opencode-remote https://github.com/caiovicentino/opencode-remote
brew install caiovicentino/opencode-remote/opencode-remote
opencode-remote setup --relay=wss://<your-mac>.ts.net:8788
```

The formula builds the phone web app at install time. Each release attaches
the formula already pinned to that release's tarball (`opencode-remote.rb`,
sha256 computed from the published asset); the pipeline never pushes to
`main`, so that file lands in `Formula/` through a normal PR — until the first
one does, the formula in `main` still carries the placeholder checksum and is
not installable. After `brew upgrade opencode-remote`, run `opencode-remote
setup` again (the launchd services point at the versioned install).

On Windows, the `caiovicentino.opencode-remote` winget package follows the
same path (P2-245): every release attaches the three required manifests
(version, installer and en-US locale), generated and verified by the release
pipeline itself from the sha256 published in `checksums.txt` — download the
three `.yaml` files from the releases page into one folder, allow local
manifests once from an **administrator** terminal
(`winget settings --enable LocalManifestFiles` — winget refuses `--manifest`
installs otherwise) and run `winget install --manifest <that folder>`; this is
an alternative install path to the loose setup exe, just like the Homebrew
formula on the Mac.

The same courtesy runs the other way for Mac users (P2-255): every release
attaches `opencode-remote-cask.rb`, a Homebrew cask manifest covering both DMG
architectures (Apple Silicon and Intel), generated and verified by the release
pipeline from the sha256 published in `checksums.txt`. Homebrew refuses cask
files outside a tap too ("Homebrew requires casks to be in a tap"), so the
attached file is meant to be committed to a tap (e.g. as
`Casks/opencode-remote.rb` in this repository, then
`brew install --cask caiovicentino/opencode-remote/opencode-remote` after the
`brew tap` above); a one-off `HOMEBREW_DEVELOPER=1 brew install --cask
./opencode-remote-cask.rb` also works. Until then, install from the DMG.

Since P2-146 the macOS packaging also produces the zip artifacts Squirrel.Mac
needs (one per architecture, additive to the DMGs) and the release workflow
publishes the Squirrel.Mac JSON feeds built from `latest-mac.yml` by
`apps/desktop/scripts/update-feed.mjs`: `update-mac-arm64.json` and
`update-mac-x64.json` (P2-191), plus `update-mac.json` — kept as a
byte-identical alias of the arm64 feed so installs predating P2-191 keep their
update path. Each feed points at the zip of its own architecture, so an Intel
Mac can never be handed the arm64 build. **macOS installs update themselves**:
the packaged shell fetches the feed for the architecture it runs as and
applies the release in the background (with the consent dialog below) — but
only when the running app is **Developer ID signed** (P2-136): Squirrel.Mac
refuses an update whose code signature does not match the installed app, so
ad-hoc signed builds (the default without signing secrets) keep the manual
flow via the release page — the app reads its own signature (`codesign`)
before arming Squirrel.Mac and, when it is ad-hoc or unsigned, shows "Update
available — open release page" instead of a background download that could
never be applied.

**Install it once from the DMG (P2-211).** The updater can only replace a
bundle living in **Applications** — an app opened straight from the mounted
DMG (or from the Downloads folder) runs read-only from a random path the
updater can never swap, so it would silently never update. The app now says
so at the first boot: a calm line under the pairing QR asks you to drag the
app to the Applications folder, eject the disk and reopen it from there. The
line describes the machine hosting the daemon, **never blocks pairing** (the
QR stays visible — drag the app and reopen after pairing) and **never blocks
any other use of the app**; when the location cannot be confirmed it stays
quiet. With the location wrong, an update that finished downloading is **not
offered as a restart** (one `desktop.log` line instead) because the restart
could not apply it anyway. Diagnostics → Copy diagnostic reports the verdict
state (never the path). macOS first; since P2-299 Windows is classified too —
the same calm line appears when the executable runs from a user-temp
extraction of a downloaded zip (asking to close the app, install it in a
definite folder of the computer and reopen from the installed copy), from a
network share (asking to install it on the machine's own disk) or from
Downloads (reusing the existing downloads verdict), while Program Files,
Program Files (x86), the per-user Programs area and any other regular path
stay quiet; other platforms are unaffected.
`OCR_DESKTOP_FORCE_DMG_VOLUME=1` on the desktop shell forces the warning for
deterministic screenshots (test-only hatch, never set in production).

### Desktop app installer (Windows)

Releases also ship a Windows installer, `OpenCode-Remote-Setup-<version>.exe`
(electron-builder `nsis` target: assisted setup, per-user install, you can
pick the installation directory), alongside the `latest.yml` metadata the
in-app update check falls back to. Windows signing has its own profile,
resolved by `apps/desktop/scripts/signing-profile-win.mjs` before packaging
from the `WIN_CSC_LINK` / `WIN_CSC_KEY_PASSWORD` secrets (optional
`WIN_CSC_SUBJECT_NAME` to pick the certificate by subject name) — the Apple
`CSC_LINK` / `CSC_KEY_PASSWORD` pair the macOS job uses is never consulted on
Windows. With the pair configured the installer is Authenticode-signed
automatically and the warning goes away. Without any `WIN_CSC_*` secret the
installer is **unsigned** and Windows SmartScreen shows "Windows protected
your PC" on first run — click **More info → Run anyway** once; the same
one-time trust dance as the macOS Gatekeeper flow above. A half-configured
profile (link without password, password without link, or a blank value) is
fail-closed: the release job aborts during the signing preflight and lists
every problem instead of publishing a broken signature.

#### How updates work on Windows (P2-233)

Windows has no background update engine: the app checks `latest.yml`, and
the actual install is always a manual, user-driven act. Since P2-233 the
in-app flow no longer dead-ends on the seven-file release page. When **you**
click the existing **Check for updates** item (tray or Help menu) and a newer
version is published, the app downloads the one installer the feed names —
the file resolved right next to `latest.yml`, nothing else — into the
`update-staging` folder inside the app's user data directory, verifies it and
reveals it in
Explorer, already selected, ready for you to double-click. The app **never
executes the installer** — not with confirmation, not scheduled, never:
running a freshly downloaded binary is a surface the product does not open.
Integrity is fail-closed: the sha512 digest published in `latest.yml` is
compared against the digest measured on the downloaded bytes (case-insensitive
base64), a mismatch deletes the downloaded file and keeps the release page as
the fallback, and a network failure or a feed without a digest likewise leaves
the old manual flow — opening the GitHub release page — untouched. Nothing
downloads at boot, on a timer, or from the periodic background re-check; only
your explicit click does. Since P2-301 the explicit click also refuses to
download anything when the running executable cannot be replaced by the
installer — a temporary extraction of a downloaded zip or a network share
(one `update install not offered` line in `desktop.log`, the same protection
the macOS consent flow already had) — so run the setup exe once and reopen
the app from the installed copy to receive updates again.

The two release paths stay visibly different on purpose. When the profile
decides mode=authenticode, the `desktop-win` job additionally verifies the
packaged installer's Authenticode signature (PowerShell
`Get-AuthenticodeSignature` → `scripts/authenticode-verify.ts`) between the
bundle smoke check and the release upload: a signature that is not exactly
`Valid` (file not signed, hash mismatch, untrusted chain, expired/revoked
certificate, unknown error) or a signature whose certificate carries no
subject aborts the job BEFORE the setup exe is attached to the release — the
SmartScreen wall can no longer be the first signal. When the profile decides
mode=unsigned the verification is skipped by design (the one-time SmartScreen
warning is the documented flow), exactly like the ad-hoc path on macOS. When
the step fails, the job log lists every problem at once under
`authenticode-verify:`; the `Status:`/`StatusMessage:` lines of the
verification itself are in `authenticode.txt` (workflow workspace artifact of
the run).

Windows packaging is no longer release-only: every PR that touches the desktop
surface also runs the `desktop-package-win` CI job (P2-219), which builds,
packages the `dir` target only — the unpacked `win-unpacked` bundle, never the
NSIS installer, nothing signed — and smoke-checks the result, so a broken
Windows package fails the PR instead of surfacing on publication day.
Reproduce the same run locally on a Windows machine:

    npm run dist --workspace @ocr/desktop -- --win --dir
    npm run dist:smoke --workspace @ocr/desktop -- --no-installer

The first command produces `apps/desktop/dist/win-unpacked`; the second
validates its layout deterministically (web UI, daemon sidecar, executable).

Since P2-242 the CI packaging jobs on both platforms also **boot** the real
bundle once in the PR (`Smoke-boot the packaged app` step, right after the
inspection smoke) — the same hermetic launch the release workflow performs
(temp userData, run-own session, no sidecar, Playwright missing fails closed),
so a package that does not open fails the PR instead of publication day.
Since P2-354 every run also prints exactly one cold-start ratchet line,
`packaged-boot boot in Xms budget Yms` — wall-clock from the process spawn
until load-finished with the console canary seen, next to the per-platform
ceiling documented in `apps/desktop/scripts/bootbudget.mjs` (darwin baseline
measured on the dev machine, win32 generous for the CI runner). The spike
fails open: timing is informational, the exit code still comes only from the
boot verdict, and nothing gates on time yet.
Reproduce the same boot locally against an already-built package:

    node apps/desktop/scripts/packaged-boot.mjs "apps/desktop/dist/mac-arm64/OpenCode Remote.app"
    node apps/desktop/scripts/packaged-boot.mjs "apps/desktop/dist/win-unpacked"

Since P2-224 the same PR also runs the `verify-win` job on windows-latest,
which typechecks and runs the portable, Windows-safe subset of the unit
battery (`scripts/portable-suite.ts` — no Electron, sockets, chmod, spawns or
listening ports), so a separator or path-normalization regression in modules
like `webroot.ts`, `installloc.ts`, `desktop-log.ts`, `sidecar-log.ts`,
`tray.ts` or `versions.ts` fails the PR instead of the user's machine. Run
the same sub-battery locally on any OS:

    npm run test:unit-win

The unit battery itself is `npm run test:unit`: `scripts/unit-suite.ts` runs
every file listed in `scripts/unit-suite.txt`, in order, stops at the first
failure with that file's exit code and prints one `ok i/n <file> (Nms)` line
per file (on CI the per-file table, slowest first, lands in the job summary).
A new test is one line appended at the end of that list — never an edit of
the `test:unit` script — and `.gitattributes` merges the list with
`merge=union`, so two branches that each add a test no longer conflict. Every
portable test is in the list too (the Windows job runs a subset, never more).
The whole battery runs under the throwaway HOME of `scripts/testhome.ts`, so
no suite can touch your real `~/.opencode-remote`. For local diagnosis,
`npx tsx scripts/unit-suite.ts --keep-going` runs every file and ends with the
list of all failures and their rerun commands.

Since P3-352 the run ends in one aggregate job, `ci-gate`, that `needs` every
other job of `ci.yml`, always runs and turns their results into a single
verdict (`scripts/cigate.ts`): `verify` and `scope` must succeed, the
scope-gated jobs may be skipped, anything else is red. It is the one status
context the `main` branch protection should require — see
`docs/security.md` §22 for the one-time `gh api` commands (auto-merge
first, then the required check).

**Releasing**: a tag `vX.Y.Z` must carry the same version in **both**
`package.json` files (repo root and `apps/desktop`) plus `apps/web/src/version.ts`.
The release workflow runs `scripts/release-preflight.ts` as its first step and
blocks the release on any mismatch, and runs
`npm run dist:smoke --workspace @ocr/desktop` on the packaged bundle before
uploading the DMG. Since P2-204 (DMG) and P2-208 (Windows) both packaging jobs
also **boot** the packaged app once (`Smoke-boot the packaged app` step): a
hermetic launch of the real bundle (temp userData, no daemon sidecar, hidden
window) that waits for the UI to mount, verifies renderer console-error
capture with an injected canary and fails closed when Playwright is
unavailable — a package that does not open aborts the release before upload.
Run the boot smoke locally against an already-built package too:

    node apps/desktop/scripts/packaged-boot.mjs "apps/desktop/dist/mac-arm64/OpenCode Remote.app"
    node apps/desktop/scripts/packaged-boot.mjs "apps/desktop/dist/win-unpacked"

Set `OCR_PACKAGED_BOOT_SHOT=<path>` to also save a screenshot of the booted
window (best-effort, never changes the verdict) — the Windows packaging jobs
do this and upload the PNG as a run artifact (P3-343).

Since P2-354 every boot smoke run also prints exactly one cold-start ratchet
line, `packaged-boot boot in Xms budget Yms` — wall-clock from the process
spawn until load-finished with the console canary seen, next to the
per-platform ceiling documented in `apps/desktop/scripts/bootbudget.mjs`
(darwin baseline measured on the dev machine, win32 generous for the CI
runner). The spike fails open: timing is informational, the exit code still
comes only from the boot verdict, and nothing gates on time yet.

Since P3-348 the script exits deterministically once the verdict is printed:
on Windows it best-effort `taskkill /T /F`s the whole Electron process tree
before `process.exit`-ing with the verdict code (the tree used to outlive
`close()` and hold the node event loop until the runner timeout), the boot
watchdog now also covers the post-verdict path, and the ci.yml Windows boot
step runs under a 4-minute ceiling.

Since P2-251 both packaging jobs also execute the sidecar the boot smoke
deliberately never spawns (`Smoke the packaged daemon sidecar` step, right
after the boot smoke): the packaged `resources/daemon/index.js` is run with the
package's own Electron binary as the Node runtime — the exact production
spawn — under a temp `HOME` with the relay disabled and an ephemeral metrics
port, and the job only passes when an authenticated `/api/health` answers 2xx
while the child is still alive (all verdict problems listed, fail closed).
This proves the packaged daemon boots and serves on the packaged runtime; it
does **not** prove the desktop shell reaches it end to end. Run it locally
against an already-built package:

    node apps/desktop/scripts/packaged-daemon-smoke.mjs "apps/desktop/dist/mac-arm64/OpenCode Remote.app"
    node apps/desktop/scripts/packaged-daemon-smoke.mjs "apps/desktop/dist/win-unpacked"

Since P2-309 the mac job also **smoke-mounts the disk image itself**
(`Smoke-mount the macOS disk image` step, after the container Gatekeeper
verification and before the upload): the DMG a user actually opens is attached
non-interactively at a throwaway mount point, the mounted content is checked
(exactly one `.app`, its executable, `resources/daemon` + `web-dist`, and the
Applications symlink → `/Applications` that the drag-to-install flow relies
on), the app is booted FROM INSIDE the mounted volume under the same hermetic
contract as the boot smoke, and the image is detached no matter what —
Playwright missing fails closed before anything is mounted. Like its siblings
(P2-204/P2-251/P2-304), the image smoke runs only in the release workflow,
never in the deterministic gate.

One command stamps all three from the tag — never bump by
hand:

    npx tsx scripts/sync-version.ts vX.Y.Z && git add -A && git commit -m "release: vX.Y.Z" && git tag vX.Y.Z && git push --follow-tags PRs that touch the desktop shell, the web UI or `package-lock.json`
additionally run a scoped packaging job (`desktop-package`, mac `dir` target
only, no DMG/signing) smoke-checked with `dist:smoke --no-installer` and,
since P2-242, sealed by the real packaged boot (`Smoke-boot the packaged app`
step on both platforms) and, since P2-253, by the same packaged daemon smoke
the release runs (`Smoke the packaged daemon sidecar` step on both platforms)
— a daemon packaging regression now fails the pull request instead of
surfacing only at the tag; the full
signed installers still ship only at tag time. Before packaging, that job also
enforces the bundle size budgets of `scripts/bundle-budget.ts` (P2-162): the
summed `apps/web/dist` payload and the `apps/desktop/dist-daemon/index.js`
sidecar bundle must stay under their ceilings or the job fails before anything
is packaged — a fat dependency can no longer turn into a silent slow download.
Measure locally after a build with `npx tsx scripts/bundle-budget.ts`; raise a
ceiling only on purpose, bumping `BUNDLE_BUDGETS` with the justification in the
commit message. The distributable artifacts get their own budgets
(`scripts/artifactbudget.ts`, P2-325): at release time the packaging jobs run
`npm run check:artifact-size -- --expect dmg,zip` (mac) / `-- --expect exe`
(Windows) after packaging and before upload, so a DMG, a per-arch Squirrel.Mac
zip or an NSIS installer above its documented 180 MB ceiling — or an expected
type missing from the packaging output — aborts the release (fail-closed on a
missing or empty packaging output); the ci.yml packaging jobs run the same
collector as a standing guard. Raise a ceiling only on purpose, bumping
`ARTIFACT_BUDGETS` with the justification in the commit message.

**What each release must carry** (P2-153): the source tarball
(`opencode-remote-<tag>.tar.gz`) from the `release` job; the macOS side from
`desktop-dmg` — the DMG and the Squirrel.Mac zip **for each architecture**
(arm64 and x64, P2-191), `latest-mac.yml` and the three feed files
(`update-mac.json` plus the per-arch `update-mac-arm64.json` /
`update-mac-x64.json`); and the Windows side from
`desktop-win` — the NSIS setup exe and `latest.yml` (the relay image is
published to GHCR and is not a download asset). A final `release-verify` job
lists the published assets with `gh release view --json assets` and runs
`scripts/release-assets.ts` against that list: the release is only considered
complete when that job passes — a missing installer (including the Intel one,
P2-191) or update feed fails the
workflow (every missing artifact listed at once) instead of surfacing later as
a 404 on the in-app update check. The release is also only considered complete
when the feeds point at artifacts of the same tag (P2-157): a `release-feeds`
job downloads `update-mac.json`, `latest.yml` and the two per-architecture
feeds, and checks via `scripts/feed-consistency.ts` that the Squirrel
`name`/`url` and the yml `version`/`path` reference this tag's version and
published files, and fails the workflow — otherwise a stale feed ships green
and every installed app silently fails its auto-update. Since P2-212 the gate
also covers the architecture: `update-mac-arm64.json` must point at a
published zip carrying the `arm64` token and `update-mac-x64.json` at one
carrying `x64` (an Intel Mac must never be handed the arm64 zip — the exact
feeds real machines consult are the ones checked), and the legacy
`update-mac.json` — which exists only for the pre-P2-191 installed base — must
stay identical to the arm64 document. Publication stays blocked until every
feed points at a present, right-architecture artifact. Integrity is verified
too (P2-308): the same `release-feeds` job downloads the release artifacts,
measures their sha512 (base64) and byte size with `node:crypto` and confronts
every digest the feed declares through `scripts/feedhash.ts`, failing the
release while it is still a draft instead of publishing a feed the app would
refuse forever — and because the Squirrel.Mac JSON feeds declare no digest,
only the feeds that declare a sha512 (today `latest.yml`) are hash-checked.

**Releases are born as drafts** (P2-179): `gh release create` runs with
`--draft`, so nothing is visible to the installed base while the packaging
jobs are still running. A final `release-publish` job — after `release-verify`
and `release-feeds` both passed — reads the draft flag + asset list with
`gh release view --json isDraft,tagName,assets`, runs
`scripts/release-publish.ts` (publish only a draft carrying every required
asset; an already-published release is an idempotent no-op) and only then
flips the release public with `gh release edit --draft=false`. A release whose
signing, notarization or packaging failed therefore ends the run as a **draft**
instead of a public download page with no installers. The Homebrew formula pin
also moved into `release-publish`, after publication: the sha256 is computed
from the tarball downloaded back from the release, so `main` never points at a
release that is not public yet (the pin push stays fail-open — a refused push
only warns). To inspect or discard a failed run's draft: open the Actions run
to see which job failed (the failing step lists every missing asset), then
either fix the cause and re-run the workflow — a re-run walks past an already
published release — or delete the draft with
`gh release delete vX.Y.Z --yes` (the tag stays; delete it too with
`--cleanup-tag` if you want a clean re-tag).

**The release page tells you what to download** (P2-216): the auto-generated
release body is a wall of commit titles, so before a release goes public the
`release-publish` job writes a short download guide into it
(`scripts/release-notes.ts`): one line each for **Mac com Apple Silicon**,
**Mac com Intel** and **Windows**, naming the exact installer file for that
machine, plus the first-open warning for unsigned macOS builds and how to
check the download against `checksums.txt`. The guide only ever names files
that are actually attached to the release — each audience line is matched
against the published asset list — and if any audience's installer (or
`checksums.txt` itself) is missing, the guide step fails and the release stays
a draft instead of publishing guidance for a download that does not exist.

**Verify your download** (P2-186): every release also carries
`checksums.txt`, a SHA-256 manifest in the standard coreutils format (one
`<hash>  <name>` line per download asset, sorted by name, two spaces between
hash and name). It is built by the release pipeline itself: the
`release-publish` job downloads the finished assets back from the draft,
hashes each file and attaches the manifest **before** the release goes public,
so the checksums can only ever describe the bytes that were actually
published. After downloading an installer (and the `checksums.txt` next to it),
check it with your system's standard tool:

    # macOS / Linux — inside the folder with the downloaded files:
    shasum -a 256 -c checksums.txt     # macOS
    sha256sum -c checksums.txt         # Linux

    # Windows (PowerShell) — compare with the line in checksums.txt:
    Get-FileHash ".\OpenCode-Remote-Setup-0.3.0.exe" -Algorithm SHA256

The tool prints `OK` for every file whose hash matches. A mismatch means the
file on disk is not what CI produced: **do not open or run it**. The most
common cause is a truncated or proxied download — download again and re-check;
if the hash still does not match, do not distribute the file and report it on
the releases page (the Homebrew formula is an alternative install path that
pins its own sha256 at tag time).

## Hosted relay (Docker)

Prefer not to host the relay on your own Mac? `deploy/relay/Dockerfile` builds
a small multi-stage image (node 22 slim, tsc-compiled, non-root, `HEALTHCHECK`
on `/healthz`) for any container platform — point your provider's TLS at it,
set `RELAY_URL` on the daemon and re-pair the phone. Release tags build that
image in CI, boot and smoke-probe it, and only then publish it to GHCR (opt-in:
only when the repository variable `PUBLISH_RELAY_IMAGE` is `true`; without it
the tag still proves the image builds and boots, but publishes nothing):

```bash
docker pull ghcr.io/caiovicentino/opencode-remote:0.2.0   # pin the version, not latest
```

Every PR that touches the relay surface (`apps/relay`,
`deploy/relay/Dockerfile`, `.dockerignore`, `package-lock.json`) also builds
and smoke-boots the image in CI (`relay-image` job, P2-222) — same build and
probes as the release, no registry login and no push. Reproduce locally:
`docker build -f deploy/relay/Dockerfile -t relay-smoke:pr .`, then
`npx tsx scripts/relay-image-smoke.ts http://127.0.0.1:<port> "$(docker exec relay-smoke whoami)"`
against a container started from that tag.

Hosted, the relay also protects its own memory (P2-217): a peer that stops
reading has its outgoing buffer capped by `RELAY_BUFFER_CAP_BYTES` (default
4 MiB per socket) and is closed alone — with close code `1013` and an
additive `slow_consumers_total` metric — instead of one frozen 4G phone
growing the process without bound and dropping every room's conversations.
Admission is capped process-wide too (P2-227): once the live socket count
reaches `RELAY_MAX_SOCKETS_GLOBAL` (default 1000, ceiling 10000), new
upgrades are refused with close `1013` and a `capacity_refused_total` metric —
the relay says no to new sockets instead of dying from file-descriptor
exhaustion and dropping every tenant's conversations. And a connection has to
earn its slot (P2-230): a socket that never enters a room is closed after
`RELAY_JOIN_DEADLINE_MS` (default 60s, ceiling 1h, `-1` disables) with an
`idle_unjoined_closed` metric — the automatic pong alone no longer holds a
capacity slot forever.

On the desktop shell you do not need to export `RELAY_URL` by hand: Settings
has a **Phone relay** card (desktop-only section) where you paste the hosted
address — e.g. `wss://relay.example.com:8788` — and the app restarts its daemon
with it, so the pairing QR stops pointing the phone at the machine's own
loopback. Precedence is environment first (`RELAY_URL`, for operators who
script the app), then the saved value, then the local default
`ws://127.0.0.1:8787` — which only ever works on the machine running the app.
Addresses are validated by the app before anything is saved (ws/wss only,
`ws://` restricted to loopback hosts, no embedded credentials); an invalid
saved address is shown as an error in Settings, never silently replaced by the
default.

And a room cannot eat the link by volume either (P2-243): within a tumbling
window (`RELAY_ROOM_BUDGET_WINDOW_MS`, default 1 h) a room may forward at
most `RELAY_ROOM_BUDGET_BYTES` (default 1 GiB, ~3.8x the heaviest legitimate
room-hour of chat + voice + files + screenshots) before its sockets are
closed — crossing half the cap writes one warn line per window, crossing the
cap closes the room with a `roomsBudgetTerminated` counter on `/healthz`;
the same counter rides `/metrics` as `relay_room_budget_terminated`
(Prometheus) / `room_budget_terminated` (JSON), published even at zero so a
scraping-based alert never mistakes a healthy relay for a missing series.
Only frame byte counts are accumulated (the relay stays blind: no content,
no envelope fields, no identities); `RELAY_ROOM_BUDGET_BYTES=-1` disables
the budget for a private, allowlisted relay. Runbook:
[docs/RELAY-HOSTING.md](docs/RELAY-HOSTING.md).

And when the relay process itself crashes — one unhandled promise rejection
or one uncaught exception — it no longer dies with a raw stack and no
explanation (P2-351): the process writes exactly one structured `relay crash`
line on stderr (event kind, error class, a 200-character message with every
room id, IP, frame fragment and absolute path redacted to its basename, the
first stack frame with absolute paths reduced to basenames, and the uptime),
bumps `relay_crashes_total` on `/metrics` (published as zero on a healthy
relay, never omitted), and runs the same graceful drain a `SIGTERM` gets —
`/healthz` flips to `503`, every websocket closes with `1001` — before
exiting `1`, so the supervisor restarts it and every room rebuilds through
the normal reconnect path. Runbook:
[docs/RELAY-HOSTING.md](docs/RELAY-HOSTING.md).

The hosted relay's `/healthz` probe also announces the TLS certificate
verdict (P2-290): with a cert pair configured, the body gains the additive
`certExpiryVerdict` (`use`/`warn`/`refuse-expired`/`refuse-not-yet-valid`)
and `certExpiryInS` (whole seconds to expiry, floored at zero) — fed by the
verdict the relay already recomputes on its liveness sweep, so an expiring
certificate shows up in the operator's monitor days before phones fail
their handshake. Fail-closed: absent in plain mode, absent when nothing was
measured, and never certificate material (only the verdict string and a
seconds count).

The relay also splits its one opaque `roomsRejected` counter by reason
(P2-293): `/healthz` gains the additive `roomsRejectedInvalidRoomId` and
`roomsRejectedSocketRoomCap` fields and `/metrics` gains the matching
`relay_rooms_rejected_invalid_room_id` / `relay_rooms_rejected_socket_room_cap`
counters (`rooms_rejected_invalid_room_id` / `rooms_rejected_socket_room_cap`
in JSON), so the hosted operator can tell legitimate phones hitting the
per-connection room ceiling — buy capacity — from a single malformed origin
in a loop — block it. The sum never exceeds the unchanged total, the rules
are fail-closed (no invented zeros, no misattributed refusals), and no field
or line ever carries a room id, connection id, address or IP. Runbook:
[docs/RELAY-HOSTING.md](docs/RELAY-HOSTING.md).

The certificate verdict also reaches the `/metrics` scrape surface (P2-294):
with a cert pair configured, the Prometheus text format gains two gauge
lines — `relay_cert_expiry_state` (0 = `use`, 1 = `warn`,
2 = `refuse-expired`, 3 = `refuse-not-yet-valid`) and
`relay_cert_expiry_seconds` (whole seconds to expiry, floored at zero) —
computed per scrape from the verdict the relay already maintains on its
liveness sweep, so metric-based alerting pages the operator days before
phones fail their handshake. Fail-closed: no series at all in plain mode or
without a measured verdict, every pre-existing line byte for byte unchanged,
and no line carries certificate material.

Ready-made alert rules for these series ship in the repo (P2-320):
`deploy/relay/alerts.yml`, generated by `apps/relay/src/alertrules.ts` — one
sentence per rule, what it anticipates and how to load it, in the alert-rules
section of [docs/RELAY-HOSTING.md](docs/RELAY-HOSTING.md).

The `/healthz` probe also carries the additive `instanceId` field (P3-401):
the opaque identity of the replica that answered. Room state lives in the
relay process's memory, so two replicas behind one public address split
every room in silence — the Mac and the phone land on different processes,
nothing routes, and the pairing screen waits forever with every replica
green. The runbook fixes the rule (one live replica per address's
room-space) and teaches the two-minute test: hit the public `/healthz` a
dozen times and compare the ids — different values mean pairing is broken
in silence. The value is the `RELAY_INSTANCE_ID` env value when it passes
the closed grammar (1–64 characters of `A-Z a-z 0-9 -`) or a generated
`relay-i-…` id per boot — never a secret, an address or a room id.

The metrics endpoint also denounces that trap on its own (P3-461): the
aggregate `relay_rooms_active` count now carries an occupancy split in both
formats — `relay_rooms_single_peer` / `rooms_single_peer` (rooms with
exactly one participant), `relay_rooms_paired` / `rooms_paired` (exactly
two) and `relay_rooms_crowded` / `rooms_crowded` (more than two), appended
right after `rooms_active`. A high, persistent fraction of one-participant
rooms with a stable `relay_connections_active` is the symptom of divergent
replicas behind one address (or clients stuck waiting for a peer that will
never arrive); docs/RELAY-HOSTING.md suggests a starting alert rule and
points at the `instanceId` test as the confirmation step. Computed per
scrape from the live rooms map — no new timer, route or request, zero
publishes as zero, every pre-existing series byte for byte unchanged, and
no series ever carries a room id, address or IP.

**Two-step pairing (P2-189)**: the phone needs an address before there is a
pairing QR to scan, so the desktop pairing screen shows two labeled steps.
Step one is the **app address** — `https://…` derived from the relay address
(`wss://` becomes `https://` on the same host and port, path and query
discarded) — rendered as a QR plus copyable text. Step two is the pairing QR
you already know. The deployment convention is that the host serving the
relay also serves the web app on the same origin; when it does not, save an
explicit address in Settings → **App address (phone)** — a stored value beats
the derived one. With the loopback local relay the shell shows a calm
explanation instead of an address the phone could never reach — and that
explanation now carries an inline **Open Settings** action (P2-337) that
closes the overlay, opens Settings and scrolls to the phone-relay card with
the address field ready, so a first-minute user no longer has to hunt for the
setting the sentence names. The action only renders where a Settings pane can
actually open; the phone and the narrow first-boot surfaces keep the
text-only notice.

**One-QR pairing (P2-193)**: when the app address is usable, the shell fuses
both steps into a single QR — the pairing credential travels in the URL
**fragment** of the app address (`…/#/pair?v=2&…`), so the phone's camera
alone opens the app already paired. No browser ever sends a fragment to a
server, so the hosted relay stays a blind router; the web app wipes the
fragment from the address bar and history (`history.replaceState`) the moment
it consumes the link; and a problem-bearing link is never rendered as a QR —
the two labeled QRs above remain the fallback. The limited pairing window
(P2-190) is still what bounds the credential's validity.

**Reach probe (P2-197)**: a syntactically valid address can still lead
nowhere — a relay that is down, a DNS name that never existed, an expired
certificate or a stranger's server. While the pairing screen is up, the shell
probes the app address once per poll tick (2s ceiling) from the machine that
hosts the daemon and shows the verdict as one calm line below the QR
("unreachable", "timeout", "certificate", "DNS", "HTTP error", "not our app"),
with a **Test again** action on failure. The probe hits only the origin of the
app address — never the credential-bearing pairing link — and sends no
credential header. A warning never blocks pairing and never hides the QR: the
Mac failing to reach the relay does not prove the phone will (different
network, different DNS).

**Relay link (P2-199)**: the reach probe says whether the app address answers,
but the conversation itself rides a second link — the WebSocket between the
daemon on this machine and the relay written inside the QR. While the pairing
screen is up, the shell reads that link's verdict from the same `/api/health`
answer it already fetches every tick and shows one calm line right below the
reach line: **connected**, **local mode** (no relay needed), **connecting /
reconnecting** (dial in progress or backoff), **refused** (relay at capacity
or rate-limiting), **misconfigured** (the daemon's relay address was refused
at boot) or — since P2-338 — **incompatible** (the daemon's own probe saw the
hosted relay speaking a wire protocol this build does not understand: update
the app or the hosted relay; a live link still outranks a stale mismatch, and
the tray carries the same warning with no new menu item). The line describes
the machine hosting the daemon — not the phone, not the camera. Like every warning on this screen it never blocks pairing and
never hides the QR: the link can come back up before the phone finishes
scanning. Since P3-453 the Settings relay card carries the same quiet status
line — above the address field, describing the link as it is right now — so
whoever opens Settings to debug the phone's connection sees the live verdict
without opening the pairing screen (the phone and the pure browser never
show it: they have no shell to report the verdict).

**Reconnect now (P2-340)**: the status line used to describe the state
without offering anything to do about it. Since P2-340 the desktop Settings
relay card renders a **Reconnect now** button right below the status line
whenever the live state is **connecting/reconnecting**, **refused** or
**incompatible** — the three states where a redial can actually help. One
click asks the daemon (the same one-shot, bearer-gated loopback POST the
wake reaction uses) to anticipate the reconnect wait: the daemon's own
guard and a 10 s throttle protect the relay, and a backoff the relay itself
asked for (capacity or rate-limited close) is always honored. The click
resolves to a terminal verdict — reconnecting now, a wait already in
effect, already reconnecting, nothing to anticipate, or the machine did
not answer — so the action never ends in a silent spinner. The phone and
the pure browser never show the button (no shell to carry the request).
Since P2-343 the pairing overlay's warning line carries the same action
inline — whoever is looking at the QR after updating the app or the hosted
relay no longer has to close the dialog and hunt for Settings to shorten
the wait (including the 5-minute protocol-mismatch floor), with the same
terminal verdict and the same guard; the overlay carries its own stable
attribute for the harness, and the phone never sees the action either.

**Clock skew (P2-214)**: a machine whose clock is far off has its own failure
mode — the phone's browser refuses the hosted relay's certificate (the
validity window no longer covers the phone's "now"), the pairing window closes
at an unpredictable instant and every timestamp the phone is shown looks
wrong, all with no explanation. While the pairing screen is up, the shell
compares its clock against the `Date` response header of the very same answer
the reach probe already obtained — no second request, no time server — and
shows one calm line right below the install-location line when the clock is
**ahead** or **behind**, pointing at the automatic date/time setting. The line
describes the machine hosting the daemon and never blocks pairing nor hides
the QR (a wrong clock does not stop pairing from working right now); when the
reference is missing or unreadable it stays quiet. `OCR_DESKTOP_FORCE_CLOCK_BEHIND=1`
on the desktop shell forces the warning for deterministic screenshots
(test-only hatch).

**Start at login by default (P2-218)**: a packaged app that is not running is
the one failure no wake reaction can fix — after the first reboot, power cut
or logout, the phone simply finds no machine, with no cause shown anywhere.
So the first boot of an installed app (macOS/Windows) turns on **Start at
login** by itself — that is what lets the phone keep finding this machine —
and announces it with one calm line on the pairing screen (the QR is never
hidden). The toggle stays in the tray menu: turning **Start at login** off
there is definitive and no future boot turns it back on. Dev builds are never
touched, other platforms keep the previous behavior, and
`OCR_DESKTOP_FORCE_LOGIN_ITEM=1` on the desktop shell forces the announce for
deterministic screenshots (test-only hatch, machine untouched).

**Quiet login boot (P2-348)**: an automatic **Start at login** boot no longer
throws the main window in the owner's face. The shell tells an automatic
launch apart from a user launch — on macOS the OS itself reports the login
launch, on Windows the app registers its login entry with a dedicated
argument it recognizes on the next boot — and an automatic boot keeps the
window ready and hidden: the tray icon appears, the daemon keeps this machine
reachable, and one calm line in the boot log records the decision
(`[desktop] login launch: …`). Opening the app the normal way, clicking the
tray icon, a second launch, the global hotkey or a fresh pair invite all show
the window — exactly as it was left (maximized included, the owner's quit-time
preference is restored on that first show); dev builds and platforms without
login-item support always show. On Windows, installs that already had
**Start at login** on before this update keep the old window-up-on-boot
behavior until the toggle is applied again (turn it off and back on once in
the tray menu); on macOS the OS reports the login launch itself, so existing
installs go quiet on the very first boot after the update with nothing to
re-apply.

**Windows uninstall (P2-249)**: uninstalling the app removes the **Start at
login** autostart entry (no more boots trying to open a program that no
longer exists) and the app's own data folder under your user profile — state
files and logs included, since the install is per-user — and never touches
Documents, Desktop, Downloads or anything outside the app's own data.
**Upgrading (P3-456)** keeps everything: installing a new version over an old
one runs the old uninstaller silently, and that path carries the `--updated`
flag the uninstaller itself checks, so the data wipe only happens on a real
uninstall — your pairing and machine identity survive every update.

**macOS data wipe (P2-267)**: macOS has no uninstaller — dragging the app to
the Trash leaves the machine identity (ECDH and VAPID keys), the paired-phone
list, the shell state files and the logs folder on disk. The Help menu's
**"Apagar dados do app…"** item erases exactly the app's own data folder
(identity, paired phones, state files, logs) after a two-step confirmation —
the second step warning that every paired phone loses access — and then quits
the app; nothing outside the app's own data is ever touched.

The image carries no secrets and the relay stays a blind
router: it never sees plaintext or keys. The optional metrics endpoint
(`RELAY_METRICS_PORT`) binds loopback by default; setting
`RELAY_METRICS_BIND` to a network address requires `RELAY_METRICS_TOKEN`
(`Authorization: Bearer <token>`) — the relay refuses to boot an
unauthenticated metrics endpoint exposed to the network. The admission
ceilings (`RELAY_MAX_SOCKETS`, `RELAY_MAX_PER_ROOM`, `RELAY_MAX_FRAME_BYTES`,
defaults 1000 / 10 / 1000000) are env-configurable without recompiling and
validated fail-closed: a non-numeric, zero/negative, per-room-above-sockets
or above-16 MiB frame value makes the relay refuse to boot — reasons logged
once, exit 1, no listener. The same discipline applies to the TLS pair
(`RELAY_TLS_CERT` + `RELAY_TLS_KEY`): a mandatory pair, set both for direct
`wss://` termination or neither to serve plain `ws://` behind a proxy that
terminates TLS — one variable alone, a blank value, or an unreadable file
refuses the boot (reason cites the variable, never the path). The tuning
knobs (`RELAY_RATE_PER_MIN`, `RELAY_RATE_BURST`, `RELAY_MAX_PER_IP`,
`RELAY_TRUST_PROXY_HOPS`, `RELAY_PING_INTERVAL_S`) get the same discipline
(P2-171): a non-numeric, negative, fractional or zero value (zero stays valid
only for the proxy hops) or a value above the knob's documented ceiling makes
the relay refuse to boot — reasons logged once, exit 1, no listener — instead
of silently falling back to the default; an absent or blank variable keeps the
default. On `SIGTERM`
the drain is visible to the load
balancer (P2-145): `/healthz` answers `503` with `ok:false,draining:true`
and WebSocket upgrades are refused while the drain runs, so the balancer
stops routing new peers to the closing instance — the container
`HEALTHCHECK` therefore reports unhealthy during the drain on purpose.
`RELAY_DRAIN_GRACE_MS` (default `0`, max `2000`) delays the socket close
after the 503 so coarse-polling balancers have time to notice. The relay log
never records client addresses: the per-IP-cap rejection line carries
`ipTag`, an identifier derived per process (first 12 hex digits of
`sha256(salt || address)` with a random salt minted at boot) — two
rejections with the same tag inside one process come from the same origin,
the tag changes at every restart, and it cannot be reversed to the address
(P2-174). Log verbosity is env-tunable (`RELAY_LOG_LEVEL`, default `info`,
values `error`/`warn`/`info`/`debug` case-insensitive): only `debug` writes
the per-frame `frame in` line — keep it off on any public host, since a line
per routed message reconstructs who talked to whom and when out of retained
provider logs — and an unknown or non-string value refuses the boot (exit 1,
no listener) instead of silently falling back to the default (P2-177); the
`relay listening` line advertises the resolved level as an additive
`logLevel` field. The daemon
validates
`RELAY_URL` at boot and fails closed: only `ws://`/`wss://` URLs dial, and
plain `ws://` at a non-loopback host is refused — an invalid URL disables the
relay connection (reason logged once at boot and surfaced in `/api/health` as
an additive `relay` field) and withholds the pairing QR instead of serving one
the phone can never use; the desktop app's local mode doesn't depend on the
relay and keeps working. Runbook:
[docs/RELAY-HOSTING.md](docs/RELAY-HOSTING.md).

The image also serves the phone PWA itself (P2-188): it sets
`RELAY_WEB_DIR=/app/apps/web/dist`, so the URL you point a browser at the
relay delivers the app — the first step of the journey needs no dev server,
TLS origin or tailscale. Only static files are served (extension allowlist,
no traversal, no dotfiles, symlink-safe containment, SPA fallback to
`index.html`), the WebSocket routing and `/healthz` body are untouched, and
the static route answers `503` during the drain. A configured
`RELAY_WEB_DIR` whose directory is missing, not a directory, unreadable or
without a readable `index.html` refuses the boot — reasons logged once,
exit 1, no listener; unset keeps the old 404-for-everything behavior. An
incomplete bundle is caught too (P2-225): the boot verifies every local
script/style the entry document references exists and is readable next to
it, so a partial or stale volume-mounted copy exits 1 with a log line per
missing asset instead of serving a white screen — boot the container once
against the directory you plan to publish and confirm it reaches the
`relay listening` line. Every
200 document the static route serves is locked down (P2-192): a
same-origin-only `Content-Security-Policy` (inline style allowed — the
generated bundle injects style — plus `data:`/`blob:` images and
`wss:`/`https:` connects because the app dials the relay), `Referrer-Policy:
no-referrer` so the room URL never leaks as a referrer, `Permissions-Policy`
denying geolocation/payment/USB/serial/HID/MIDI, `X-Frame-Options: DENY`,
`Cross-Origin-Opener-Policy: same-origin` and
`Cross-Origin-Resource-Policy: same-origin` — and `Strict-Transport-Security`
only when the request actually arrived under TLS, since announcing HSTS on an
`http://` origin would lock out an operator still bringing the service up.
`RELAY_WEB_CSP` overrides the policy (must declare `default-src`, no control
bytes, ≤1024 chars — anything else refuses the boot, fail-closed); 404/405
and the `/healthz` bytes are untouched. The static route also has a
per-identity request budget (P2-195): every non-probe request spends one
token from a token bucket (`RELAY_WEB_RATE_PER_MIN=120`, `RELAY_WEB_BURST=60`,
both fail-closed with a `10000` ceiling), burst exhaustion answers `429` with
`retry-after` and the same security headers as the 200 documents, the
identity key is the P2-174 `ipTag` of the same proxy-hops-aware address the
upgrade path derives (never a raw IP), idle buckets are pruned by the
liveness sweep under a 4096-entry cap — and `GET /healthz` is never counted
nor barred, so a load balancer cannot be starved out of its own probe. Text
assets are also negotiated with gzip (P2-198): html/js/css/map/json/svg/txt/
webmanifest between 1024 bytes and 8 MiB are served `content-encoding: gzip`
when the client's `Accept-Encoding` allows it (quality zero and malformed
headers mean identity, the `*` wildcard counts as gzip), both variants carry
`Vary: Accept-Encoding`, the compressed bytes are memoized in memory capped
at 64 entries / 32 MiB (keyed by path + size + mtime, oldest discarded), and
`png`/`jpg`/`webp`/`ico`/`woff2` plus every body outside the size range stay
uncompressed — while the 404/405 answers and the `/healthz` probe remain
byte-for-byte as they were. Conditional requests close the loop (P2-200):
every 200 of the static route carries a strong `ETag` derived from the
negotiation's own stat plus the encoding — so the gzip and identity
validators always differ and a shared cache never serves compressed bytes to
an identity client — and a matching `If-None-Match` (list, wildcard `*`,
weak `W/` prefix ignored, malformed header means send) is answered `304`
with no body and no disk read, carrying the etag, `Cache-Control`,
`Vary: Accept-Encoding` and the P2-192 security headers but never
`Content-Encoding`/`Content-Length`/`Content-Type`; 404/405 and `/healthz`
keep byte-for-byte behavior and the request budget is still charged before
the conditional decision. The relay stays a blind router: no
plaintext, no keys, no room ids in any of it — only public static assets
from the allowlisted web root are ever cached or revalidated.

**Close-code-aware relay retries (P2-156)**: when the relay socket closes, the
daemon classifies the close code instead of treating every drop as a network
outage. `1013` (server busy / too many connections / room full) means the
relay is at capacity and floors the reconnect wait at 30s; `4029` (rate
limited) floors it at 60s; `1001` (draining) and `1000` reconnect on the
regular schedule; anything else (including an abrupt 1006-style drop) keeps
the P2-129 jittered backoff unchanged. The verdict shows up as additive
`closeCode`/`closeKind` fields on the `relay connection lost` log line and as
`lastClose: { code, kind }` inside `/api/health`'s `relayRetry` object — the
raw close reason is never exposed.

**Dial-error-aware relay retries (P2-260)**: when the relay cannot even be
reached — the name does not resolve, the connection is refused, the connect
time runs out, or the relay's TLS certificate is expired, untrusted or for
another hostname — the daemon classifies the dial error the way it classifies
close codes, and logs one short static pt-BR hint instead of the raw Node
message (which embeds the relay host and port). Permanent configuration
causes floor the reconnect wait at 60s and certificate causes at 5min — a
wrong address or certificate never heals with waiting, so the machine stops
hammering it — while transient blips keep the P2-129 jittered backoff
untouched. The verdict shows up as additive `lastDial: { kind, hint }` inside
`/api/health`'s `relayRetry` object, next to `lastClose`.

**Relay dial through the machine's proxy (P2-303)**: on a corporate or
university machine the only way out to the internet is a proxy — and until
now the daemon never read that configuration, so the relay link never came up
and the phone could not find the machine. The daemon now resolves the
documented proxy variables once at boot (`HTTPS_PROXY`, `HTTP_PROXY`,
`ALL_PROXY`, `NO_PROXY` and its own `OCR_RELAY_PROXY`): a valid http/https
address turns the relay dial into an HTTP CONNECT tunnel through the proxy,
while `NO_PROXY` matches and loopback relays always dial directly, and an
address that is non-textual, uses another scheme (socks, for instance) or
does not parse is discarded — failing closed to today's direct dial, never
to a guessed proxy. Since P2-311 an address carrying embedded `user:pass`
credentials is no longer discarded: the credential splits off (pure
`proxyauth.ts`) and the CONNECT carries a `Proxy-Authorization` header —
encoded once and kept out of every log, error message and `/api/health`
payload, and never persisted to disk; an ambiguous (more than one `@`) or
undecodable credential fails closed to no secret and the dial simply goes
out unauthenticated. An `https://` proxy
address is honored, never downgraded: the CONNECT itself rides a TLS session
to the proxy with standard certificate validation. A refused or silent
proxy flows through the same P2-260 dial-error classification (a proxy that
never answers the CONNECT is destroyed after a fixed budget and classified
as timed-out), so the reconnect backoff
is untouched — a proxy that answers 407 keeps that same `refused`
classification and floors, with its own pt-BR hint saying the proxy asked
for authentication and refused the credential. The verdict shows up as
additive `relayProxyState` (`direct`/`tunnel`), `relayProxyReason` (one
static pt-BR phrase) and `relayProxyAuth` (`none`/`basic`, presence only)
inside `/api/health`'s `relay` object — never the proxy address, never the
credential. The desktop shell
injects the owner's fixed proxy choice (see **Machine proxy** below) into the
sidecar as `OCR_RELAY_PROXY` when it is an http/https address, so the child
dials through the same proxy the shell uses — a socks choice stays on the
shell session, and the relay dial dials direct instead.

## CLI

```bash
node cli.mjs doctor    # full diagnostics: binaries, health, services, devices
node cli.mjs qr        # re-print the pairing QR
node cli.mjs status    # launchd services state + paired devices
node cli.mjs start     # restart services (relay + daemon + pwa)
node cli.mjs update    # pull, reinstall deps, restart — one-command upgrades
node cli.mjs token     # print the local HTTP API token
```

## HTTP API & SDK

Scripts and integrations can drive the agent on the same machine:

```js
import { createClient } from "@ocr/sdk";

const ocr = createClient({ token: process.env.OCR_TOKEN });
const { id } = await ocr.createSession();
const reply = await ocr.sendAndWait(id, "explain the auth module");
```

See [docs/api.md](docs/api.md).

JSON request bodies are capped at 1 MB by default (`OCR_MAX_BODY_BYTES`, up to
100 MB); oversized bodies answer `413`, and an invalid value makes the daemon
refuse to boot instead of silently using the default — see
[docs/api.md](docs/api.md#request-body-limit-p2-180).

Chunked uploads are bounded the same way (`OCR_UPLOAD_MAX_MB`, default 200 MB,
ceiling 2000): staged bytes per id, at most 8 concurrent ids, chunk index up to
100,000, staged ids expire after 5 minutes, and violations answer `400`, `413`
or `429` — see
[docs/api.md](docs/api.md#chunked-upload-staging-limits-p2-181).

Downloads from the machine to the phone are bounded the same way
(`OCR_DOWNLOAD_MAX_MB`, default 200 MB, ceiling 2000, at most 8 open
downloads): a file above the ceiling answers `413`, too many simultaneous
downloads answer `429` — both with a short static pt-BR phrase that never
carries the path, file name or size — an in-progress download is never
interrupted by another start, stale registrations are swept before admission
(the endpoint can never wedge at 429), and an invalid value makes the daemon
refuse to boot — see
[docs/api.md](docs/api.md#download-start-limits-p2-314).

The first pairing on a virgin daemon is only accepted while the **bootstrap
pairing window** is open: 15 minutes by default (`OCR_PAIR_WINDOW_MS`, positive
whole milliseconds, ceiling 24 h; an invalid value makes the daemon refuse to
boot). The window opens at boot and re-arms on every authenticated read of the
pairing screen, so the QR staying on screen keeps pairing available. Once the
window closed, unknown clients are rejected (audit event
`client.bootstrap-expired`) — reopen the pairing screen in the desktop app or
restart the daemon to pair a new device — see
[docs/security.md](docs/security.md).

## Architecture & security

- [docs/architecture.md](docs/architecture.md) — tunnel, chunking, services
- [docs/security.md](docs/security.md) — crypto, pairing, threat model
- [docs/troubleshooting.md](docs/troubleshooting.md)
- [docs/capacitor.md](docs/capacitor.md) — native iOS shell recipe

**Self-protecting identity file (P2-234).** `daemon.json` carries the machine
identity and the paired-devices list, so an unreadable file (truncated
pre-P2-165 write, full disk, failed manual edit) no longer crashes the daemon
with a raw syntax error that makes the machine vanish from the phone. The boot
refuses with one calm pt-BR line, moves the illegible file to a 0600
quarantine copy beside the original and exits with the documented code 78 —
nothing is deleted, the identity is never regenerated behind your back.
Restoring the quarantine file over `daemon.json` brings every pairing back;
deleting both files starts the machine over and requires pairing again. See
[docs/troubleshooting.md](docs/troubleshooting.md#the-identity-file-is-unreadable-p2-234).

**Automatic identity backup (P2-254).** The daemon keeps a recovery copy of
`daemon.json` — full identity and paired devices — as the sibling
`daemon.json.backup` in the same state directory, written with the same atomic
0600-restricted permission as the original at most once a day right after a
state save, and when the main file is ever illegible at boot the daemon
preserves it in quarantine and restores the copy automatically, so every
pairing survives without manual work.

**Dependency advisory gate (P2-269).** Every CI run audits the dependency
tree (`npm run audit:deps`): a high or critical advisory in a runtime
dependency fails the job — nothing vulnerable rides inside the signed
installer — while dev-only findings and network outages only warn; operators
exempt an advisory with a deadline in `scripts/audit-exemptions.json`
(see [docs/security.md](docs/security.md)).

**Action pinning gate (P2-278).** Every third-party action of both workflows
is pinned to a full commit SHA (`npm run check:action-pins`), so a moved
version tag can never run unreviewed code inside the job that signs and
publishes the installers; a new action is added by pinning it to a SHA from
the public GitHub API, and an unresolvable reference is exempted with a
deadline in `scripts/action-exemptions.json`
(see [docs/security.md](docs/security.md)).

## Pilot — autonomous development (24/7)

This repo evolves itself: the Pilot service ([docs/PILOT.md](docs/PILOT.md)) picks tasks from
[BACKLOG.md](BACKLOG.md), implements them with agents, has them reviewed by two independent
adversarial reviewer agents, and only merges when the deterministic gatekeeper (eval battery +
[executable constitution](docs/CONSTITUTION.md)) is fully green. Deploys are staged with health
watch and automatic rollback. Freezing: `touch ~/.opencode-remote/pilot.lock`.

## Desktop app (early)

The first stage of the [desktop vision](docs/VISION.md): an Electron shell
([`apps/desktop`](apps/desktop)) that opens the cockpit in a native window,
with a tray icon, native menus and a sandboxed renderer — no terminal, no
Tailscale. It loads the same `@ocr/web` build as the phone.

The shell runs on **Electron 44** (Chromium 152, V8 15.2, Node 24.18.1),
which requires **macOS 13 (Ventura) or later**.

Since P2-178 every external open goes through a single gate: only `http`,
`https` and `mailto` links are handed to the OS browser/app handler.
`file`, `javascript`, `data`, `blob` and any other scheme are refused on
purpose (the refusal is logged as scheme + reason only, never the URL).

P2-184 extends the same policy to the Browser pane itself: it speaks only
**http** and **https**. Navigations that start inside the pane — redirects,
meta refreshes, clicked links — are refused on purpose for every other
scheme (`file`, `javascript`, `data`, `blob`, custom app schemes), and the
guest's web preferences are forced in the main process (context isolation +
sandbox on, node integration off, no renderer-declared preload), so a page
opened there can never render local files or grant itself privileges.

**Proxy (P2-285)**: the shell follows the machine's proxy setup — the system
proxy is the default, and a fixed address from the proxy environment is
applied once at boot with loopback always bypassing it (the local daemon
bridge never routes through a proxy). Since P2-289 the owner can also pick
the proxy by hand in Settings → **Machine proxy** (system / no proxy / fixed
address): the choice is stored on this machine, and since P2-307 it takes
effect right away — the running session is reconfigured on the spot, and
when the fixed address the sidecar dials with changes the daemon restarts so
the relay link follows too (saving the same choice again changes nothing).
Since P2-303 a fixed choice also reaches the daemon sidecar (as
`OCR_RELAY_PROXY`), so the relay dial tunnels through the same proxy. Every
decision lands as one mode-plus-origin-and-reason `proxy:` line in
`desktop.log`, never the address or credentials. Since P2-350 the shell also
registers the Electron `login` event (one listener, at boot): when the proxy
itself demands authentication (HTTP 407), the shell cancels the challenge —
asking for and storing proxy credentials is out of scope — and names the
reason instead of hiding it: one `proxy auth:` line per state change in
`desktop.log`, the same verdict in the diagnostic bundle's `proxy auth:`
line, and the tray's update error names the proxy instead of a generic feed
failure while the verdict stands. No phrase, label or log line ever carries
the proxy host, a port or a credential.

Since P1-046 the window is a real two-column cockpit: the conversation stays
open in the left column while Artifacts, Browser, Files or Settings open in a
contextual pane on the right (switching panes never destroys the chat), and
the whole navigation lives behind a single view stack. On the phone width the
back button out of a conversation lands on the conversations board, not the
greeting home (P3-373; a second back — or the boot state — is the home), so
the list is always one tap away. Keyboard shortcuts
(also in the **Ir** menu): `Cmd+T` new conversation (**Nova conversa**),
`Cmd+K` command palette (**Paleta de comandos** — searches conversations and
actions), `Cmd+1..6` switch to chat / Artifacts / Browser / Files / Settings /
Mission Control, `Cmd+/` (or `?` outside a text field) the keyboard shortcuts
sheet. The native menu is Portuguese since P2-176 (matching the UI
copy), including a **Ajuda** menu with **Verificar atualizações**, **Abrir
pasta de logs** and **Copiar diagnóstico** — the tray's support actions,
reachable from the menu bar too (the update items appear only when an update
feed is configured). Since P2-276 the menu bar and the tray follow the
language chosen inside the app (Settings → Language): the shell rebuilds in
that language, falling back to the system's when no choice was made yet.

**Right-click menu (P2-235)**: right-clicking the window opens a native
context menu with the lay-user basics — **Recortar / Copiar / Colar / Selecionar
tudo** in editable fields, **Copiar** for selected text anywhere, **Abrir link /
Copiar endereço do link** for links (opening follows the same
http/https/mailto scheme gate as every other external open — a refused scheme
offers only "copy address", never "open") and up to four spelling suggestions
for a misspelled word. Dev (unpackaged) builds also offer **Inspecionar
elemento**; packaged builds never do. When there is nothing to act on, no menu
opens at all. Automated test sessions never open the menu — a native popup
would steal focus from the gate (same harness-session rule as every other
native surface).

**Downloads (P2-241)**: a download started anywhere in the shell — a link in
the Browser pane, an artifact link, a redirect — never opens a native save
dialog. Every download is checked against one pure policy, in this order: a
hermetic test session (`OCR_DESKTOP_SESSION`) never saves a byte; a scheme the
external-open gate refuses (file, blob, data, javascript — http/https/mailto
pass) is cancelled; the announced name must survive a fail-closed sanitizer
(no empty or space-only names, no `/` `\` `..` `:`, no control characters, no
Windows reserved names, 200-character ceiling — the extension is preserved)
and the announced size may not exceed **1 GB** (an unknown size never refuses
by itself). What passes lands in the system **Downloads folder** with the
name deduped against the folder (nothing is ever overwritten), is revealed
selected in the file manager and announced with at most one notification on
completion — and the app **never executes or opens** the downloaded file
(reveal-only, same as the P2-233 installer). Refusals log one path-free line
in `desktop.log`.

**Living home (P2-123)**: with no conversation selected the cockpit shows a
real home instead of a dead end — a serif greeting ("Back in action, &lt;machine&gt;",
from the same EN/pt-BR dictionary), a central composer with placeholder, a
Chat/Cowork mode toggle (Cowork pre-selects the `build` agent for the next
session), the model selector and a working press-and-hold mic (dictates into
the composer via the same transcription flow as the chat mic) on the bottom
row, and three clickable "Ideas for you" that open a new session with the
prompt pre-filled (failure surfaces an inline error, never a frozen screen).

**Design tokens & reading typography (P3-083)**: the conversation column is
capped at ~46rem and centered like the Claude Desktop benchmark, with a
purposeful type scale (15–16px body, 1.65 line-height), motion standardized
on 150/300ms ease-out tokens (fully disabled under `prefers-reduced-motion`,
including programmatic scrolls) and a six-step dark-gray ladder where every
step has one role — canvas, chrome, raised surface, hover, resting and active
borders. All color/type/spacing/motion literals live in `apps/web/src/tokens.css`.
Pane headers share one title class (P3-384): every pane (Artifacts, Browser,
Files, Mission Control, Settings, Send to agent, QR scanner) renders its `h1`
via `.pane-title` on the `--font-size-md` token step — no per-view inline
`fontSize` overrides left to drift, mirroring the `.brand-wordmark` discipline.
Pane titles are plain dictionary strings (P3-434): Mission Control's header
dropped its inline leading glyph and hardcoded English — both h1 branches
(and the dashboard iframe's accessible title) now render the same
`t("navMission")` key the rail uses, so the headers in one row stay uniform
and localized. Icons live in the rail/palette/map, not in the pane `h1`.

**Benchmark conversation list & ⌘K (P3-084)**: the sidebar groups conversations
into **Today / Yesterday / Earlier** (bounded by local calendar midnights, so
DST-change days group correctly), the open conversation gets a sharp active
state (tinted row + accent bar), truncated titles ellipsize with a full-name
tooltip, and hovering a row reveals **rename** and **archive** actions in the
timestamp's slot. Archiving is per-device (localStorage) and reversible —
archived conversations move to a collapsible "Archived" group at the end of
the list (hidden on the phone board too, with a restore action in the group).
The `Cmd+K` switcher now shows the **last known message line** under each
conversation in the search results.

**Claude-level sidebar shell (P2-124)**: the desktop sidebar is a 280px
navigation shell — a full-width **"+ New"** primary button and the section nav
(Conversations, Artifacts, Browser, Files, Mission Control, Settings —
consistent SVG icons, zero emoji) pinned to the top, the grouped conversation
list (search + badge filters + Today/Yesterday/Earlier) in the middle, and a
fixed **account footer** at the bottom showing the machine avatar/initial,
name and connection mode ("Local · this machine" / "Remote · paired"). The
footer opens the machine picker, the same overlay as the mobile header.

**Rename works on desktop (P2-323)**: renaming a conversation no longer dies
silently in the desktop app — the pencil action opens a calm in-app dialog
(prefilled field, Enter confirms, Esc cancels, focus returns to the row) that
also covers the delete and rewind confirmations, replacing the last native
`window.prompt`/`window.confirm` calls: boxes the Electron shell never
implemented and that ignored the UI language and the theme.

**Degraded first boot (P2-112)**: when the local daemon is unreachable on
first launch, the app no longer dead-ends on the pairing screen. A calm status
card — "Connecting for the first time…" for a daemon this machine has never
met, never a red "daemon fell" alert — explains that conversations, files and
artifacts sync as soon as the daemon answers, shows the automatic retry, and
keeps the purely-local data (language, theme) working (P3-436: the status card
states only what happens next — the "nothing is lost" promise is said once, in
the first-message queue card beneath it, where the user actually types) — both selects sit right
on the card and apply instantly (P3-368: the theme control shares the same
stored choice and apply path as the Settings appearance card, so the copy and
the card never disagree; P3-445: the selects wear the card's own control skin
— surface fill, firm resting border and a drawn chevron — so no native OS
select chrome leaks into the flat card; P3-429: each select sits under its own
quiet micro-label (Language / Theme), so the two controls tell themselves
apart without guessing, and focus escalates to the same fg border the queue
composer uses). "Reconnect now" gives
real feedback (spinner + trying state + result toast), and manual pairing
stays one click away. The gate sits on the same brand axis as the welcome
wizard it follows (P3-330): the serif "OpenCode Remote" wordmark is centered
above the vertically centered card stack, so the post-wizard screen reads as
the same intentional ceremony instead of a flush-left column floating in dead
space at desktop sizes. The accent glyph from the wizard's opening screen now
sits above the wordmark here too (P3-373), so the whole first-contact journey
shares one brand header — a real display mark since P3-383: the glyph renders
at ~2rem with a locked line-height and a spacing-scale beat of air below it,
never as loose body-size text. That header can never shear against the viewport top
(P3-387): when the card stack grows taller than the column — a pane open, a
short window — the degraded screen becomes a real scroll container with
overflow-safe centering, so the stack top-anchors with a scrollbar instead of
clipping the glyph and wordmark at the top edge. The pairing gate itself
(P3-423) got the same treatment and then some: in the single-column phone flow
(below the shell breakpoint, P3-441) the stacked intro, host section, paste
form and 5-row pane map can outgrow a short window and the wordmark used to
shear half-clipped at the viewport top exactly on the screen that establishes
the brand. The gate column now scrolls
internally with the same overflow-safe centering, and its brand header is
sticky — an opaque page-color strip that keeps glyph and wordmark pinned at
the top while the cards slide beneath, so the brand never leaves the screen
mid-ceremony and the paste box focus-scrolls clear of the pinned header.

**Live auto-retry line (P3-372)**: that calm card's "Retrying automatically…"
line is no longer frozen static copy. It now carries the feedback the
component always promised: seconds tick since the current attempt started
("há 12s · tentativa 3" / "12s · attempt 3"), resetting on every new attempt
so the number doubles as a quiet countdown to the next probe, and the shell's
attempt counter rides along once it exists. The ticking segment appears from
  the first full second (no awkward "há 0s" first paint) and uses tabular
  numerals (no per-second jitter); it is hidden from screen readers so the
  status live region is not re-announced every second. Past 90 seconds
  (P3-417) the segment itself switches to minutes ("há 2 min" / "2 min"),
  driven by the same clock as the escalation title — the card never shows a
  raw "há 214s" beside the title's "há 3 min" again, two watches that disagree
  about the same wait. Since P3-454 the welcome wizard's agent step renders
  this exact line and escalation for the same shell state — the step-2 card
  promises "this screen keeps trying on its own," and that promise is now
  backed by the same visible feedback while the user is still onboarding (the
  escalation's "Open diagnostics" stamps the welcome flag and opens the
  Settings help section, so leaving onboarding for it is an explicit choice,
  never a dead end).

**One calm recovery path once escalated (P3-385)**: when the calm card
escalates after a minute of silent retrying ("No answer from the local daemon
for 1 min" + "Open diagnostics"), the standalone orange "Reconnect now" button
no longer stacks directly beneath it as a second, same-weight call to action.
The reconnect action folds into the escalation block — demoted to a quiet text
link beside the diagnostics button, keeping its full feedback contract
(spinner, trying state, result toast) — so the escalated column shows exactly
one primary recovery path.

**A data folder that refuses a write names itself (P2-346)**: on a first boot
whose data folder cannot take a write — no permission on the folder, a
read-only volume, a full disk — the old journey never said so: the local
daemon silently failed to persist its identity and the calm card kept
promising "Retrying automatically…" with no cause. The shell now runs ONE
storage probe at boot (it writes and deletes a small temp file in the app's
data folder, before the local daemon starts) and records the verdict in
`desktop.log`; the verdict also rides the pairing state into the calm card,
which replaces the auto-retry line with one short sentence naming the real
blocker — "o app não tem permissão para gravar na pasta de dados dele" (no
write permission), "a pasta de dados do app está somente leitura" (read-only
volume) or "o disco deste computador está cheio" (disk full) — instead of
promising a retry that can never succeed. The phrase never carries a path, a
user name or the raw system error, and a folder that answers fine (or a
payload without the verdict, e.g. an older shell build) keeps the card byte
for byte as before.

**Escalation that respects the surface (P3-394)**: the escalated card's detail
copy never asks anyone to open a terminal. On the desktop shell it points at
the in-app "Open diagnostics" button in the same block (the report is copied
from inside the app); on the phone it points back to the computer itself or to
pairing another device manually — both locales written, chosen by the same
desktop-shell verdict the app already computes.

**A missing agent server comes with the whole install journey (P3-392)**: when
the classifier's "unreachable" verdict is the never-installed split (connection
refused AND no opencode binary on this machine, P2-149) the desktop shell stops
showing the generic "check that opencode is installed (opencode serve)" line —
which sent laypeople to a terminal — and resolves the notice to a dedicated
title instead: "The agent server is not installed on this machine". The calm
card (and the welcome wizard's agent step) then carries three real actions:
"Copy install command" puts the official per-platform one-liner on the clipboard
(macOS/Linux: `curl -fsSL https://opencode.ai/install | bash`; Windows:
`irm https://opencode.ai/install.ps1 | iex`), "Open install instructions" opens
the official docs through the shell's external-link gate, and "Check again"
re-runs the shell's health poll and always lands in a terminal state — the
notice goes away by itself once the install finishes, never a permanent
spinner. The phone keeps the previous generic copy with no actions. For
deterministic visual evidence on machines that DO have opencode, the daemon
honors the `OCR_OPENCODE_MISSING=1` test hatch, which forces the binary-absent
half of the split (the upstream probe itself stays real).

**A missing model credential comes with the whole setup journey (P3-396)**: the
composer's model-readiness hint (P2-210) used to tell the reader to "ask
whoever manages the machine" to add a provider credential — on the desktop
shell that person is the one sitting at the computer. When the shell bridge is
present and the verdict is `no-provider` or `no-model`, the hint now resolves
to dedicated copy that speaks to the reader and carries three real actions:
"Copy login command" puts the official `opencode auth login` on the clipboard
(the CLI command is uniform across platforms), "Open setup instructions" opens
the official provider docs through the shell's external-link gate, and "Check
again" re-probes the verdict and always lands in a terminal state — the whole
hint disappears by itself once the credential is in (never a permanent
spinner). The phone keeps the daemon's own sentence with no actions (per-
surface copy keys, never one key on two surfaces). `OCR_MODEL_BLOCK=1` on the
daemon remains the documented hatch forcing the `no-provider` verdict for
deterministic screenshots.

**Local first boot never shows the pairing wall (P3-331)**: once the desktop
shell proves the daemon on this machine (local mode), the verdict is sticky
for the whole session — poll gaps and degraded states no longer resurrect the
full "connect to another machine" ceremony on a machine that pairs by itself.
The manual escape hatch gains a quiet "Back" link to the calm status card, and
a first boot whose auto-connect failed now retries by itself as soon as the
daemon answers again (on a 15s backoff, not a busy loop), landing straight on
the home/chat surface instead of dead-ending behind the manual pairing wall.
Asking to pair manually from the calm card always shows the paste/scan form —
the sticky local mode never hides it — and Retry on a failed connect
reconnects a stored pairing verbatim before re-arming the auto-connect.

**Menu actions explain themselves at the gate (P3-328)**: the Go menu's pane
items (⌘1–6) stay enabled while the pairing gate is up — the shell has no
reliable mirror of the renderer's connection phase to disable them with — but
pressing one is no longer a silent no-op. Every dropped action (panes, new
chat, command palette) surfaces a transient toast on the gate screen itself —
"Pair with your machine first — the panes unlock once connected." — in the
app's language, auto-clearing after 4s and never blocking the pairing
ceremony.

**When the local engine wedges alive, the same calm card says the app is on
it (P2-324)**: while the shell watches a daemon that stopped answering and
reanimates it automatically, the card shows a quiet "restarting it
automatically — nothing to do for now" line (and an honest "automatic
restart is paused" if the recovery budget is spent), in the same band and
tone as the exit notice.

**First-run welcome (P2-148)**: the very first desktop launch walks through
three steps — what the app is (one sentence), the local agent's live state
(reusing the calm degraded-journey copy and the P2-138 upstream notice), and
the phone-pairing invitation with an explicit "do this later". The agent step
carries the gate card's full retry contract (P3-454): while the card promises
"this screen keeps trying on its own" it renders the same live
"Retrying automatically… há 9s · attempt 3" line and, after the shared 60s
threshold, the same escalation block — whose "Open diagnostics" escape stamps
the welcome flag and opens the Settings help section instead of dead-ending
mid-onboarding. It opens with
the product identity (P3-340) — the accent glyph above the serif "OpenCode
Remote" wordmark, the same mark language as the P2-123 home greeting, a mark
the pairing and degraded first-contact screens now share (P3-373). The
pairing step asks only once (P3-337): the card heading is the single title,
and the inline section beneath it carries just the live QR/status. While the
QR is being minted that section shows a shimmer skeleton instead of a bare
text line, and if it has not landed after 20s the wait resolves to an inline
error with a retry (P3-333) — "Do this later" stays the calm exit either way.
Both non-ready states say where the QR comes from — "generated by this
machine's local agent" (P3-329) — so a first boot with the daemon down is
never an unexplained spinner; the error block pairs the retry with a labeled
"Pair manually" escape that leaves the wizard straight into the manual
paste-code ceremony (the path that used to hide behind the unlabeled link on
the previous screen), and explicit manual intent forces the local
auto-connect mode off there so the paste form can never be swallowed
(P3-332 rule). When the agent step's connection card already knows the local
agent is out, the QR step fails fast instead of holding the skeleton for the
full window (P3-412): the error block names the agent as the cause — the same
signal that card renders — while the auto-connect is still in flight the QR
can land any moment, so only the settled non-healthy states skip the wait.
That branch also self-heals in place (P3-443): when the shell carries the
restart bridge, the bare retry is replaced by the accent "Reconnect now" —
the action that actually fixes the cause, wearing the same identity as the
step-2 card — while a boot without the bridge keeps the retry.
The manual escape lands on a ceremony that matches the state it is reached
from (P3-427): with the local agent down, the manual screen drops the
daemon-assuming intro, the QR-scan entry and the phone-pairing entry — all
three promise a QR the down agent cannot mint — and renders the agent-down
verdict card with its own accent "Reconnect now", so the recovery no longer
hides behind the header's quiet Back.
The step
indicator reads as part of the brand block — centered under the wordmark — and
progress is three quiet dots rather than a caps caption: the active step is an
accent pill, past steps a soft accent fill, future ones the resting line, with
the "Step {n} of 3" copy kept as the group's accessible label (P3-421; the
done fill went accent-soft in P3-451 — the former strong-line fill was
indistinguishable from the resting line at 6px). The
first two steps carry their quiet "Skip" inside the card's action row,
right beside the primary action, so escape and progress read as one unit
(P3-374); the final step has a single, in-context way out — "Do this later"
(or "Done" once paired) — so one action never shows two differently-labeled
exits (P3-338). Finishing or
skipping stamps a flag in the renderer's localStorage (no IPC, no
main-process change), so existing users — including everyone upgrading with a
stored pairing — never see it. It renders as a single full-screen surface: no
banners, no pairing overlay (P2-108 rule).

**Upstream notice (P2-138)**: the daemon can be healthy while the agent server
it proxies is not (`opencode serve` not installed, wrong port, changed
password). `/api/health` carries the classified verdict (`opencode.state`:
unauthorized / unreachable / timeout / unhealthy) and the desktop shell
forwards it to the renderer over the same channel as the version fields. The
calm first-boot card and the new **Agent server help** section at the top of
Settings then say exactly what happened and what to do — as one block inside
an existing surface, never a second banner — with a secondary button that
opens that help section straight from the first-boot card. The daemon's own
reason/hint strings render as secondary text only; no tokens or secrets are
ever part of the displayed copy.

**Benchmark pairing journey (P2-106)**: below the shell breakpoint (P3-441)
the manual pairing screen is a narrow (~420px), vertically centered column
with a one-sentence intro and two titled
sections — **On this computer** (host entry, P3-435: the caps label names the
direction; the card below keeps the action name, "Pair a phone (remote
device)") first and
**Connect to another machine** (scan/paste, this device as client) second
(P3-334): on the desktop, pairing a phone is the primary story, so the host
entry leads and the client ceremony reads as the secondary option (the phone's
own screen is unchanged — it never renders the host entry). From the shell
breakpoint (1024px) the same ceremony composes for the desktop (P3-441): the
intro, the two sections and the error block stay in the action column while
the 5-row pane map moves beside them as a support column — a ~960px
two-column composition, vertically centered, so a 1440px window no longer
renders the phone column with ~70% of it empty and the map's last row
(Configurações) no longer clips at the fold. The brand header stays a direct
child of the scroll container, outside the composition, so its sticky block
(P3-423) keeps the full-height containing block. Each render of the
ceremony has exactly ONE accent-filled action, owned by the path it leads
with (P3-415, `lib/pairlead`; docs/PRODUCT.md: accent = the screen's highest
action): with the local agent down, the verdict card's "Reconnect now"; when
the host entry renders (the add-machine ceremony), the entry itself — a
leading phone tile in the accent fill, the glyph the paired rail's "pair a
phone" slot wears, on a card with an accent edge; only when the paste form is
the ceremony's sole path does its submit wear the shared accent fill (P3-433,
the same identity as the wizard's "Começar" and the reconnect card —
P3-449/P3-450). Everywhere else the submit is the solid secondary: the card's
surface, a firm border and the full-contrast semibold label — an enabled
control that is simply not the loudest (never the recessed grey chip the
first P3-415 attempt shipped, which read as a disabled ghost beside the
error) — still one step above the quiet scan option (P3-366). The scan option acquires the
camera once per opening (eval-09): the screen behind it re-renders on every pairing-state
push, and that no longer restarts the camera — the preview does not flicker and a dead
feed stays on its unavailable panel with the paste action. When the local agent is
down (P3-427), the scan entry and the host entry disappear from this surface
entirely — the QR they promise is minted by the daemon that is out — and a
calm verdict card ("The local agent is not running.") carries the reconnect
action in the same block; the paste form stays, since a code from another
machine already running the app is the only path that can work here. The full
ceremony — intro, host entry and scan option — returns the moment the daemon
answers again. The host entry
(also in Settings) reads as a button: a trailing chevron and a hover that
fills the row (P3-335) — it is the only host-pairing action, so it must be
discoverable at a glance. It carries no inner border (P3-370): one container
per idea, the section card is the only frame. An invalid pairing code
renders a styled error block with an inline helper showing the expected
`opencode-remote://pair?…` format (announced to screen readers). The verdict
lives in the form itself on every surface that hosts it (P3-410) — the
manual ceremony, the QR scan and the add-machine screen — so a garbled paste
always answers where the code was typed instead of depending on the parent
screen's state; a code from a different protocol version says exactly that
("this pairing code is from a different app version") with its own recovery
line, where the submit used to fail silently. An empty
paste box is answered the same way instead of dead-ending (P3-361): "Pair"
stays live, the form shows an inline "paste the code first" hint with focus
moving to the field, and the hint clears as soon as typing starts. A rejected
submit also flags the field itself (P3-431): while the invalid-code error
stands, the paste box carries the danger border and its keyboard focus ring
reads danger instead of the global accent — the field no longer signals
"valid/focused" sitting right above the red verdict; typing dissolves both. The
App-level verdict for a garbled `#/pair?…` deep link flags the field the same
way (P3-428), so the red block never sits below a paste box still wearing the
green accent ring. On the
first-run QR splash "Pair later" is now a quiet text link — the QR is the only
primary element on that screen. The paste field reads as the same care
(P3-369): a compact two-row mono box with the resize grip removed, spellcheck
and autocorrect off, sized for the one `opencode-remote://` URI it receives
instead of a raw four-row browser textarea. The brand header sits centered on the same
axis as the first-run welcome wizard (P3-339), so the unpaired journey reads
as one product, accent glyph included (P3-373). The "pair a phone" QR dialog
wears the same header (P3-373, eval-09): the accent glyph over the serif
wordmark replaces the P1-050 splash's app icon over a sans title, so the
desktop's primary pairing moment no longer switches brand language.

**Live auto-connect state (P3-332)**: in local mode the pairing screen no
longer sits idle while the copy promises the shell "connects by itself" — a
calm status card shows the attempt in flight (pulsing dot, "Looking for the
local daemon…" / "Connecting to the local daemon…", and a short hint that
nothing needs to be typed or scanned). "Retry" re-arms the auto-pair when the
daemon is slow to come up, the manual paste/scan ceremony stays a
deliberate action ("Add machine" / the degraded card's "pair manually"), and
adding a machine explicitly never gets swallowed by local mode.

**Auto-preview (P1-072)**: when the agent brings up a local site (http.server,
vite, a dev server…) and mentions `http://localhost:<port>` in its reply, the
Browser pane opens by itself next to the chat, pointed at that URL, rendered
as a real sandboxed webview — scroll, click and form edits are live. The URL
bar is editable and its header/bar actions draw the shared SVG icon set
(P3-452): the refresh icon reloads, the maximize icon toggles the pane to ~80%
width and back, and the back arrow returns to the chat. A load failure shows
an error and the reload button instead of a blank pane.

**Mission Control** (Cmd+6) is a navigable post-mortem of the pilot's
autonomous runs: one card per agent task (goal, progress, wall-clock effort,
ETA while running) parsed from the real `pilot.log`/`events.jsonl`, plus a
forensic timeline per task — every builder decision, reviewer verdict, gate
failure (with output tail) and deploy navigable, the post-deploy screenshots,
a live dashboard shot via the browse surface, and a **Take over** button that
attaches Terminal to the agent's own opencode session for human handoff.
The self-serve mission card at the top reads coherently in every state (P3-418):
with no mission defined the heading is the neutral "Mission" (not "Active
mission") above conversational body copy in the interface font — the mono
code-block treatment stays reserved for real meta lines like the repo URL.
Behind the unpaired gate the same empty card defers its guidance (P3-446) and
names the truthful offline path (P3-426): the first-message box on this screen
already accepts the mission text — it becomes the first chat message once the
daemon connects — while the chat path stays deferred to after pairing, since
Conversas is the one pane that needs it.

**Unread badge (P3-053/P2-150)**: when a message lands in the open conversation
while the window is in the background — or while you are scrolled away from
the tail — the app icon shows the indicator: a count on the macOS dock / Linux
and a green overlay disk on the Windows taskbar icon. Focusing the window or
jumping back to the tail clears it.

**Agent-reply notification (P2-326)**: when the agent replies while the window
is out of focus, a native notification says so at most once per minute — it
never carries message content, and clicking it brings the window to the front.

**Pending-approval notification (P3-399)**: when the agent stops to wait for
your approval and the window is in the background, a native notification says
an ask is pending — at most once per minute, never carrying the command, the
path or the conversation title, and clicking it brings the window to the
front.

**Window title names the conversation (P3-465)**: every window of the app
reads just "OpenCode Remote" in the OS — Windows Alt+Tab and the taskbar, the
macOS Window menu, screen readers — with no hint of which conversation is
open. While a conversation is open in the Conversations pane, the window (and
the PWA/browser tab) titles itself **Conversation title — OpenCode Remote**;
outside it (home, another pane on top, the pairing gate) or with no
conversation open it falls back to the bare app name, exactly the static
`<title>` the page always had. The conversation's title is resolved from the
sessions list when the conversation opens — refreshed whenever a turn of the
active conversation ends, so the name the agent derives from your first
message lands without re-entering it — control characters are stripped and
the title is cut at 60 characters with an ellipsis. Nothing changes inside
the page: Electron passes the renderer's `document.title` through to the
window.

```bash
npm run build --workspace @ocr/web       # build the UI once
npm run build --workspace @ocr/desktop   # compile the shell (TypeScript main process)
npm start  --workspace @ocr/desktop      # open the window
npm run dist --workspace @ocr/desktop -- --dir  # package web UI + daemon sidecar
```

During web development, point the shell at the Vite dev server:
`OCR_WEB_URL=http://localhost:5173 npm start --workspace @ocr/desktop`.
`npm run dist` is self-sufficient: it builds the web UI and the shell
(TypeScript + daemon bundle) before packaging, so the command also works on a
clean checkout.

**Packaging (P1-050)**: `npm run dist --workspace @ocr/desktop` now also
produces distributable DMGs — **`OpenCode-Remote-<version>-arm64.dmg`** and
**`OpenCode-Remote-<version>-x64.dmg`** (P2-191: both architectures declared
in the electron-builder mac targets; the branded
installer window, semantic version in the About panel and in the DMG file
name) — and `npm run dist:smoke --workspace @ocr/desktop` verifies the
bundle **and** the DMG artifact. Local builds are ad-hoc signed with hardened
runtime and the shared entitlements (`build/entitlements.mac.plist`) — a
downloaded copy is blocked once by Gatekeeper (macOS 15+: **System Settings →
Privacy & Security → Open Anyway**; macOS 14 and older: right-click → **Open**);
afterwards the app behaves like any installed app. P2-169: the first time you record a voice
message or scan the pairing QR, macOS asks for **microphone** and **camera**
permission — grant both, or the signed build silently blocks those features
(denied by mistake? System Settings → Privacy & Security → Microphone /
Camera → enable **OpenCode Remote**, then reopen the app). P2-182: the shell
grants **camera, microphone and fullscreen only to its own interface** — any
page loaded in the Browser pane has every permission request (camera,
microphone, geolocation, notifications, MIDI, HID, serial, USB…) **denied on
purpose**, so a third-party site can never trigger an OS permission prompt in
the app's name. Tag releases ship both DMGs, the per-arch zips,
`latest-mac.yml` and the update feeds on GitHub
(`.github/workflows/release.yml`); the release's
signing preflight notarizes only when a Developer ID certificate and the
Apple credentials are actually configured (see *Desktop app installer*). The
same release pipeline ships the **Windows NSIS installer**
(`OpenCode-Remote-Setup-<version>.exe` + `latest.yml`) from a `windows-latest`
runner — unsigned (SmartScreen, see the Windows section above) until the
`WIN_CSC_*` signing secrets are configured; the smoke check validates the
setup exe and the metadata on any OS, no Windows required.

**Auto-updates with consent (P1-050)**: the packaged shell checks the daemon's
loopback updates folder (`http://127.0.0.1:8792/__ocr/updates/` — a versioned
folder served by the same local daemon, no new network surface) at boot and on
demand from the tray (**Check for updates**). P2-155: while the app stays open
(even with the window closed to the tray) it also rechecks on its own roughly
every 6 h — ±10% jitter — and backs off from 15 min up to the 6 h cap while
the feed is unreachable. P2-264: before that scheduled recheck starts a
download, the shell measures the free space of the volume hosting its data
directory — when it cannot fit the package plus the unpacked copy (plus a
documented headroom), or the space cannot be measured at all, the check is
postponed: the tray says `Update postponed — not enough disk space`, one line
lands in `desktop.log`, and **freeing disk space (or clicking Check for
updates) unlocks the update** on the next tick — nothing is cancelled,
deleted or installed behind your back. P2-270: when the installed version
itself keeps dying before its window — the one failure no dialog can survive
— the shell counts the consecutive openings that never reached a useful
window and, past a documented floor, suspends the automatic update check for
that execution, flags the tray and asks the owner one question offering the
existing ways out (**Copiar diagnóstico** or **Seguir assim mesmo**); it
never rolls back, uninstalls, deletes or installs anything, and the record
heals itself the first time the window truly opens again. P2-291: while that
verdict stands, the update guard refuses to re-download or re-offer the very
version the feed keeps advertising when it is the one running — the tray
gains one **OpenCode Remote — retomar atualização automática** item that
records your release and re-checks immediately, so a genuinely new version
flows again.
P2-098: when that staged feed is
absent — the normal case on a plain DMG install — the shell falls back to the
public yml feed attached to the latest GitHub release, so the tray still
reports "update available" on third-party machines. P2-131: that fallback is
platform-aware — a Squirrel.Mac JSON feed on macOS, `latest.yml` on Windows,
and no feed at all on other platforms (the whole check stays `disabled` with
zero network requests there) — and `OCR_PUBLIC_UPDATE_FEED` remains an
absolute override that ignores both the platform and the architecture.
P2-191: on macOS the feed file follows the architecture the app runs as —
`update-mac-arm64.json` on Apple Silicon, `update-mac-x64.json` on Intel, and
the legacy `update-mac.json` (arm64 content) for anything else — so an Intel
Mac can never be handed the arm64 zip. The two platforms update differently: on
**macOS** the public fallback is a real Squirrel.Mac JSON feed (P2-146), so
the release downloads in the background and the consent dialog applies it —
the download only completes on a Developer ID signed build (P2-136), while
ad-hoc signed installs stay manual; on **Windows** there is no
download engine yet (Squirrel.Windows support pending), so a yml feed resolves
to `update-available-manual` and an explicit **Check for updates** click opens
the release page — at most once per version per session, and never
automatically at boot (the boot decision is log/tray only, P2-131) — nothing is
downloaded or installed behind your back. The fallback triggers for
the packaged default only — a feed pointed at explicitly via `OCR_UPDATE_FEED`
never produces an outbound request behind your back. When a newer `feed.json`
is found on macOS, the release downloads in the background and a consent dialog
offers **Restart now / Later** — nothing installs without an explicit click, a
deferred version is not re-offered during the session, and repeated checks
never stack stale offers. P3-393: the dialog now speaks the same language the
rest of the native shell speaks (menu/tray vocabulary — the in-app language
choice wins, then the system locale), interpolates the offered version and
appends the release notes the feed carries under a "what's new" line — markup,
control characters, paths and addresses are stripped first (fail-empty: a
notes-less feed shows the base detail only), so what you read is exactly what
changed before you restart. Staging a release is a plain copy:
drop `<version>/` with the artifact under `~/.opencode-remote/updates/` and
rewrite `feed.json` (see `docs/troubleshooting.md`). P2-161: the port recorded
in `feed.json`'s absolute loopback `url` is resolved when the route serves the
document, not when the release is staged — after a fallback-port boot
(8793–8796) the daemon retargets the url at the port it actually bound, so the
feed is found and the download lands; artifacts (`zip`, `dmg`, `exe`, `yml`,
`blockmap`) are streamed verbatim and `latest.yml` is never rewritten (its
`path` field is relative to the feed's own address). Dev runs stay opt-in via
`OCR_UPDATE_FEED`.

**Crash reports & diagnostics (P1-050)**: fatal main-process errors and
renderer crashes land as timestamped files under
`~/.opencode-remote/pilot/client-logs/` (newest 20 kept). Settings gains a
**Diagnostics → Copy diagnostic** card that puts a support bundle on the
clipboard — app/electron versions, platform, daemon state, the last desktop.log
and daemon-sidecar.log lines (20, P2-163) and the crash-file names. Since
P2-345 the bundle also carries the verdicts that explain the two most common
support questions: `update rollout:` (the gradual-release decision of the last
update check — offered/deferred with its stable reason, never the installation
id, the bucket or the percentage), `relay link:` (the closed-set state of the
daemon↔relay link from the last pairing tick — why the phone cannot connect)
and `sidecar wedge:` (the wedged-daemon verdict in effect), and since P2-350
`proxy auth:` (whether a network challenge came from the proxy). No secrets: the
apiToken, allowlist and pairing URI are never included (the sidecar log is
already redacted on disk), and the new lines follow the same privacy contract
— no installation id, bucket, URL, host, port or relay instance id. Since
P3-407 the whole bundle also passes through a redaction pass before it leaves
the app by any path — pairing URIs, `Bearer` credentials, long token-like
runs, control characters and the home-folder prefix (which names the account)
are scrubbed by `diagredact.ts` — and the same card (plus the Help menu)
offers **Save to file**: a native save dialog defaulting to a dated name in
Downloads, written atomically with a 0600 permission. The toast confirms
success or failure in plain words — it never carries the file path.

**One shell per userData (P2-069)**: launching the app while an instance is
already running simply focuses the existing window — a second copy never
paints its own (possibly white) window. Every boot writes an instance record
into its `userData`; if an older instance of the *same* userData is still
alive with an earlier start, the new boot logs a `possible zombie instance`
warning to `desktop.log` so a leaked shell (e.g. one whose keeper/parent died)
is diagnosable from the **Open logs folder** item. Hermetic harness launches
(`tools/desktop.mjs`) additionally watch the keeper's pid and quit by
themselves when it disappears, so killed test runs can no longer leak
Electron instances.

The desktop shell boots the daemon as a **sidecar**: on launch it spawns the
daemon — in packaged apps a single-file CJS bundle shipped at
`resources/daemon/index.js` (built with esbuild during `npm run build`; the
`/dashboard` route is served from a `dashboard.html` shipped next to it, since
the CJS bundle has no `import.meta`; dev checkouts run the TypeScript source
via the workspace `tsx` install, and `OCR_DAEMON_ENTRY` overrides both) — waits
for `GET 127.0.0.1:8792/api/health`
to answer **with an authenticated 200** before showing the UI, and terminates
the child on quit — gracefully on both platforms since P2-315: the stop
request rides the spawn IPC channel (a local pipe, no port) into the same
drain SIGTERM runs, with the fixed signal walk kept only as the fallback when
that channel is not connected. The health probe challenges the responder unauthenticated first and only
sends the bearer token to something reproducing the daemon's 401 signature, so a
generic 200-anywhere process squatting on the port is never trusted nor fed the
token. A daemon already on the port (launchd/CLI install) is reused only when
the 0600 state file yields the token that proves its identity — otherwise the
shell spawns its own. Override the port with `OCR_DAEMON_METRICS_PORT` (falls
back to `OCR_METRICS_PORT`); the spawned child binds exactly the port the shell
polls. The dashboard HTML never carries the apiToken: authenticate with the
token box (or `?token=`, stored in localStorage) or exchange the Bearer token
once via `POST /api/session` for a 12-hour HttpOnly `ocr_session` cookie that
authorizes `/api/*` until the daemon restarts.

**Honest agent-server health (P2-135)**: `/api/health` keeps the legacy
`opencodeHealthy` boolean and now also exposes an additive `opencode` object —
`state` (`unknown` until the first probe, then `ok`, `unauthorized`,
`unreachable`, `timeout` or `unhealthy`), a short `reason`, an actionable
pt-BR `hint` and the `checkedAt` timestamp of the last probe. The classifier
distinguishes what used to collapse into one generic failure: server not
installed, wrong port, refused token (401) and a slow/hung server now each
carry a specific reason. Since P2-149 the `opencode` object also carries
`binaryFound` and `binarySource`: `binaryFound` is true when an executable
`opencode` binary exists on this machine (resolved from `PATH` plus known
install locations once at boot, refreshed at most once a minute while the
upstream is unreachable), and `binarySource` is `"path"`, `"known"` or `null`
depending on where it was found — so a refused connection reads as "start the
server" when a binary exists and as "install opencode first" when it does not.
Since P3-395 the known locations also cover the runtime managers: on macOS and
Linux the daemon probes `~/.bun/bin`, `~/.local/bin`, `~/.npm-global/bin`,
`~/.local/share/pnpm`, `~/.volta/bin` and the node versions nvm and mise keep
under the home directory, so an app opened from the Finder (which inherits a
minimal `PATH`) still finds what the terminal finds; on Windows the npm folder
under `APPDATA` and the pnpm folder under `LOCALAPPDATA` join the search.
No absolute path, token or password ever appears in `reason`, `hint` or the
payload — only the boolean and the origin. The "opencode is DOWN" push uses the
classifier's hint as its body (prefixed with the machine name), so the phone
tells you what to do instead of repeating a fixed phrase. The full contract
lives in `docs/api.md`.

**Zero pairing on the host machine**: the desktop shell treats the daemon on
the same machine as one trust domain (loopback, same user, 0600
`daemon.json`). If that daemon proves healthy at boot — the shell's
anti-squatter 401 challenge followed by an authenticated 200 — the app opens
straight into the chat: no pairing screen, no QR, nothing to scan (P1-070).
The QR ceremony only exists for remote clients: it appears when no local
daemon is reachable, or on demand via **Settings → Pair a phone (remote
device)** or an `opencode-remote://` deep link. When a phone still needs to
pair on first run, the QR opens with a proper **welcome splash** (pt/en): the
product value up front and a three-step onboarding promising the first real
value in under a minute. The manual QR/paste screen remains as a fallback
(machines switcher → add machine). On the desktop, **paste/deep-link is the
primary path** — pointing a camera at another screen is a circular flow — and
the in-app scanner is a visible state machine (looking → live preview →
unavailable) that always offers the paste fallback; an empty camera feed
(capture device with no signal) resolves to the unavailable state instead of
rendering the device's own OSD placeholder.

**Direct local connection (P1-061)**: on the host machine the desktop app
skips the relay entirely — it dials the daemon's loopback WebSocket
(`ws://127.0.0.1:8792/ws`, authenticated with the local token from the 0600
state file). Deploy kickstarts of the relay no longer interrupt a running
session, and after any reconnect the open conversation is refetched so
messages produced during the gap show up without a resend. Remote access
(phone, away from home) keeps using the relay as before; the current wire is
shown in Settings → About ("Connection: direct (local) / via relay").

**Pairing deep links**: the packaged desktop app registers the
`opencode-remote://` protocol with the OS (macOS/Windows). An install or
invite page can open the app with an `opencode-remote://pair?v=2&…` link and
it pairs itself through the same path as pasting a code — no QR scan. The
invite link works with the app closed on both systems: clicking it launches
the app and lands on the pairing screen. Links
are validated in the shell (pair action, protocol version 2, query capped at
4 KB, safe character set) and everything else is ignored. The registration
only happens in the packaged app; a dev run never claims the OS handler.

**Self-healing sidecar**: if the spawned daemon dies at runtime (crash, OOM,
stray kill), the shell respawns it automatically with a growing backoff —
5s, then 15s, then 45s. The failure counter resets as soon as `/api/health`
answers 200 again, so an isolated crash never escalates. After 3 consecutive
failed attempts the shell gives up (logging
`[desktop] daemon sidecar gave up after 3 attempts`), shows a persistent
"local daemon is down" warning in the UI through the pairing-state channel,
and an authenticated daemon that appears on the port (e.g. a launchd install)
is adopted instead of spawned on top of. Restarting the app always resets the
cycle — and the tray's **Restart daemon** action (below) does the same without
relaunching.

**Honest degradation when an adopted daemon vanishes**: when the shell reuses
an external daemon (a launchd/CLI install already answering on the metrics
port) there is no child to respawn and no budget to exhaust — losing it is
never terminal. The shell probes the daemon with an infinite backoff
(5s → 15s → capped at 30s) and the UI shows a yellow
"Reconnecting to daemon… (n)" banner (`role="status"`) with the attempt
counter; no QR overlay can open from this state and no child is ever spawned
against the external supervisor. When the daemon answers again, the banner
disappears and the previous session is picked up with **no re-pairing** — the
desktop never rewrites the 0600 state file and never adds allowlist entries.
The red "daemon is down" banner is now only for the hosted sidecar give-up
case and carries a **Reconnect now** button wired to the same restart as the
tray action — so a daemon `kickstart`d by a deploy no longer leaves the app
stuck on the pairing screen.

**Wake-from-sleep reaction**: when the machine returns from sleep and when the
session unlocks (macOS/Windows `powerMonitor` events), the shell reacts
instead of waiting for a backoff that may already be exhausted: if the daemon
answered healthy at the last poll, an immediate health probe confirms it; if
the sidecar's respawn budget is exhausted — or the retry the backoff scheduled
sits more than 30 s away — the daemon is restarted on the spot (the same
restart the tray action uses); everything else probes immediately too. Each
event is handled at most once per 10 s window — repeat events inside the
window are dropped silently, so waking up never floods the log — and each
handled event writes exactly one `[desktop] wake event (…)` line with the
action and the reason. Platforms without the OS signal keep the previous
behavior unchanged, no new periodic probe is introduced, and pairing is never
touched by a wake: no re-pairing, no allowlist or state-file writes. Since
P2-349 the daemon catches the wake on its own when no shell is there to
report it (a CLI boot, or the shell that has not come up yet): the 60s
upstream probe tick notices a clock gap above three of its own intervals,
bumps `ocr_wake_detected_total`, logs one `wake detected` line with the gap
in seconds and anticipates the relay reconnect through the exact same P2-327
gate (a relay-close backoff is still honored and the 10s throttle absorbs a
double call from shell + daemon without a second socket).

**Keep awake while the agent works**: the other half of the sleep story — a
long run requested from the phone no longer dies because the machine drifted
into idle sleep mid-turn. The web UI derives how many agent sessions are busy
and pushes only that count to the shell; while at least one session is busy
and the tray checkbox **Keep awake while the agent works** is on (the
default), the shell holds a `powerSaveBlocker` in the
`prevent-app-suspension` mode, so an unattended Mac/PC stops dozing off while
the agent works. The choice is persisted atomically in `userData`
(`keep-awake.json`), one hold/release transition logs exactly one line, at
most one blocker is ever alive, and a documented ceiling releases the hold
after 4 continuous hours of the same busy period (it re-arms on the next
idle→busy transition). Malformed pushes never hold the machine: invalid input
always releases. Note the platform limit: on macOS, **closing the lid still
suspends the machine** — the blocker only suppresses idle sleep, it does not
defeat a closed lid.

**Daemon/app version mismatch banner**: because the shell adopts an external
daemon (launchd/CLI install), it can end up talking to a daemon older than the
app itself — the symptom for a lay user is random breakage, not a clear
message. The shell now reads the daemon's version from the same authenticated
`/api/health` probe it already uses and, when the daemon's major differs from
the app's or the daemon is simply older (a `-dev` suffix is tolerated, a daemon
minor ahead is fine), shows a non-blocking yellow strip: "Daemon vX · app vY —
reinicie o daemon" ("restart the daemon"), with the same **Reconnect now**
one-click recovery button. Compatible versions render nothing, and a browser
without the desktop bridge is never affected.

**Crash-proof shell**: a renderer crash no longer leaves a dead white window —
the shell logs the crash reason and reloads the UI automatically (bounded to
3 reloads per minute so a page that crashes on boot cannot become a reload
loop). And if the main process itself hits an unexpected exception, the app
now quits gracefully: the error is logged with its stack and the exit runs the
normal quit path, which stops the daemon sidecar cleanly instead of orphaning
it.

**Tray: daemon health + start at login**: the tray tooltip doubles as a
sidecar health indicator — it reads `OpenCode Remote — daemon ok` /
`OpenCode Remote — daemon down`, refreshed by the same 3s poll that feeds the
pairing overlay. Since P2-252 the tray tells the whole journey and not just the
local process: the tooltip and a disabled status line at the top of the menu
also cover the daemon↔relay link and whether any phone is paired — from
`OpenCode Remote — processo local fora do ar: nenhum telefone alcança esta
máquina` while the sidecar is down, through `o relay recusou a conexão` /
`conectando ao relay` / `nenhum telefone pareado: escaneie o código no celular`,
to `tudo pronto: o celular alcança esta máquina` when the phone can indeed
reach the machine. The context menu also has a **Start at login** checkbox
(macOS/Windows) backed by `app.setLoginItemSettings`, so the toggle persists
across app restarts and OS reboots; since P2-218 a packaged build turns it on
by itself on the very first boot (the phone must keep finding this machine
after a reboot) and unchecking it in the tray is definitive — no future boot
re-enables it. Right below **Open OpenCode Remote** sits
an always-present **Restart daemon** action: it cancels any pending respawn,
resets the crash budget, stops the daemon the shell spawned and starts it
again — the one-click recovery when the sidecar gave up ("daemon down") or an
adopted daemon turned unstable, no quit-and-relaunch needed. The action is
best-effort: it is a no-op with a clear log line when no daemon was ever
started, and any failure is logged without taking the shell down. An
**Open logs folder** item (just above **Quit**) creates the logs folder if
needed and reveals it in the OS file manager — the lay-user entry point into
the persistent shell log described below. The
menu-bar glyph is a monochrome
template image (`apps/desktop/build/trayTemplate.png`, generated by
`make-icon.mjs` alongside the app icon) that macOS recolors to match the
light/dark menu bar, degrading to an embedded 16px glyph when the asset is
unavailable.

**Native notification when the daemon stops**: if the sidecar's respawn budget
is exhausted, the shell fires a one-time native notification —
`daemon parou — use "Reconectar agora" no OpenCode Remote` — and
`daemon de volta` when a
healthy daemon answers again. Each transition notifies exactly once (deduped
by the same 3s poll that feeds the tray tooltip) and the feature is
best-effort: on platforms without notification support the shell keeps
running silently, and with the window closed to the tray this is how a
non-technical user finds out control was lost. On Windows the shell also
registers its AppUserModelID at boot (`com.culturabuilder.opencode-remote`,
matching the packaged appId) — without it win32 toasts are silently dropped
by the OS, so this is what makes notifications functional there.

**Close-to-tray keeps the daemon alive**: closing the window (red button,
`Alt+F4`) no longer quits the app — on every platform the window hides and the
daemon sidecar keeps running, so the phone never loses its connection just
because the window went away. Reopen the window from the tray
(**Open OpenCode Remote**) or by launching the app again. The first time the
window is closed, a one-time native notification says the app keeps running —
in the menu bar on macOS, in the system tray on Windows/Linux — and how to
reopen it; it is shown once and never again.

**Global shortcut to reopen the window (P2-229)**: a system-wide key
combination brings the window back from anywhere — `Command+Shift+O` on macOS
and `Ctrl+Shift+O` on Windows/Linux. It runs the same show-and-focus path as
the tray click, so a window closed by mistake needs no tray-icon hunt. The
Help menu and the tray show the active combination as a disabled line — or
the reason none is registered, never a lying shortcut. Choose another
combination with `OCR_DESKTOP_HOTKEY="Ctrl+Alt+R"` (at least one modifier is
required; an invalid value registers nothing instead of silently falling back
to the default) or turn the feature off with `OCR_DESKTOP_DISABLE_HOTKEY=1`.
If another application already owns the combination, registration fails open:
one line in the desktop.log and the tray keeps working. Automated test
sessions never register a global shortcut — a test run must not steal
system-wide keys.

**Quick entry (P3-406)**: a second system-wide shortcut — `Command+Shift+N` on
macOS, `Ctrl+Shift+N` on Windows/Linux — reveals the window AND puts the caret
in the composer: on the home or a conversation with messages it creates a new
conversation ready to type into, on an empty conversation it focuses its
composer, and on the degraded first-boot card it focuses the offline
first-message queue (never stealing focus from the pairing ceremony or the
welcome wizard). Override it with `OCR_DESKTOP_QUICK_HOTKEY` (same rules as
`OCR_DESKTOP_HOTKEY`), the Go menu shows it as **Quick entry**, and an
immediate double-press collapses into one action.

**Dock menu and Jump List (P2-353)**: right-clicking the app icon offers the
fastest path into a conversation. On macOS the Dock icon's context menu gains
**Nova conversa**; on Windows the taskbar icon's Jump List gains the same
entry (packaged builds only — a dev run registers no OS task). Both fire the
same `newChat` action the Go menu broadcasts, so at the pairing gate the
renderer's existing calm warning applies. A Jump List relaunch with the app
already running — or a cold start carrying the dedicated `--ocr-new-chat`
flag — focuses the window through the existing show path and starts the
conversation only after the renderer finished loading, so the action never
races the page. Both surfaces register once per boot with the boot language's
labels, and automated test sessions never register them.

**Quitting asks when the phone would lose access (P2-221)**: **Quit** in the
tray menu and **Encerrar OpenCode Remote** in the app menu (or `Cmd+Q`) are a
real quit with full daemon cleanup — and since the app now opens at login
(P2-218) precisely so the phone always finds this machine, that quit is the
one silent way to cut the phone's remote access. So when a packaged build with
a healthy daemon and a paired phone quits, one native confirmation asks first,
with three exits: **Sair** (quit for real), **Continuar na bandeja** (the app
stays alive and the phone keeps access) and **Não perguntar de novo** (quit
now, and every future explicit quit is silent — the choice is definitive and
recorded only as a boolean flag in `userData`). Quitting never asks when
there is nothing to lose: dev builds, an unhealthy daemon, no paired phone, or
a recorded choice. The verdict and its reason ride the desktop.log
(`[desktop] quit confirm: …`) and the diagnostics bundle (`quit confirm:`) —
never with paths or tokens. Two test-only hatches keep the flow deterministic:
`OCR_DESKTOP_FORCE_QUIT_CONFIRM=1` forces the confirmation and
`OCR_DESKTOP_QUIT_DIALOG_ANSWER=quit|stay|never` answers the box in place.

**Frozen window warns instead of staring silently (P2-223)**: when the app
window stops responding, the shell says so — first a calm notification
("the window stopped responding; it may recover on its own"), and if the
freeze keeps going a native box offers **Recarregar** or **Aguardar**.
Reloading does not lose the conversation (it lives in the daemon). The
verdict, its duration and outcome ride the desktop.log
(`[desktop] hang watch: …`) and the diagnostics bundle (`last hang:`). Test
sessions never see the box, and `OCR_DESKTOP_HANG_DIALOG_ANSWER=reload|wait`
auto-answers it for deterministic flows.

**Black window gets a recovery path, not a dead end (P2-244)**: on a machine
with a broken video driver the GPU process used to crash on every boot with
nothing watching — black window, reopen, repeat. The shell now counts GPU
process crashes in a one-hour window (persistence survives restarts, in
`userData/gpu-state.json`): the first crashes are only logged, and the third
inside the window turns hardware acceleration off for the next start (decided
before the app is ready, the only point Electron still honors it) with a
single tray tip per start. No dialogs, no new timers; a harness session never
disables anything and writes nothing. The policy heals itself: an hour
without a new crash re-enables acceleration on the next boot. See
[docs/troubleshooting.md](docs/troubleshooting.md#black-window-video-acceleration-turns-itself-off-p2-244).

**A load that never finishes stops being a silent white window (P2-247)**: a
corrupted asset inside the package, a partially written update, a file
quarantined by antivirus or a slow volume used to leave the app on a
permanent white window with no word and no log line. The shell now watches
the main window's load failures: up to **3 automatic reloads** (one every
1.5s) follow the first failures, each decision leaves one static line in
desktop.log (`[desktop] load watch: …`, carrying only the error code and the
URL scheme — never your navigation), and when the reloads are exhausted the
window itself shows a short pt-BR message explaining what happened and how
to recover (reopen; reinstall if it persists). No native dialog, no new
timers; a successful load refills the budget. See
[docs/troubleshooting.md](docs/troubleshooting.md#the-window-never-finishes-loading-p2-247).

**Real app icon + About panel**: the shell ships a real 512×512 icon
(`apps/desktop/build/icon.png`, generated by the zero-dependency script
`apps/desktop/scripts/make-icon.mjs`) — used by `electron-builder` for the
packaged app on macOS/Windows/Linux, as the window icon (Windows/Linux), the
macOS dock icon, and the About panel shows the app name plus the actual
version (`About OpenCode Remote`). Regenerate the icon after tweaks with
`node apps/desktop/scripts/make-icon.mjs`.

**The window remembers its size and position**: move/resize the window, quit
and reopen — the bounds are restored. They live in
`userData/window-state.json`, written on close, and are validated against the
displays currently attached at boot: a window left on a since-disconnected
screen (or a corrupted state file) falls back to the 1280×820 default instead
of opening off-screen or crashing. Quitting while maximized also reopens
maximized (P2-172) — the normal rect plus the maximized flag are persisted, so
a maximized session never comes back as a screen-sized window stuck to the
desktop. Fullscreen is deliberately not persisted (on macOS it creates its own
Space; restoring it standalone would be hostile).

**Unplugging a monitor mid-session (P2-352)**: the boot-time validation above
only runs once, so an external monitor disconnected with the app open used to
leave the window parked on a screen that no longer exists — clicking the tray
icon then "showed" a window nobody could see. The shell now listens to the OS
display events and, the moment the window's screen disappears, re-centers it
on a visible screen (keeping its size whenever it still fits the remaining
screen; maximized and fullscreen windows are left alone) with exactly one
`window rescued` line in `desktop.log` per rescue.

**Text size is remembered too (P2-238)**: the View menu's zoom items
(**Tamanho padrão**, **Ampliar**, **Reduzir**) adjust the app's text like the
native roles did (same shortcuts: Cmd/Ctrl+0, Cmd/Ctrl++ , Cmd/Ctrl+-), and
the chosen level is saved alongside the window bounds — reopen and your size
is still there. The level is limited to roughly 58%–3× of the factory size
(zoom levels −3 to 6, ~20% per step) so the shell stays readable and usable;
at either end the menu item renders disabled. **Tamanho padrão** (Cmd/Ctrl+0)
always brings the factory size back. Test sessions (`OCR_DESKTOP_SESSION`)
always start at the default and write nothing.

**Persistent shell log**: the desktop app appends everything the main process
logs (`[desktop] …` lines: daemon sidecar lifecycle, pairing polls, renderer
crashes, fatal errors) to `userData/logs/desktop.log` — so a packaged app used
by someone without a terminal still has a diagnosable trail. The file is
capped at ~1MB and rotates to `desktop.log.1` (only 2 files kept); if the disk
is full the app keeps running and simply stops writing log lines. To find the
folder, use the tray's **Open logs folder** item (it creates and reveals the
folder even if it was deleted); on macOS it is
`~/Library/Application Support/OpenCode Remote/logs/`.

**Daemon sidecar log**: the daemon the desktop app spawns writes its JSONL
output to the same `userData/logs/daemon-sidecar.log` (rotating to
`daemon-sidecar.log.1`, ~1MB cap, 2 files kept — write failures are silently
ignored). In the packaged app the daemon's stdout/stderr used to be forwarded
to a console that does not exist; the tray's **Open logs folder** item now
logs which file holds what. Before anything is written, a line redactor
replaces every pairing URI with `[pairing-uri redacted]` and drops the boot
QR block, so this file is safe to attach to a bug report — it never contains
the credential that could pair a new device with your machine.

**First-run QR for your phone**: the first-run overlay with a scannable pairing
QR (rendered by the main process from the daemon's `GET /__ocr/pairing-uri`, a
read-only loopback route gated by the same bearer token) is reserved for remote
clients — it appears when no local daemon is reachable, or on explicit request
from **Settings → Pair a phone (remote device)** (P1-070). The shell polls the
allowlist every 3s — once a phone pairs the overlay leaves and the chat
appears. "Pair later" dismisses it for the session.

**Staged update feed (spike P2-012, real flow since P1-050)**: the shell checks
for updates against a static feed you host — a loopback URL is enough. The
check runs at boot and on demand from the tray, and only acts when a feed is
configured: an explicit `OCR_UPDATE_FEED` (dev/staging) or, in packaged builds,
the daemon's loopback updates folder by default:

```bash
OCR_UPDATE_FEED=http://127.0.0.1:9310/feed.json npm start --workspace @ocr/desktop
```

The feed directory can contain an electron-builder-style `latest-mac.yml`
(`version: 0.2.1` + fake release notes) or a Squirrel.Mac JSON feed (`feed.json`
with `url`/`name`/`notes`) — both are parsed and a newer release is logged as
`update-available`. For JSON feeds the release is also handed to Electron's
built-in `autoUpdater` (`setFeedURL` + `checkForUpdates`, `serverType: "json"`),
which downloads it in the background. yml feeds have no download engine (the
built-in updater cannot read `latest-mac.yml` — spike finding): since P2-131
they resolve to the dedicated `update-available-manual` status, and the release
page opens via `shell.openExternal` only when the user explicitly clicks
**Check for updates** — never automatically at boot, and at most once per
version per session. GitHub-hosted feeds point at the repo's releases page;
self-hosted `OCR_PUBLIC_UPDATE_FEED` overrides point at the feed's own
directory (where the artifacts live). `setFeedURL` is only ever called on the
JSON feed path. Feed or network
failures are strictly log-only and never block or crash the window.

**Gradual rollout (P2-342)**: a release no longer has to reach 100% of the
fleet in the same instant. The feed may carry a percentage — `rolloutPercent`
in the Squirrel JSON feed, `stagingPercentage` in a yml feed — and each
installation lands in one of 100 buckets derived from its own stable
installation id (a random UUID written once to the app's data directory with
mode 0600, never derived from hardware, keys or pairing): the release is
offered to a machine only while its bucket is below the published percentage.
Raising the percentage widens the rollout gradually; a published **0** is the
release brake and holds every machine back — even one whose owner clicked
**Check for updates**, which otherwise bypasses any percentage between 1 and
99. A missing, unreadable or out-of-range percentage offers to everyone
(nothing is ever held by doubt). A deferred machine keeps the tray in its
up-to-date state and records one `update rollout:` line per verdict
transition in `desktop.log`; the verdict is deterministic, so the same
machine stays in the same seat between checks until the percentage grows.

**Publishing with a percentage (P3-458)**: the release pipeline itself can
now declare the rollout. `apps/desktop/scripts/update-feed.mjs` reads the
`ROLLOUT_PERCENT` variable (wired to an optional `rollout_percent` input on
the release workflow): an empty/absent value writes no rollout field and
every feed stays byte for byte as before. With a valid integer 0–100, the
mac packaging job writes `rolloutPercent` into `update-mac-arm64.json`,
`update-mac-x64.json` and the legacy `update-mac.json` alias, and the
windows packaging job runs the same script in `--staging-yml` mode to add a
top-level `stagingPercentage:` line to `latest.yml` — the Windows feed (and
the field electron-updater's own staged rollout reads; the mac dist root's
`latest-mac.yml` is deliberately never touched, no consumer reads it). An
invalid value (anything that is not an integer 0–100: `12.5`, `-1`, `101`,
text) fails the release step **before anything is written**. The validity
rule lives in one shared module (`apps/desktop/scripts/rolloutpercent.mjs`)
so a writer and the installed client (`updaterollout.ts`) can never drift
apart — a parity test in the unit battery reads the client's real source and
fails the moment the field names or the 0–100 limits diverge. Pushing the
tag already runs the workflow, so the simplest way to release a fraction of
the fleet is to set the percentage on the resulting **draft** before
publishing it:

```bash
gh workflow run release.yml --ref vX.Y.Z -f rollout_percent=20   # on the draft — also regenerates checksums.txt
gh release edit vX.Y.Z --draft=false                             # then publish
```

Running `rollout.mjs` directly on a draft is NOT the recommended path: it
rewrites the four feeds but leaves the already-attached `checksums.txt`
stale for those four files (`shasum -a 256 -c checksums.txt` flags them
FAILED). The dispatch above re-runs release-publish, which re-hashes every
asset. `rollout.mjs` is the tool for releases already PUBLISHED (below).

`gh workflow run release.yml --ref vX.Y.Z -f rollout_percent=20` also works:
the run queues behind the tag-push run (one release run per ref), reuses the
existing draft and re-uploads everything with the percentage set; it refuses
a tag whose release is already published.

**Suspending or advancing a published release (P3-460)**: a release already
on GitHub can move its rollout without republishing anything. From the repo
root (with `gh` authenticated), `node apps/desktop/scripts/rollout.mjs <tag>
<percent>` validates the percentage through the same shared validator,
downloads only the four update feeds (`update-mac.json`,
`update-mac-arm64.json`, `update-mac-x64.json`, `latest.yml`) from the
release, rewrites just the percentage field through the pure module
(`apps/desktop/scripts/rolloutrewrite.mjs` — digests, file names, version
and every other byte stay untouched, verified by a post-surgery re-parse)
and re-uploads the four feeds with `gh release upload --clobber`.
Installers (zip/DMG/exe) and blockmaps are never downloaded or uploaded. A
percentage of `0` suspends the rollout (the release brake — no machine is
offered the version, even through an explicit check) and `100` releases it
to everyone. An invalid percentage, a tag without the complete feed set, a
divergent `update-mac.json` alias or a `gh` failure exits 1 listing the
problem and uploads nothing. The runbook lives in docs/PILOT.md (release
section).

Whenever a feed is configured, the tray menu also gains two items (P3-019): a
status line reflecting the latest check ("Update available — check for
updates", "Update available — open release page", "Up to date", or the failure
reason) and a clickable "Check for updates" item that re-runs the check and
refreshes the menu in place. P2-257: when a release is already downloaded the
status line becomes the truthful, clickable "Atualização baixada — a instalação
acontece ao aceitar a oferta" — clicking it reopens the consent dialog, since
a plain restart installs nothing under the consent flow. P2-258: during the
background download the same status line shows live progress — "Downloading
update… 42%" ("Downloading update…" when the feed announces no total) — and if
the network dies mid-way it becomes "Update download stalled — check for
updates" at the next scheduled recheck, purely informational: nothing is
cancelled, downgraded or re-downloaded by the label. Since
P2-176 the app menu's **Ajuda** submenu mirrors both items (rebuilt on every
status change, so its label never goes stale). Applying
a release always goes through the consent dialog (P1-050): the updater asks
"Restart now / Later" once the download finishes. P3-393: the dialog copy now
follows the shell language — the same menu/tray vocabulary, no raw English on
a Portuguese desktop — interpolates the offered version and, when the feed
carries release notes, shows them under a what's-new line after stripping
markup, control characters, paths and addresses (a notes-less feed shows the
base detail only). P2-257: a deferred offer
comes back — up to two reminders, one every 4 h (three offers per version in
total, carried by the same recheck timer) — and the tray item for a downloaded
release tells the truth and reopens the same dialog on click; the update
applies only by accepting the offer ("Restart now"), never by a plain
restart. On macOS the packaged shell updates itself
this way, and the same Squirrel JSON feeds are published on every GitHub
release (per architecture since P2-191: `update-mac-arm64.json` /
`update-mac-x64.json`, with `update-mac.json` kept as the arm64 alias; built
by `apps/desktop/scripts/update-feed.mjs` from the packaged `latest-mac.yml`
+ mac zips — P2-146) so third-party installs
auto-update too, but only when the app is Developer ID signed (P2-136):
Squirrel.Mac rejects an update whose signature does not match the installed
app, so ad-hoc builds keep the manual release page. On Windows (no
Squirrel.Windows integration yet) the shell opens the release page instead of
downloading anything (P2-131).

## Roadmap

Next up: onboarding wizard, skills sharing, native iOS push.

## License

Open core, chosen so the community gets the client and the business gets the
service:

| Part | License | Why |
|---|---|---|
| `apps/relay` (the hosted side) | **AGPL-3.0-only** | anyone hosting it for others must ship their source — no parasitic SaaS |
| `apps/daemon`, `apps/web`, `cli.mjs`, `tools/` | **AGPL-3.0-only** | the product stays open and self-hostable, forever |
| `packages/sdk`, `packages/protocol` | **MIT** | build integrations and products on top, no strings |

Your own deployments, forks and internal use are unrestricted either way —
AGPL only bites if you offer the software as a network service to third
parties and withhold the source.

---

🇧🇷 Este projeto também fala português: [README.pt-BR.md](README.pt-BR.md)

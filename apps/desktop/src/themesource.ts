// P2-356: the theme chosen in the app never reached the native shell. The
// renderer has stored System/Dark/Light in `ocr_theme` since P1-047
// (apps/web/src/lib/theme.ts), but Electron's nativeTheme.themeSource stayed
// on its "system" default, so on a light Windows title bar the title bar,
// context menus and native dialogs rendered light over a dark UI.
//
// This module is the single decision point main.ts uses to translate the
// renderer's choice into nativeTheme vocabulary. Same module hygiene as
// tray.ts / badge.ts / shelllang.ts / jumplist.ts: NO electron, NO node:fs,
// no I/O, no timer — pure data in, pure data out, so scripts/unit.test.ts can
// exercise every branch in plain Node.
//
// The closed set is deliberately duplicated from apps/web/src/lib/theme.ts
// (apps cannot import each other across the Electron/renderer boundary); the
// unit battery reads both real sources and fails the moment either drifts
// (P2-344/P2-346 lesson).
//
// Rule: ONLY the two explicit overrides pass through. Every other value —
// absent, empty, null, a non-string, an unknown word — is "system" (follow
// the OS), never guessed and never normalized into an override (fail-closed,
// the P2-338 default). In "system" mode the renderer's prefers-color-scheme
// keeps following the OS, so the sanitizer cannot create a feedback loop.

/** The three values Electron's nativeTheme.themeSource accepts. */
export type ThemeSource = "dark" | "light" | "system";

/** The closed set, in the order the Settings control renders it. */
export const THEME_SOURCES: readonly ThemeSource[] = ["system", "dark", "light"];

/** The safe default: anything unrecognized follows the OS, exactly like the
 * web renderer's parseTheme. */
export const DEFAULT_THEME_SOURCE: ThemeSource = "system";

/**
 * Sanitize whatever crossed the IPC bridge into a nativeTheme themeSource.
 * Pure and deterministic: only "dark" and "light" are real overrides; every
 * other input (including "system" itself, "", null, numbers, objects and
 * unknown strings) resolves to "system".
 */
export function sanitizeThemeSource(raw: unknown): ThemeSource {
  return raw === "dark" || raw === "light" ? raw : DEFAULT_THEME_SOURCE;
}

// Minimal declaration to satisfy TypeScript when @tauri-apps/api types aren't available
// This file provides just enough typings for `invoke` and can be expanded later.
declare module '@tauri-apps/api/tauri' {
  export function invoke<T = unknown>(cmd: string, args?: Record<string, unknown> | null): Promise<T>;
}

declare module '@tauri-apps/api/event' {
  export type UnlistenFn = () => void;
  export function listen<T = any>(event: string, handler: (event: { payload: T }) => void): Promise<UnlistenFn>;
}

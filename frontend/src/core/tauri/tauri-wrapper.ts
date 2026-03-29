// Small wrapper over Tauri invoke + event APIs to centralize fallbacks and typing
export type TauriInvoke = <T = any>(cmd: string, args?: Record<string, unknown> | null) => Promise<T>

const isWindowTauriAvailable = () => typeof (window as any).__TAURI__ !== 'undefined'

export const invoke: TauriInvoke = async <T = any>(cmd: string, args?: Record<string, unknown> | null) => {
  // If running under Vitest, skip dynamic import and return mock fallback early.
  if (typeof process !== 'undefined' && process && (process.env as any).VITEST) {
    console.warn(`Running under Vitest: mocking invoke for '${cmd}'`)
    return Promise.resolve(null as unknown as T)
  }
  // If Tauri is available on window (dev embedded), use it
  if (isWindowTauriAvailable()) {
    try {
      const winInvoke = (window as any).__TAURI__?.invoke
      if (typeof winInvoke === 'function') {
        return await winInvoke(cmd, args ?? null) as T
      }
    } catch (err) {
      console.error('Window Tauri invoke failed:', err)
      throw err
    }
  }

  // Try dynamic import of the Tauri API (this avoids static resolution during test transform)
  try {
  // Build module id at runtime to avoid static analysis/resolution by Vite
  const tauriModuleId = '@' + 'tauri-apps/api/tauri'
  const mod = await import(/* @vite-ignore */ tauriModuleId)
    if (mod && typeof mod.invoke === 'function') {
      const fn = mod.invoke as (c: string, a?: Record<string, unknown> | null) => Promise<any>
      return (await fn(cmd, args ?? null)) as T
    }
  } catch (err) {
    // import failed; fall through to dev fallback
    // console.debug('Dynamic import of @tauri-apps/api/tauri failed:', err)
  }

  // Development fallback
  console.warn(`Tauri not available. Mocking invoke for '${cmd}'`)
  return Promise.resolve(null as unknown as T)
}

export const safeListen = async <T = any>(eventName: string, handler: (payload: T) => void) => {
  // Avoid dynamic imports when running unit tests under Vitest
  if (typeof process !== 'undefined' && process && (process.env as any).VITEST) {
    console.warn(`Running under Vitest: safeListen for '${eventName}' is a no-op`)
    return () => {}
  }
  if (isWindowTauriAvailable()) {
    try {
      const unlisten = await (window as any).__TAURI__?.event?.listen(eventName, (e: any) => handler(e.payload))
      return unlisten ?? (() => {})
    } catch (err) {
      console.error('Window Tauri listen failed:', err)
      return () => {}
    }
  }

  try {
  // Build module id at runtime to avoid static analysis/resolution by Vite
  const eventModuleId = '@' + 'tauri-apps/api/event'
  const mod = await import(/* @vite-ignore */ eventModuleId)
    if (mod && typeof mod.listen === 'function') {
      const fn = mod.listen as (ev: string, h: (e: any) => void) => Promise<() => void>
      const un = await fn(eventName, (e: any) => handler(e.payload))
      return un
    }
  } catch (err) {
    // import failed; fall through to no-op
    // console.debug('Dynamic import of @tauri-apps/api/event failed:', err)
  }

  // No-op fallback
  console.warn(`Tauri not available. Listening to '${eventName}' is a no-op in dev.`)
  return () => {}
}

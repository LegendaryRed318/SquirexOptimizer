export function logInfo(msg: string, ...args: any[]) {
  // Placeholder: could write to logs/ or use Tauri FS API
  // eslint-disable-next-line no-console
  console.log(`[INFO] ${new Date().toISOString()} ${msg}`, ...args)
}

export function logWarn(msg: string, ...args: any[]) {
  // eslint-disable-next-line no-console
  console.warn(`[WARN] ${new Date().toISOString()} ${msg}`, ...args)
}

export function logError(msg: string, ...args: any[]) {
  // eslint-disable-next-line no-console
  console.error(`[ERROR] ${new Date().toISOString()} ${msg}`, ...args)
}

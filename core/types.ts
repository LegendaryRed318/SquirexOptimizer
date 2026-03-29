export type ModuleContext = {
  dry_run?: boolean
  logPath?: string
}

export interface OptimizationModule {
  name: string
  apply(ctx?: ModuleContext): Promise<{ ok: boolean; message?: string }>
  revert(ctx?: ModuleContext): Promise<{ ok: boolean; message?: string }>
  backup(ctx?: ModuleContext): Promise<{ ok: boolean; backupId?: string; message?: string }>
}

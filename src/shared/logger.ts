const PREFIX = '[Comic SFX Player]';

export function logDebug(message: string, data?: unknown): void {
  const meta = import.meta as ImportMeta & { env?: { DEV?: boolean } };
  if (meta.env?.DEV) {
    console.debug(PREFIX, message, data ?? '');
  }
}

export function logWarn(message: string, data?: unknown): void {
  console.warn(PREFIX, message, data ?? '');
}

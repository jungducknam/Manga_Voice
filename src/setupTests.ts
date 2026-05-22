import { vi } from 'vitest';

Object.defineProperty(globalThis, 'crypto', {
  value: globalThis.crypto ?? {
    randomUUID: vi.fn(() => '00000000-0000-4000-8000-000000000000'),
  },
});

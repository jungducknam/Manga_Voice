import { describe, expect, it } from 'vitest';
import {
  disableTab,
  enableTab,
  isTabEnabled,
  pruneClosedTab,
  pruneNavigatedTab,
  resolvePopupSettings,
} from '../src/background/tabActivationState';
import { DEFAULT_SETTINGS } from '../src/shared/settings';

describe('tab activation state', () => {
  it('enables and disables one tab without changing another tab', () => {
    const enabled = enableTab({}, 10);

    expect(isTabEnabled(enabled, 10)).toBe(true);
    expect(isTabEnabled(enabled, 11)).toBe(false);

    const disabled = disableTab(enableTab(enabled, 11), 10);

    expect(isTabEnabled(disabled, 10)).toBe(false);
    expect(isTabEnabled(disabled, 11)).toBe(true);
  });

  it('removes closed tabs from persisted activation state', () => {
    const enabled = enableTab(enableTab({}, 10), 11);

    expect(pruneClosedTab(enabled, 10)).toEqual({ '11': true });
  });

  it('removes navigated tabs from persisted activation state', () => {
    const enabled = enableTab(enableTab({}, 10), 11);

    expect(pruneNavigatedTab(enabled, 11)).toEqual({ '10': true });
  });

  it('resolves popup settings from global settings plus current tab activation', () => {
    const enabled = enableTab({}, 42);
    const settings = resolvePopupSettings({ ...DEFAULT_SETTINGS, volume: 0.8, enabled: false }, enabled, 42);

    expect(settings.enabled).toBe(true);
    expect(settings.volume).toBe(0.8);
  });
});

import { sanitizeSettings, type Settings } from '../shared/settings';

export type EnabledTabs = Record<string, true>;

export function enableTab(state: EnabledTabs, tabId: number): EnabledTabs {
  return { ...state, [String(tabId)]: true };
}

export function disableTab(state: EnabledTabs, tabId: number): EnabledTabs {
  const next = { ...state };
  delete next[String(tabId)];
  return next;
}

export function pruneClosedTab(state: EnabledTabs, tabId: number): EnabledTabs {
  return disableTab(state, tabId);
}

export function pruneNavigatedTab(state: EnabledTabs, tabId: number): EnabledTabs {
  return disableTab(state, tabId);
}

export function isTabEnabled(state: EnabledTabs, tabId: number | undefined): boolean {
  return tabId !== undefined && state[String(tabId)] === true;
}

export function resolvePopupSettings(settings: Settings, enabledTabs: EnabledTabs, tabId: number | undefined): Settings {
  return sanitizeSettings({
    ...settings,
    enabled: isTabEnabled(enabledTabs, tabId),
  });
}

export function storedSettings(settings: Settings): Settings {
  return sanitizeSettings({
    ...settings,
    enabled: false,
  });
}

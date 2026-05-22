import { ensureOffscreenDocument } from './offscreenManager';
import {
  disableTab,
  enableTab,
  isTabEnabled,
  pruneClosedTab,
  pruneNavigatedTab,
  resolvePopupSettings,
  storedSettings,
  type EnabledTabs,
} from './tabActivationState';
import type { ExtensionMessage, MessageResponse } from '../shared/messages';
import { isExtensionMessage } from '../shared/messages';
import { DEFAULT_SETTINGS, sanitizeSettings, type Settings } from '../shared/settings';
import { logWarn } from '../shared/logger';

const SETTINGS_KEY = 'settings';
const ENABLED_TABS_KEY = 'enabledTabs';
const CONTENT_SCRIPT_FILE = 'assets/content.js';

async function readSettings(): Promise<Settings> {
  const stored = await chrome.storage.local.get(SETTINGS_KEY);
  return storedSettings(sanitizeSettings(stored[SETTINGS_KEY] as Partial<Settings> | undefined));
}

async function writeSettings(settings: Settings): Promise<void> {
  await chrome.storage.local.set({ [SETTINGS_KEY]: storedSettings(settings) });
}

async function readEnabledTabs(): Promise<EnabledTabs> {
  const stored = await chrome.storage.local.get(ENABLED_TABS_KEY);
  return (stored[ENABLED_TABS_KEY] as EnabledTabs | undefined) ?? {};
}

async function writeEnabledTabs(enabledTabs: EnabledTabs): Promise<void> {
  await chrome.storage.local.set({ [ENABLED_TABS_KEY]: enabledTabs });
}

async function getActiveTab(): Promise<chrome.tabs.Tab | undefined> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function sendToActiveTab(message: ExtensionMessage): Promise<void> {
  const tab = await getActiveTab();
  if (!tab?.id) {
    return;
  }

  await chrome.tabs.sendMessage(tab.id, message).catch(() => undefined);
}

async function injectContentScript(tabId: number): Promise<void> {
  await chrome.scripting.executeScript({
    target: { tabId },
    files: [CONTENT_SCRIPT_FILE],
  });
}

async function handleEnable(): Promise<MessageResponse<Settings>> {
  const tab = await getActiveTab();
  if (!tab?.id) {
    return { ok: false, error: 'No active tab' };
  }

  const enabledTabs = enableTab(await readEnabledTabs(), tab.id);
  await writeEnabledTabs(enabledTabs);
  const settings = resolvePopupSettings(await readSettings(), enabledTabs, tab.id);
  await injectContentScript(tab.id);
  await chrome.tabs.sendMessage(tab.id, { type: 'SETTINGS_UPDATED', settings } satisfies ExtensionMessage).catch(() => undefined);
  return { ok: true, data: settings };
}

async function handleDisable(): Promise<MessageResponse<Settings>> {
  const tab = await getActiveTab();
  if (!tab?.id) {
    return { ok: false, error: 'No active tab' };
  }

  const enabledTabs = disableTab(await readEnabledTabs(), tab.id);
  await writeEnabledTabs(enabledTabs);
  const settings = resolvePopupSettings(await readSettings(), enabledTabs, tab.id);
  await chrome.tabs.sendMessage(tab.id, { type: 'SETTINGS_UPDATED', settings } satisfies ExtensionMessage).catch(() => undefined);
  return { ok: true, data: settings };
}

async function handleCapture(sender: chrome.runtime.MessageSender): Promise<MessageResponse<ExtensionMessage>> {
  if (!sender.tab?.id || !sender.tab.windowId) {
    return { ok: false, error: 'Capture requires a tab sender' };
  }

  if (!isTabEnabled(await readEnabledTabs(), sender.tab.id)) {
    return { ok: false, error: 'Tab is not enabled' };
  }

  const dataUrl = await chrome.tabs.captureVisibleTab(sender.tab.windowId, { format: 'png' });
  return {
    ok: true,
    data: {
      type: 'CAPTURE_RESULT',
      dataUrl,
      capturedAt: Date.now(),
    },
  };
}

async function handlePlay(
  message: Extract<ExtensionMessage, { type: 'PLAY_SFX' }>,
  sender: chrome.runtime.MessageSender,
): Promise<MessageResponse> {
  if (!isTabEnabled(await readEnabledTabs(), sender.tab?.id)) {
    return { ok: false, error: 'Tab is not enabled' };
  }

  const settings = await readSettings();
  if (settings.muted || settings.volume <= 0) {
    return { ok: true };
  }

  await ensureOffscreenDocument();
  await chrome.runtime.sendMessage({
    type: 'OFFSCREEN_PLAY_SFX',
    event: message.event,
    settings,
  } satisfies ExtensionMessage);
  return { ok: true };
}

async function handleSettingsUpdated(message: Extract<ExtensionMessage, { type: 'SETTINGS_UPDATED' }>): Promise<MessageResponse<Settings>> {
  const tab = await getActiveTab();
  const enabledTabs = await readEnabledTabs();
  await writeSettings(message.settings);
  const settings = resolvePopupSettings(await readSettings(), enabledTabs, tab?.id);
  await sendToActiveTab({ type: 'SETTINGS_UPDATED', settings });
  return { ok: true, data: settings };
}

async function handleGetPopupState(): Promise<MessageResponse<Settings>> {
  const tab = await getActiveTab();
  const settings = resolvePopupSettings(await readSettings(), await readEnabledTabs(), tab?.id);
  return { ok: true, data: settings };
}

chrome.runtime.onInstalled.addListener(() => {
  void chrome.storage.local.get(SETTINGS_KEY).then((stored) => {
    if (!stored[SETTINGS_KEY]) {
      return writeSettings(DEFAULT_SETTINGS);
    }
    return undefined;
  });
});

chrome.tabs.onRemoved.addListener((tabId) => {
  void readEnabledTabs().then((enabledTabs) => writeEnabledTabs(pruneClosedTab(enabledTabs, tabId)));
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === 'loading' || changeInfo.url) {
    void readEnabledTabs().then((enabledTabs) => writeEnabledTabs(pruneNavigatedTab(enabledTabs, tabId)));
  }
});

chrome.runtime.onMessage.addListener((rawMessage: unknown, sender, sendResponse) => {
  if (!isExtensionMessage(rawMessage)) {
    return false;
  }

  const message = rawMessage;
  void (async (): Promise<MessageResponse> => {
    switch (message.type) {
      case 'GET_POPUP_STATE':
        return handleGetPopupState();
      case 'ENABLE_ON_TAB':
        return handleEnable();
      case 'DISABLE_ON_TAB':
        return handleDisable();
      case 'CAPTURE_VIEWPORT':
        return handleCapture(sender);
      case 'PLAY_SFX':
        return handlePlay(message, sender);
      case 'SETTINGS_UPDATED':
        return handleSettingsUpdated(message);
      default:
        return { ok: true };
    }
  })()
    .then(sendResponse)
    .catch((error: unknown) => {
      logWarn('Message handling failed', error);
      sendResponse({ ok: false, error: error instanceof Error ? error.message : 'Unknown error' });
    });

  return true;
});

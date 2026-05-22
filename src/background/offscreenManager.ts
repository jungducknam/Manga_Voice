const OFFSCREEN_DOCUMENT_PATH = 'offscreen.html';

type RuntimeWithContexts = typeof chrome.runtime & {
  getContexts?: (query: {
    contextTypes: chrome.runtime.ContextType[];
    documentUrls?: string[];
  }) => Promise<chrome.runtime.ExtensionContext[]>;
};

export async function ensureOffscreenDocument(): Promise<void> {
  if (!chrome.offscreen?.createDocument) {
    return;
  }

  const offscreenUrl = chrome.runtime.getURL(OFFSCREEN_DOCUMENT_PATH);
  const runtime = chrome.runtime as RuntimeWithContexts;
  const existingContexts = runtime.getContexts
    ? await runtime.getContexts({
        contextTypes: [chrome.runtime.ContextType.OFFSCREEN_DOCUMENT],
        documentUrls: [offscreenUrl],
      })
    : [];

  if (existingContexts.length > 0) {
    return;
  }

  await chrome.offscreen.createDocument({
    url: OFFSCREEN_DOCUMENT_PATH,
    reasons: [chrome.offscreen.Reason.AUDIO_PLAYBACK],
    justification: 'Play local comic sound effects after viewport SFX detection.',
  });
}

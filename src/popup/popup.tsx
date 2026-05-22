import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles.css';
import type { MessageResponse } from '../shared/messages';
import { DEFAULT_SETTINGS, sanitizeSettings, type Settings, type Sensitivity } from '../shared/settings';

function Popup() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void chrome.runtime
      .sendMessage({ type: 'GET_POPUP_STATE' })
      .then((response: MessageResponse<Settings>) => {
        setSettings(response.ok && response.data ? response.data : DEFAULT_SETTINGS);
      })
      .catch(() => setSettings(DEFAULT_SETTINGS));
  }, []);

  async function toggleEnabled(): Promise<void> {
    setBusy(true);
    const response = (await chrome.runtime.sendMessage({
      type: settings.enabled ? 'DISABLE_ON_TAB' : 'ENABLE_ON_TAB',
    })) as MessageResponse<Settings>;
    if (response.ok && response.data) {
      setSettings(response.data);
    }
    setBusy(false);
  }

  async function updateSettings(partial: Partial<Settings>): Promise<void> {
    const next = sanitizeSettings({ ...settings, ...partial });
    setSettings(next);
    await chrome.runtime.sendMessage({ type: 'SETTINGS_UPDATED', settings: next });
  }

  return (
    <main className="panel">
      <header className="panel__header">
        <div>
          <h1>Manga Voice</h1>
          <p>{settings.enabled ? 'Active on this tab' : 'Ready for this tab'}</p>
        </div>
        <button className="toggle" type="button" onClick={toggleEnabled} disabled={busy}>
          {settings.enabled ? 'Off' : 'On'}
        </button>
      </header>

      <label className="control">
        <span>Volume</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={settings.volume}
          onChange={(event) => void updateSettings({ volume: Number(event.currentTarget.value) })}
        />
      </label>

      <label className="control">
        <span>Sensitivity</span>
        <select
          value={settings.sensitivity}
          onChange={(event) => void updateSettings({ sensitivity: event.currentTarget.value as Sensitivity })}
        >
          <option value="conservative">Conservative</option>
          <option value="normal">Normal</option>
          <option value="hype">Hype</option>
        </select>
      </label>

      <label className="check">
        <input
          type="checkbox"
          checked={settings.debugOverlay}
          onChange={(event) => void updateSettings({ debugOverlay: event.currentTarget.checked })}
        />
        <span>Debug overlay</span>
      </label>
    </main>
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(<Popup />);

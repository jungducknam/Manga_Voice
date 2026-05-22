import { AudioPlayer } from './audioPlayer';
import { isExtensionMessage } from '../shared/messages';

const player = new AudioPlayer();

chrome.runtime.onMessage.addListener((message: unknown, sender) => {
  if (!isExtensionMessage(message) || message.type !== 'OFFSCREEN_PLAY_SFX' || sender.tab) {
    return false;
  }

  void player.play(message.event, message.settings);
  return false;
});

import createAppView from './createAppView.js';
import { updateDropList, updateLevel } from './components/levelTabs.js';
import { DOM_ELEMENTS, GAME_STATES } from './gameConstants.js';
import { isEmptyLocalStorage, loadFromStorage } from './utils.js';
import { setGameState } from './gameState.js';
import { buttonDisabled } from './components/buttonsState.js';
import { audioInit, toggleMuteAudio } from './components/audio.js';
import { toggleTheme } from './components/changeTheme.js';

export default function init() {
  createAppView();

  const isScoreEmpty = isEmptyLocalStorage(GAME_STATES.score);
  if (!isScoreEmpty) {
    setGameState([GAME_STATES.score], loadFromStorage([GAME_STATES.score]));
  }
  buttonDisabled(true, [DOM_ELEMENTS.save]);
  buttonDisabled(isScoreEmpty, [DOM_ELEMENTS.score]);
  buttonDisabled(isEmptyLocalStorage(GAME_STATES.save), [
    DOM_ELEMENTS.continueButton,
  ]);
  updateDropList();
  updateLevel();
  audioInit().catch((error) => console.error(error));
  const isMuted = loadFromStorage([GAME_STATES.isMuted]);
  if (isMuted) {
    toggleMuteAudio();
  }

  toggleTheme(window.matchMedia('(prefers-color-scheme: dark)').matches);
}

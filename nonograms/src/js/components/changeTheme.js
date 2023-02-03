import { getGameState, setGameState } from '../gameState.js';
import { CSS_CLASSES, GAME_STATES } from '../gameConstants.js';

function toggleTheme(isDarkMode) {
  document.body.toggleAttribute(CSS_CLASSES.theme, isDarkMode);
  setGameState(GAME_STATES.isLightTheme, isDarkMode);
}

export default function changeTheme() {
  const isLightTheme = !getGameState(GAME_STATES.isLightTheme);
  toggleTheme(isLightTheme);
}

const isDarkMode = window.matchMedia('(prefers-color-scheme: dark)');

isDarkMode.addEventListener('change', (event) => {
  toggleTheme(event.matches);
});

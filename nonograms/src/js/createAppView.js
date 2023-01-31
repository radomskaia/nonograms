import { createDOMElement } from './utils.js';
import { createButtonsWrapper } from './components/actionButtons.js';
import { createLevelControls } from './components/levelTabs.js';
import { LEVELS } from './gameConstants.js';
import { createModal } from './components/modal.js';
import { createGameField } from './components/gameField.js';
import { createTimer } from './components/timer.js';

/**
 * Creates and appends the DOM tree for the game interface.
 * Initializes event listeners and returns references to the essential elements.
 *  An object containing references to the created DOM elements.
 */
export default function createAppView() {
  const allElements = {};

  allElements.container = createDOMElement({
    classList: [
      'container',
      'flex',
      'flex--column',
      'flex--align-justify-center',
      'flex_gap-30',
    ],
  });

  allElements.flexDiv = createDOMElement({
    classList: ['flex', 'flex--align-justify-center', 'flex_gap-30'],
  });

  allElements.headerPrimary = createDOMElement({
    tagName: 'h1',
    textContent: 'Nonograms',
    classList: ['header-primary'],
  });

  allElements.timerWrapper = createTimer();

  allElements.settingsWrapper = createButtonsWrapper('settings');

  allElements.buttonsWrapper = createButtonsWrapper('actions');

  allElements.flexDiv.append(
    allElements.headerPrimary,
    allElements.timerWrapper,
    allElements.settingsWrapper
  );
  allElements.fieldWrapper = createGameField();

  allElements.levelList = createLevelControls(Object.values(LEVELS));

  allElements.container.append(
    allElements.flexDiv,
    allElements.buttonsWrapper,
    allElements.levelList,
    allElements.fieldWrapper
  );

  allElements.modal = createModal();
  document.body.append(allElements.container, allElements.modal.modal);
}

import { createDOMElement } from '../utils.js';
import { getDOMElement, setDOMElement } from '../elementsDOM.js';
import { getGameState, setGameState } from '../gameState.js';
import { showModalWindow } from './modal.js';
import {
  createTimer,
  resetTimer,
  saveTimer,
  startTimer,
  stopTimer,
} from './timer.js';
import {
  CSS_CLASSES,
  DOM_ELEMENTS,
  GAME_STATES,
  MODAL_MESSAGES,
  SOUNDS,
} from '../gameConstants.js';
import { pushScoreTable, saveScoreTable } from './scoreTable.js';
import { buttonDisabled } from './buttonsState.js';
import { playAudio } from './audio.js';

function gameOver() {
  playAudio(SOUNDS.victory);
  stopTimer();
  saveTimer();
  setGameState(GAME_STATES.isEndGame, true);
  const name = getGameState(GAME_STATES.levelName);
  const size = getGameState([GAME_STATES.size]);
  const timer = getGameState([GAME_STATES.timer]);
  const winnerData = {
    [GAME_STATES.timer]: timer,
    data: [
      `${name[0].toUpperCase()}${name.slice(1)}`,
      `${size}x${size}`,
      `${getDOMElement(DOM_ELEMENTS.timerMinutes).textContent}
      : ${getDOMElement(DOM_ELEMENTS.timerSeconds).textContent}`,
    ],
  };
  buttonDisabled(false, [DOM_ELEMENTS.score]);
  buttonDisabled(true, [DOM_ELEMENTS.save]);
  buttonDisabled(true, [DOM_ELEMENTS.solution]);
  pushScoreTable(winnerData);
  saveScoreTable();
  const textContent =
    MODAL_MESSAGES.firstPart + timer + MODAL_MESSAGES.lastPart;
  showModalWindow(textContent, true);
  setGameState(GAME_STATES.isTimer, false);
}

function checkGameOver(correctCount) {
  if (correctCount !== getGameState(GAME_STATES.levelMatrixSum)) {
    return;
  }
  gameOver();
}

function changeCorrectCount(correctValue, userValue) {
  const value = userValue === 2 ? 0 : userValue;
  let correctCount = getGameState(GAME_STATES.correctCount);
  correctCount += correctValue === value ? 1 : -1;

  setGameState(GAME_STATES.correctCount, correctCount);
  checkGameOver(correctCount);
}

function leftButtonHandler(correctValue, previousValue) {
  let newValue;
  if (previousValue === 1) {
    newValue = 0;
    playAudio(SOUNDS.clear);
  } else {
    newValue = 1;
    playAudio(SOUNDS.filled);
  }
  changeCorrectCount(correctValue, newValue);
  return newValue;
}

function rightButtonHandler(correctValue, previousValue) {
  let newValue;
  if (previousValue === 2) {
    newValue = 0;
    playAudio(SOUNDS.clear);
  } else {
    newValue = 2;
    playAudio(SOUNDS.crossed);
  }

  if (previousValue === 1) {
    changeCorrectCount(correctValue, newValue);
  }
  return newValue;
}

const clickActions = {
  0: {
    toggle: CSS_CLASSES.filled,
    remove: CSS_CLASSES.crossed,
    handler: leftButtonHandler,
  },
  2: {
    toggle: CSS_CLASSES.crossed,
    remove: CSS_CLASSES.filled,
    handler: rightButtonHandler,
  },
};

let tbody;

let gameCells;
let gameClues;

function mousedownHandler(event, cell, i, j) {
  if (getGameState(GAME_STATES.isEndGame)) {
    return;
  }

  if (!getGameState(GAME_STATES.isTimer)) {
    startTimer();
    setGameState(GAME_STATES.isTimer, true);
    buttonDisabled(false, [DOM_ELEMENTS.save]);
    buttonDisabled(false, [DOM_ELEMENTS.reset]);
  }

  const action = clickActions[event.button ?? event];
  if (!action) {
    return;
  }

  const levelMatrix = getGameState(GAME_STATES.levelMatrix);
  const userMatrix = getGameState(GAME_STATES.userMatrix);

  cell.classList.toggle(action.toggle);
  cell.classList.remove(action.remove);
  userMatrix[i][j] = action.handler(levelMatrix[i][j], userMatrix[i][j]);
}

function createGameCell(arr, isHeader, i = 0, j = 0) {
  const options = { classList: ['cell'] };
  if (isHeader) {
    options.tagName = 'th';
    options.classList.push('tableHeader');
  } else {
    options.tagName = 'td';
  }
  const cell = createDOMElement(options);
  arr?.push(cell);

  if (!isHeader) {
    cell.addEventListener('contextmenu', (event) => {
      event.preventDefault();
      mousedownHandler(event, cell, i, j);
    });
    cell.addEventListener('click', (event) => {
      mousedownHandler(event, cell, i, j);
    });
    cell.addEventListener('mouseenter', () => {
      gameCells.forEach((row) => row[j].classList.add('highlightCell'));
      gameClues.column[j].classList.add('highlightCell');
    });

    cell.addEventListener('mouseleave', () => {
      gameCells.forEach((row) => row[j].classList.remove('highlightCell'));
      gameClues.column[j].classList.remove('highlightCell');
    });

    let touchTime;
    let touchTimer;

    cell.addEventListener('touchstart', (event) => {
      if (event.target === cell) {
        event.preventDefault();
        touchTime = Date.now();
        touchTimer = setTimeout(() => {
          mousedownHandler(2, cell, i, j);
        }, 300);
      }
    });

    cell.addEventListener('touchend', () => {
      const now = Date.now();
      const timeDiff = now - touchTime;
      if (timeDiff <= 300) {
        clearTimeout(touchTimer);
        mousedownHandler(0, cell, i, j);
      }
    });

    cell.addEventListener('touchcancel', () => {
      clearTimeout(touchTimer);
    });
  }

  return cell;
}

export function createGameTable() {
  tbody.replaceChildren();
  const size = getGameState('size');
  const cells = [];
  gameClues = {
    row: [],
    column: [],
  };
  gameCells = cells;
  for (let i = 0; i <= size; i += 1) {
    if (i !== 0) {
      cells.push([]);
    }
    const gameRow = createDOMElement({
      tagName: 'tr',
      classList: ['gameRow'],
    });
    for (let j = 0; j <= size; j += 1) {
      let cell;
      if (i === 0 && j === 0) {
        cell = createGameCell(null, true);
        cell.append(createTimer());
        cell.classList.add('timerCell');
      } else if (j === 0) {
        cell = createGameCell(gameClues.row, true);
      } else if (i === 0) {
        const headerCell = createGameCell(gameClues.column, true);
        headerCell.addEventListener('mouseenter', () => {
          cells.forEach((row) => row[j - 1].classList.add('highlightCell'));
          headerCell.classList.add('highlightCell');
        });

        headerCell.addEventListener('mouseleave', () => {
          cells.forEach((row) => row[j - 1].classList.remove('highlightCell'));
          headerCell.classList.remove('highlightCell');
        });
        cell = headerCell;
      } else {
        cell = createGameCell(cells[i - 1], false, i - 1, j - 1);
      }
      gameRow.append(cell);
    }

    setDOMElement(DOM_ELEMENTS.gameCells, cells);
    setDOMElement(DOM_ELEMENTS.gameClues, gameClues);
    tbody.append(gameRow);
  }
}

export function createGameField() {
  const fieldWrapper = createDOMElement({
    tagName: 'table',
    classList: ['gameTable'],
  });
  tbody = createDOMElement({
    tagName: 'tbody',
  });
  tbody.addEventListener('contextmenu', (event) => event.preventDefault());
  fieldWrapper.append(tbody);
  createGameTable();
  return fieldWrapper;
}

export function renderGameClues() {
  const gameCluesElements = getDOMElement(DOM_ELEMENTS.gameClues);
  const gameCluesContent = getGameState(GAME_STATES.clues);
  Object.entries(gameCluesContent).forEach(([key, value]) => {
    const joinSymbol = key === 'row' ? ' ' : '\n\n';
    value.forEach((arr, index) => {
      gameCluesElements[key][index].textContent = arr.join(joinSymbol);
    });
  });
}

export function resetGameField() {
  stopTimer();
  resetTimer();
  setGameState(GAME_STATES.correctCount, 0);
  setGameState(GAME_STATES.isEndGame, false);
  setGameState(GAME_STATES.isTimer, false);
  buttonDisabled(true, [DOM_ELEMENTS.save]);
  buttonDisabled(true, [DOM_ELEMENTS.reset]);
  buttonDisabled(false, [DOM_ELEMENTS.solution]);
  const userMatrix = getGameState(GAME_STATES.userMatrix);
  getDOMElement(DOM_ELEMENTS.gameCells).forEach((row, i) => {
    row.forEach((cell, j) => {
      userMatrix[i][j] = 0;
      cell.classList.remove(CSS_CLASSES.crossed, CSS_CLASSES.filled);
    });
  });
}

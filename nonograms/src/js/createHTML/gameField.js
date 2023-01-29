import { createDOMElement } from '../utils.js';
import { getDOMElement, setDOMElement } from '../elementsDOM.js';
import { getGameState, setGameState } from '../gameState.js';
import { showModalWindow } from './modal.js';
import { saveTimer, startTimer, stopTimer } from './timer.js';

function checkGameOver(correctCellCount) {
  const levelMatrixSum = getGameState('levelMatrixSum');
  if (correctCellCount !== levelMatrixSum) {
    return;
  }

  stopTimer();
  saveTimer();
  setGameState('isEndGame', true);
  showModalWindow();
  setGameState('isTimer', false);
}

function changeCorrectCount(correctValue, userValue) {
  let correctCellCount = getGameState('correctCellCount');
  const value = userValue === 2 ? 0 : userValue;

  if (correctValue === value) {
    correctCellCount += 1;
  } else {
    correctCellCount -= 1;
  }
  setGameState('correctCellCount', correctCellCount);
  checkGameOver(correctCellCount);
}

function leftButtonHandler(correctValue, oldValue) {
  const newValue = oldValue === 1 ? 0 : 1;
  changeCorrectCount(correctValue, newValue);
  return newValue;
}

function rightButtonHandler(correctValue, oldValue) {
  const newValue = oldValue === 2 ? 0 : 2;

  if (oldValue === 1) {
    changeCorrectCount(correctValue, newValue);
  }
  return newValue;
}

const clickActions = {
  0: {
    toggle: 'filledCell',
    remove: 'crossedCell',
    handler: leftButtonHandler,
  },
  2: {
    toggle: 'crossedCell',
    remove: 'filledCell',
    handler: rightButtonHandler,
  },
};

let tbody;

function mousedownHandler(event, cell, i, j) {
  const isEndGame = getGameState('isEndGame');
  const isTimer = getGameState('isTimer');
  if (isEndGame) {
    return;
  }
  if (!isTimer) {
    startTimer();
    setGameState('isTimer', true);
  }
  const levelMatrix = getGameState('levelMatrix');
  const processMatrix = getGameState('processMatrix');
  if (event.button in clickActions) {
    cell.classList.toggle(clickActions[event.button].toggle);
    cell.classList.remove(clickActions[event.button].remove);
    processMatrix[i][j] = clickActions[event.button].handler(
      levelMatrix[i][j],
      processMatrix[i][j]
    );
  }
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

  if (isHeader) {
    return cell;
  }

  cell.addEventListener('mousedown', (event) => {
    mousedownHandler(event, cell, i, j);
  });

  cell.addEventListener('contextmenu', (event) => {
    event.preventDefault();
  });

  return cell;
}

export function createGameTable() {
  tbody.replaceChildren();
  const cellCount = getGameState('cellCount');
  const gameCells = [];
  const gameClues = {
    row: [],
    column: [],
  };
  for (let i = 0; i <= cellCount; i += 1) {
    if (i !== 0) {
      gameCells.push([]);
    }
    const gameRow = createDOMElement({
      tagName: 'tr',
      classList: ['gameRow'],
    });
    for (let j = 0; j <= cellCount; j += 1) {
      let cell;
      if (i === 0 && j === 0) {
        cell = createGameCell(null, true);
      } else if (j === 0) {
        cell = createGameCell(gameClues.row, true);
      } else if (i === 0) {
        cell = createGameCell(gameClues.column, true);
      } else {
        cell = createGameCell(gameCells[i - 1], false, i - 1, j - 1);
      }
      gameRow.append(cell);
    }
    setDOMElement('gameCells', gameCells);
    setDOMElement('gameClues', gameClues);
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
  fieldWrapper.append(tbody);
  createGameTable();
  return fieldWrapper;
}

export function renderGameClues() {
  const gameCluesElements = getDOMElement('gameClues');
  const gameCluesContent = getGameState('clues');

  Object.entries(gameCluesContent).forEach(([key, value]) => {
    const joinSymbol = key === 'row' ? ' ' : '\n\n';
    value.forEach((arr, index) => {
      gameCluesElements[key][index].textContent = arr.join(joinSymbol);
    });
  });
}

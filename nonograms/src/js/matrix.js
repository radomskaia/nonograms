import { getGameState, setGameState } from './gameState.js';
import { GAME_STATES } from './gameConstants.js';

function createUserMatrix() {
  const size = getGameState(GAME_STATES.size);
  const userMatrix = Array.from({ length: size }, () => Array(size).fill(0));
  setGameState(GAME_STATES.userMatrix, userMatrix);
}

function calculateLevelMatrixSum() {
  const levelMatrix = getGameState(GAME_STATES.levelMatrix);
  const sum = levelMatrix.reduce(
    (total, row) => total + row.reduce((rowSum, cell) => rowSum + cell, 0),
    0
  );
  setGameState(GAME_STATES.levelMatrixSum, sum);
}

function calculateClues() {
  const levelMatrix = getGameState(GAME_STATES.levelMatrix);
  const { length } = levelMatrix;
  const clues = {
    column: Array.from({ length }, () => []),
    row: Array.from({ length }, () => []),
  };
  const colCount = new Array(length).fill(0);
  levelMatrix.forEach((row, i) => {
    let rowCount = 0;
    row.forEach((num, j) => {
      if (num === 0 && colCount[j] === 0 && rowCount === 0) {
        return;
      }
      if (num === 0 && colCount[j] !== 0) {
        clues.column[j].push(colCount[j]);
        colCount[j] = 0;
      }
      if (num === 0 && rowCount !== 0) {
        clues.row[i].push(rowCount);
        rowCount = 0;
      }
      if (num === 0) {
        return;
      }
      rowCount += 1;

      colCount[j] += 1;
      if (j === length - 1 && rowCount !== 0) {
        clues.row[i].push(rowCount);
      }
    });
    if (i === length - 1) {
      colCount.forEach((sum, index) => {
        if (sum === 0) {
          return;
        }
        clues.column[index].push(sum);
      });
    }
  });
  setGameState(GAME_STATES.clues, clues);
}

export default function calculateMatrix() {
  calculateClues();
  createUserMatrix();
  calculateLevelMatrixSum();
}

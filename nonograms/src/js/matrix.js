import { getGameState, setGameState } from './gameState.js';

function createProcessMatrix() {
  const cellCount = getGameState('cellCount');
  const gameMatrix = Array.from({ length: cellCount }, () =>
    Array(cellCount).fill(0)
  );
  setGameState('processMatrix', gameMatrix);
}

function calculateLevelMatrixSum() {
  const levelMatrix = getGameState('levelMatrix');
  const sum = levelMatrix.reduce(
    (total, row) => total + row.reduce((rowSum, cell) => rowSum + cell, 0),
    0
  );
  setGameState('levelMatrixSum', sum);
  console.log('sum', sum);
}

function calculateClues() {
  const levelMatrix = getGameState('levelMatrix');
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
  setGameState('clues', clues);
}

export default function calculateMatrix() {
  calculateClues();
  createProcessMatrix();
  calculateLevelMatrixSum();
}

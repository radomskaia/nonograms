import createDOMTree from '@/js/createHTML/createDOMTree.js';
import { calculateLevelMatrixSum, createProcessMatrix } from '@/js/matrix.js';

export default function init() {
  createDOMTree();
  createProcessMatrix();
  calculateLevelMatrixSum();
}

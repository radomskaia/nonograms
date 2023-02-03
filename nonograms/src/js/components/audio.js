import {
  DOM_ELEMENTS,
  GAME_STATES,
  ICONS_PATH,
  SOUNDS,
} from '../gameConstants.js';
import { saveToStorage } from '../utils.js';
import { getDOMElement } from '../elementsDOM.js';

const soundsName = {
  [SOUNDS.clear]: 'clear.mp3',
  [SOUNDS.filled]: 'filled.mp3',
  [SOUNDS.crossed]: 'crossed.mp3',
  [SOUNDS.victory]: 'victory.mp3',
};

const soundsSrc = './sounds/';

const audioElements = {};

let isPlay = false;

function createAudio(src) {
  const audio = new Audio(src);
  audio.load();
  return audio;
}

export function audioInit() {
  Object.entries(soundsName).forEach(([key, name]) => {
    audioElements[key] = createAudio(soundsSrc + name);
  });
}

export function toggleMuteAudio() {
  let isMuted;
  Object.keys(audioElements).forEach((key) => {
    const audio = audioElements[key];
    audio.muted = !audio.muted;
    isMuted = audio.muted;
  });
  getDOMElement([DOM_ELEMENTS.volume]).src = isMuted
    ? ICONS_PATH.volumeOff
    : ICONS_PATH.volumeOn;
  saveToStorage(GAME_STATES.isMuted, isMuted);
}

function stopAudio(key) {
  if (isPlay) {
    const audio = audioElements[key];
    audio.pause();
    audio.currentTime = 0;
  }
}

export function playAudio(type) {
  Object.keys(audioElements).forEach((key) => {
    stopAudio(key);
    if (key === type) {
      const audio = audioElements[key];
      isPlay = true;
      audio
        .play()
        .catch((error) =>
          console.error('Ошибка воспроизведения аудио:', error)
        );
      audio.onended = () => {
        isPlay = false;
      };
    }
  });
}

export function playVictory() {
  audioElements.victory.play();
}

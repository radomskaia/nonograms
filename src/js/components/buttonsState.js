import { DOM_ELEMENTS } from '../gameConstants.js';

const buttons = {
  [DOM_ELEMENTS.continueButton]: null,
  [DOM_ELEMENTS.score]: null,
  [DOM_ELEMENTS.save]: null,
  [DOM_ELEMENTS.reset]: null,
  [DOM_ELEMENTS.solution]: null,
  [DOM_ELEMENTS.volume]: null,
  [DOM_ELEMENTS.changeTheme]: null,
};

export function registerButton(buttonName, button) {
  if (buttonName in buttons) {
    buttons[buttonName] = button;
  }
}

export function buttonDisabled(isDisabled, button) {
  buttons[button].disabled = isDisabled;
}

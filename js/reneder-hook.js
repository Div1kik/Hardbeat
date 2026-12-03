let _fn = null;

export function setRender(fn) {
  _fn = fn;
}

export function requestRender() {
  if (_fn) _fn();
}
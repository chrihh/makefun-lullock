// input.js — the player's hand: a slow drag, or two quiet keys.
//
// Dragging left or right anywhere on the scene turns the ring; so do the
// arrow keys and A / D while held. A click or tap that does not drag, and
// the space bar, ask to settle whichever star is resting in the notch.
// Everything is reported through callbacks, at the pace the ring allows —
// input never moves the ring directly, it only wishes, and ring.js eases.

export function attachInput(element, handlers) {
  const keys = new Set();
  let dragStartX = null;
  let dragMoved = 0;
  let lastX = null;

  function currentWish() {
    let wish = 0;
    if (keys.has('left')) wish -= 1;
    if (keys.has('right')) wish += 1;
    handlers.onWish(wish);
  }

  element.addEventListener('pointerdown', (event) => {
    dragStartX = event.clientX;
    lastX = event.clientX;
    dragMoved = 0;
    handlers.onTouch();
  });
  element.addEventListener('pointermove', (event) => {
    if (dragStartX === null) return;
    const dx = event.clientX - lastX;
    lastX = event.clientX;
    dragMoved += Math.abs(dx);
    if (dx !== 0) handlers.onDrag(dx);
  });
  function endDrag(event) {
    if (dragStartX !== null && dragMoved < 6) handlers.onSettle();
    dragStartX = null;
    lastX = null;
  }
  element.addEventListener('pointerup', endDrag);
  element.addEventListener('pointercancel', () => { dragStartX = null; lastX = null; });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    handlers.onTouch();
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') { keys.add('left'); currentWish(); }
    if (event.code === 'ArrowRight' || event.code === 'KeyD') { keys.add('right'); currentWish(); }
    if (event.code === 'Space') { event.preventDefault(); handlers.onSettle(); }
    if (event.code === 'KeyR') handlers.onRestart();
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') { keys.delete('left'); currentWish(); }
    if (event.code === 'ArrowRight' || event.code === 'KeyD') { keys.delete('right'); currentWish(); }
  });
}

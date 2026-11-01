/**
 * The metamodel over the workspace: the diagram exported from
 * specs/metamodel.md, in the theme's image, fitted to the pane when it
 * opens and then zoomed by the wheel, the keys or the head's buttons and
 * panned by dragging or the arrows. It needs no project. The head holds
 * the zoom buttons and Close, as a view's does, and Escape closes it from
 * anywhere on the page, which app.js wires after the overlay's own key.
 */

import { el } from './dom.js';
import { headIcon } from './pane.js';

const STEP = 1.25;
const LEAST = 0.05;
const MOST = 4;
const NUDGE = 40;

/**
 * @param {Object} context
 * @param {ReturnType<import('./store.js').createStore>} context.store
 * @param {HTMLElement} context.workspace
 * @param {HTMLElement} context.pane
 * @param {HTMLElement} context.head
 * @param {HTMLElement} context.body
 * @param {() => void} context.onClose
 */
export function createMetamodelPane({ store, workspace, pane, head, body, onClose }) {
  const light = el('img', { className: 'metamodel-image light', attributes: { src: 'assets/images/metamodel-light.png', alt: '', draggable: 'false' } });
  const dark = el('img', { className: 'metamodel-image dark', attributes: { src: 'assets/images/metamodel-dark.png', alt: '', draggable: 'false' } });
  const canvas = el('div', { className: 'metamodel-canvas' }, [light, dark]);
  const stage = el('div', { className: 'metamodel-stage', attributes: { tabindex: '0', role: 'img', 'aria-label': 'The metamodel. Zoom with plus and minus, fit with 0, pan with the arrows.' } }, [canvas]);
  body.appendChild(stage);

  let scale = 1;
  let x = 0;
  let y = 0;
  let fitted = false;

  const size = () => ({ width: light.naturalWidth || 1, height: light.naturalHeight || 1 });
  const place = () => {
    canvas.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  };
  /** The whole diagram in the pane, centred. */
  const fit = () => {
    const room = stage.getBoundingClientRect();
    const image = size();
    scale = Math.min(room.width / image.width, room.height / image.height) || 1;
    x = (room.width - image.width * scale) / 2;
    y = (room.height - image.height * scale) / 2;
    fitted = true;
    place();
  };
  /** Zoom by a factor about a point of the stage, the point staying under the pointer. */
  const zoom = (factor, atX, atY) => {
    const next = Math.min(MOST, Math.max(LEAST, scale * factor));
    const ratio = next / scale;
    x = atX - (atX - x) * ratio;
    y = atY - (atY - y) * ratio;
    scale = next;
    place();
  };
  const centre = () => {
    const room = stage.getBoundingClientRect();
    return [room.width / 2, room.height / 2];
  };
  const zoomIn = () => zoom(STEP, ...centre());
  const zoomOut = () => zoom(1 / STEP, ...centre());

  stage.addEventListener('wheel', (event) => {
    event.preventDefault();
    const room = stage.getBoundingClientRect();
    zoom(Math.exp(-event.deltaY / 400), event.clientX - room.left, event.clientY - room.top);
  }, { passive: false });

  let drag = null;
  stage.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    stage.setPointerCapture(event.pointerId);
    drag = { x: event.clientX - x, y: event.clientY - y };
    stage.classList.add('dragging');
  });
  stage.addEventListener('pointermove', (event) => {
    if (!drag) return;
    x = event.clientX - drag.x;
    y = event.clientY - drag.y;
    place();
  });
  const release = () => {
    drag = null;
    stage.classList.remove('dragging');
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);

  stage.addEventListener('keydown', (event) => {
    const moves = { ArrowLeft: [NUDGE, 0], ArrowRight: [-NUDGE, 0], ArrowUp: [0, NUDGE], ArrowDown: [0, -NUDGE] };
    if (event.key === '+' || event.key === '=') zoomIn();
    else if (event.key === '-') zoomOut();
    else if (event.key === '0') fit();
    else if (event.key in moves) {
      x += moves[event.key][0];
      y += moves[event.key][1];
      place();
    } else return;
    event.preventDefault();
  });

  const close = el('button', { className: 'form-button button-secondary', text: 'Close', attributes: { type: 'button' } });
  close.addEventListener('click', onClose);
  head.append(
    el('span', { className: 'head-title', text: 'Metamodel' }),
    el('span', { className: 'toolbar-spacer' }),
    el('div', { className: 'pane-head-actions' }, [headIcon('Zoom in', 'i-zoom-in', zoomIn), headIcon('Zoom out', 'i-zoom-out', zoomOut), headIcon('Fit', 'i-fit', fit), close])
  );

  light.addEventListener('load', () => {
    if (!pane.hidden) fit();
  });
  new ResizeObserver(() => {
    if (!pane.hidden && fitted && !drag) fit();
  }).observe(stage);
  stage.addEventListener('pointerdown', () => { fitted = false; });
  stage.addEventListener('wheel', () => { fitted = false; });

  let settled = false;
  function render() {
    const open = store.metamodel();
    const was = !pane.hidden;
    workspace.classList.toggle('metamodel', open);
    pane.hidden = !open;
    if (open && !was) {
      fit();
      if (settled) stage.focus();
    }
    settled = true;
  }
  store.subscribe(render);
  render();
  return { fit };
}

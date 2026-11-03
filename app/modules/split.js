/**
 * A row of panes along one axis with a sash between each pair, laid out
 * as VS Code's split view lays its views out. Every pane has an explicit
 * size. A sash drag takes room from the pane beside the sash and, when
 * that pane is at its floor, from the next one along, on both sides,
 * replayed from the sizes at the drag's start so that coming back
 * restores them. A change in the container goes first to the pane that
 * takes it, then cascades from the last pane backwards. Nothing springs
 * back to an earlier size. A pane beside a sash may fold: dragged past
 * its fold point it is folded, and dragged back past the same point it
 * opens at the size it had.
 */

/**
 * @typedef {Object} Bound
 * @property {number} size
 * @property {number} floor
 * @property {number} ceiling
 */

/**
 * @typedef {Object} Pane
 * @property {string} name
 * @property {HTMLElement} element
 * @property {number} size  the size the pane has when nothing holds it
 * @property {() => number} floor
 * @property {() => number} [ceiling]  Infinity when absent
 * @property {(room: number) => number | null} [held]  a size the pane is held at for now, by a fold or a mode, with the room the row has for its panes
 * @property {boolean} [takesChange]  takes a change in the container first
 * @property {number} [preset]  the size a double click on its sash returns it to
 * @property {{ point: number, collapsed: () => boolean, collapse: (state: boolean) => void }} [fold]  the size under which a drag folds the pane
 */

/**
 * @typedef {Object} Sash
 * @property {HTMLElement} element
 * @property {() => boolean} [locked]  answers to nothing while true
 * @property {() => boolean} [hidden]  out of the row while true, taking no room
 */

const clamp = (value, low, high) => Math.min(Math.max(value, low), high);

/**
 * The sizes after sash `index`, the one after pane `index`, moves by
 * `delta` toward the end. The panes before the sash take the room from
 * the nearest out, the panes after it give the room from the nearest
 * out, and the move is bounded by what both sides can take and give.
 * @param {Bound[]} bounds
 * @param {number} index
 * @param {number} delta
 * @returns {number[]}
 */
export function cascade(bounds, index, delta) {
  const sizes = bounds.map((bound) => bound.size);
  const before = [];
  for (let i = index; i >= 0; i--) before.push(i);
  const after = [];
  for (let i = index + 1; i < bounds.length; i++) after.push(i);
  const gives = (list) => list.reduce((total, i) => total + (sizes[i] - bounds[i].floor), 0);
  const takes = (list) => list.reduce((total, i) => total + (bounds[i].ceiling - sizes[i]), 0);
  const bounded = clamp(delta, -Math.min(gives(before), takes(after)), Math.min(takes(before), gives(after)));
  let left = bounded;
  for (const i of before) {
    const next = clamp(sizes[i] + left, bounds[i].floor, bounds[i].ceiling);
    left -= next - sizes[i];
    sizes[i] = next;
  }
  left = bounded;
  for (const i of after) {
    const next = clamp(sizes[i] - left, bounds[i].floor, bounds[i].ceiling);
    left += next - sizes[i];
    sizes[i] = next;
  }
  return sizes;
}

/**
 * The sizes after the row's room changes by `delta`: the panes in
 * `order` take the change in turn, each as far as its floor or ceiling
 * allows, and what no pane can take is left over.
 * @param {Bound[]} bounds
 * @param {number[]} order
 * @param {number} delta
 * @returns {{ sizes: number[], left: number }}
 */
export function distribute(bounds, order, delta) {
  const sizes = bounds.map((bound) => bound.size);
  let left = delta;
  for (const i of order) {
    const next = clamp(sizes[i] + left, bounds[i].floor, bounds[i].ceiling);
    left -= next - sizes[i];
    sizes[i] = next;
  }
  return { sizes, left };
}

/**
 * The order the panes take a change in the room: those that take it
 * first, in their order, then the rest from the last backwards.
 * @param {Pane[]} panes
 * @returns {number[]}
 */
export function changeOrder(panes) {
  const first = [];
  const rest = [];
  panes.forEach((pane, i) => (pane.takesChange ? first : rest).push(i));
  return [...first, ...rest.reverse()];
}

/**
 * @param {Object} spec
 * @param {HTMLElement} spec.container
 * @param {'x'|'y'} spec.axis
 * @param {number} [spec.sashWidth]
 * @param {(sizes: Object<string, number>) => void} [spec.onChange]  the free sizes after they change
 */
export function createSplit({ container, axis, sashWidth = 1, onChange = () => {} }) {
  const horizontal = axis === 'x';
  /** @type {Pane[]} */
  let panes = [];
  /** @type {Sash[]} */
  let sashes = [];
  let listeners = new AbortController();

  const extent = () => {
    const box = container.getBoundingClientRect();
    return horizontal ? box.width : box.height;
  };
  const shown = () => sashes.filter((sash) => !(sash.hidden && sash.hidden())).length;
  const room = () => extent() - sashWidth * shown();

  /** @param {Pane} pane @param {number} space */
  const bound = (pane, space) => {
    const held = pane.held ? pane.held(space) : null;
    if (held !== null) return { size: held, floor: held, ceiling: held };
    return { size: pane.size, floor: pane.floor(), ceiling: pane.ceiling ? pane.ceiling() : Infinity };
  };
  const bounds = () => {
    const space = room();
    return panes.map((pane) => bound(pane, space));
  };

  /** Write the sizes back to the panes nothing holds, paint every pane, and say what changed. */
  const apply = (sizes) => {
    const space = room();
    let changed = false;
    panes.forEach((pane, i) => {
      const held = pane.held ? pane.held(space) : null;
      if (held === null && pane.size !== sizes[i]) {
        pane.size = sizes[i];
        changed = true;
      }
      const size = held !== null ? held : pane.size;
      pane.element.style.flex = `${pane.takesChange ? '1 1' : '0 0'} ${size}px`;
    });
    if (changed) {
      /** @type {Object<string, number>} */
      const named = {};
      for (const pane of panes) named[pane.name] = pane.size;
      onChange(named);
    }
  };

  /** Fit the panes to the room: the change goes to the panes in their order, and what none can take overflows. */
  /** @type {number} */
  let settling = 0;
  /**
   * @param {{ animate?: false | 'fold' | 'takeover' }} [options]  with animate, the panes move to their sizes over the motion the stylesheet sets for it, a fold by chevron, key or double click, or a mode taking a pane's room, and never for a drag
   */
  function layout({ animate = false } = {}) {
    if (panes.length === 0) return;
    if (animate) {
      container.classList.remove('settling-fold', 'settling-takeover');
      container.classList.add(`settling-${animate}`);
      clearTimeout(settling);
      settling = setTimeout(() => container.classList.remove('settling-fold', 'settling-takeover'), animate === 'takeover' ? 300 : 200);
    }
    const current = bounds();
    // The container is never smaller than the floors and the sashes, so a window under them scrolls the workspace rather than clipping a pane. A held pane counts at its own floor where that is the less, so a hold sized from the room never keeps the room from shrinking.
    const least = current.reduce((total, b, i) => total + Math.min(b.floor, panes[i].floor()), 0);
    container.style[horizontal ? 'minWidth' : 'minHeight'] = `${least + sashWidth * shown()}px`;
    const delta = room() - current.reduce((total, b) => total + b.size, 0);
    apply(distribute(current, changeOrder(panes), delta).sizes);
  }

  /** A fold beside sash `index`, judged from the sizes at the drag's start: the pane before it folds on a drag toward the start past its fold point, the pane after it on a drag toward the end, and either opens again dragged back past the same point. */
  const foldBeside = (index, start, delta) => {
    let toggled = false;
    const check = (pane, asked) => {
      if (!pane?.fold) return;
      const point = pane.fold.point;
      if (!pane.fold.collapsed() && asked < point) {
        pane.fold.collapse(true);
        toggled = true;
      } else if (pane.fold.collapsed() && asked > point) {
        pane.fold.collapse(false);
        toggled = true;
      }
    };
    check(panes[index], start[index].size + delta);
    check(panes[index + 1], start[index + 1].size - delta);
    return toggled;
  };

  const bindSash = (sash, index) => {
    const { element } = sash;
    const locked = () => (sash.locked ? sash.locked() : false);
    const { signal } = listeners;
    /** @type {Bound[] | null} */
    let start = null;
    let origin = 0;
    const at = (event) => (horizontal ? event.clientX : event.clientY);

    element.addEventListener('pointerdown', (event) => {
      if (locked()) return;
      event.preventDefault();
      element.setPointerCapture(event.pointerId);
      element.classList.add('dragging');
      start = bounds();
      origin = at(event);
    }, { signal });
    element.addEventListener('pointermove', (event) => {
      if (start === null || !element.hasPointerCapture(event.pointerId)) return;
      const delta = at(event) - origin;
      if (foldBeside(index, start, delta)) {
        // A fold changed the row under the pointer: the panes settle to it, and the drag goes on from here.
        layout();
        start = bounds();
        origin = at(event);
        return;
      }
      apply(cascade(start, index, delta));
    }, { signal });
    element.addEventListener('pointerup', (event) => {
      element.releasePointerCapture(event.pointerId);
      element.classList.remove('dragging');
      start = null;
    }, { signal });
    element.addEventListener('dblclick', () => {
      if (locked()) return;
      const pane = [panes[index], panes[index + 1]].find((held) => held && held.preset !== undefined);
      if (!pane) return;
      if (pane.fold?.collapsed()) pane.fold.collapse(false);
      pane.size = pane.preset ?? pane.size;
      layout({ animate: 'fold' });
    }, { signal });
    element.addEventListener('keydown', (event) => {
      const keys = horizontal ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
      const step = event.key === keys[0] ? -16 : event.key === keys[1] ? 16 : 0;
      if (step === 0 || locked()) return;
      event.preventDefault();
      const opening = step > 0 && panes[index]?.fold?.collapsed() ? panes[index] : step < 0 && panes[index + 1]?.fold?.collapsed() ? panes[index + 1] : null;
      if (opening) {
        opening.fold.collapse(false);
        return;
      }
      apply(cascade(bounds(), index, step));
    }, { signal });
  };

  /**
   * Give the row its panes and the sashes between them, in order, and lay them out.
   * @param {Pane[]} nextPanes
   * @param {Sash[]} nextSashes
   */
  function setPanes(nextPanes, nextSashes) {
    listeners.abort();
    listeners = new AbortController();
    panes = nextPanes;
    sashes = nextSashes;
    sashes.forEach(bindSash);
    layout();
  }

  const observer = new ResizeObserver(() => layout());
  observer.observe(container);

  return { setPanes, layout, sizes: () => panes.map((pane) => pane.size) };
}

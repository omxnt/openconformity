/**
 * Element construction. Text reaches the page through textContent only,
 * so user content renders as text wherever it appears.
 */

/**
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag
 * @param {Object} [options]
 * @param {string} [options.className]
 * @param {string} [options.text]
 * @param {Object<string, string>} [options.attributes]
 * @param {Node[]} [children]
 * @returns {HTMLElementTagNameMap[K]}
 */
export function el(tag, options = {}, children = []) {
  const element = document.createElement(tag);
  if (options.className) element.className = options.className;
  if (options.text !== undefined) element.textContent = options.text;
  for (const [name, value] of Object.entries(options.attributes ?? {})) {
    element.setAttribute(name, value);
  }
  for (const child of children) element.appendChild(child);
  return element;
}

/**
 * An SVG element. Text reaches it through textContent, like everywhere
 * else.
 * @param {string} tag
 * @param {Object<string, string>} [attributes]
 * @param {Node[]} [children]
 * @returns {SVGElement}
 */
export function svg(tag, attributes = {}, children = []) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  for (const child of children) element.appendChild(child);
  return element;
}

/**
 * An SVG text node.
 * @param {string} tag  'text', 'tspan' or 'title'
 * @param {Object<string, string>} attributes
 * @param {string} content
 * @returns {SVGElement}
 */
export function svgText(tag, attributes, content) {
  const element = svg(tag, attributes);
  element.textContent = content;
  return element;
}

/**
 * Hand the browser a file to save: the text or bytes behind an object
 * URL on an anchor, clicked and removed in one breath.
 * @param {string} filename
 * @param {string|Uint8Array} text
 * @param {string} type  the MIME type the blob carries
 */
export function download(filename, text, type) {
  const blob = new Blob([/** @type {BlobPart} */ (text)], { type });
  const url = URL.createObjectURL(blob);
  const anchor = el('a', { attributes: { href: url, download: filename } });
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

/**
 * Arrow keys along a tab list, as Carbon's tabs take them: Left and
 * Right move by one and wrap, Home and End go to the ends, and each
 * activates what it lands on.
 * @param {HTMLElement} bar  the element carrying the tabs
 * @param {(index: number) => void} pick  activates the tab at the index
 */
export function tabKeys(bar, pick) {
  bar.addEventListener('keydown', (event) => {
    const tabs = [...bar.querySelectorAll('[role="tab"]')];
    const at = tabs.indexOf(document.activeElement);
    if (at < 0) return;
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    const to = step !== undefined ? (at + step + tabs.length) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1;
    if (to < 0) return;
    event.preventDefault();
    pick(to);
  });
}

/**
 * Carbon's tab bar when its tabs overflow: the bar scrolls, with no bar
 * of its own shown, and a chevron button stands at each end while tabs
 * lie hidden that side, a press bringing the next hidden tab on its side
 * fully into view and a hold scrolling the tabs until released, as
 * Carbon's overflow buttons do, and the wheel scrolls it sideways. The bar's size and scroll are watched, so the chevrons come and
 * go as the window does. Returns the strip holding the bar, and on the
 * bar a way to bring a tab into view, which moves the bar only while the
 * tab lies hidden, past a chevron, and by the least that shows it, and
 * where the bar is heading, its slide's target while one is under way.
 * @param {HTMLElement} bar  the tab bar, its tabs the elements with role tab
 * @returns {HTMLElement}
 */
export function scrollingTabs(bar) {
  bar.classList.add('scrolling');
  const chevron = (side, symbolId) => {
    const button = el('button', { className: `tab-scroll ${side} gone`, attributes: { type: 'button', 'aria-label': side === 'left' ? 'Scroll the tabs left' : 'Scroll the tabs right', tabindex: '-1', 'aria-hidden': 'true' } }, [icon(symbolId)]);
    return button;
  };
  const left = chevron('left', 'i-chevron-left');
  const right = chevron('right', 'i-chevron-right');
  const tabs = () => /** @type {HTMLElement[]} */ ([...bar.querySelectorAll('[role="tab"]')]);
  const show = (button, shown) => {
    button.classList.toggle('gone', !shown);
    button.setAttribute('aria-hidden', String(!shown));
  };
  // The chevrons are judged from where the bar is going, so on a press to
  // an end the chevron there goes as the slide begins and the last tab
  // slides into the free end, rather than arriving under a chevron that
  // then pops away. While no slide is under way the bar's own position
  // is the judge, as after a wheel or a window change.
  let goingTo = null;
  const settle = () => {
    const at = goingTo ?? bar.scrollLeft;
    show(left, at >= 1);
    show(right, at + bar.clientWidth < bar.scrollWidth - 1);
  };
  // The slide is the bar's own, 150ms from wherever the bar is to the
  // target on Carbon's productive curve, so a press during a slide
  // re-aims it and the bar keeps up with quick presses, where the
  // browser's smooth scroll restarts slowly from rest on every call.
  const SLIDE = 150;
  const ease = (t) => 1 - (1 - t) * (1 - t) * (1 - t * 0.2);
  let frame = 0;
  const slideTo = (target) => {
    goingTo = Math.max(0, Math.min(target, bar.scrollWidth - bar.clientWidth));
    settle();
    cancelAnimationFrame(frame);
    // With the system asking for less motion the bar jumps to its target.
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      bar.scrollLeft = goingTo;
      goingTo = null;
      settle();
      return;
    }
    const from = bar.scrollLeft;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / SLIDE);
      bar.scrollLeft = from + (goingTo - from) * ease(t);
      if (t < 1) frame = requestAnimationFrame(step);
      else {
        goingTo = null;
        settle();
      }
    };
    frame = requestAnimationFrame(step);
  };
  // A press brings the next hidden tab on its side fully into view, past
  // the chevron that lies over the bar's end there: to the right, the
  // first tab whose end lies under or beyond the right chevron ends just
  // before it; to the left, the last tab whose start lies under or before
  // the left chevron starts just after it, the first tab at the bar's
  // own edge.
  // A press counts from where the bar is going, so presses in quick
  // succession each add a tab without waiting for the slide to rest.
  /** The chevron's width as the stylesheet sets it, read even while the chevron is hidden, so the two cannot drift apart. */
  const chevronWidth = () => Number.parseFloat(getComputedStyle(left).width) || 40;
  const from = () => goingTo ?? bar.scrollLeft;
  const step = { left: () => {
    const CHEVRON = chevronWidth();
    const hidden = tabs().filter((tab) => tab.offsetLeft < from() + CHEVRON - 1).at(-1);
    if (hidden) slideTo(hidden.offsetLeft - CHEVRON);
  }, right: () => {
    const CHEVRON = chevronWidth();
    const hidden = tabs().find((tab) => tab.offsetLeft + tab.offsetWidth > from() + bar.clientWidth - CHEVRON + 1);
    if (hidden) slideTo(hidden.offsetLeft + hidden.offsetWidth - bar.clientWidth + CHEVRON);
  } };
  // A hold past HOLD scrolls the tabs 5px a frame until the pointer is
  // released, Carbon's rate, and the click that ends a hold steps nothing.
  const HOLD = 300;
  /** @type {Array<{ button: HTMLElement, direction: number, side: 'left'|'right' }>} */
  const ends = [{ button: left, direction: -1, side: 'left' }, { button: right, direction: 1, side: 'right' }];
  for (const { button, direction, side } of ends) {
    let timer = 0;
    let held = false;
    let loop = 0;
    const stop = () => {
      clearTimeout(timer);
      cancelAnimationFrame(loop);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
    button.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      held = false;
      timer = setTimeout(() => {
        held = true;
        cancelAnimationFrame(frame);
        goingTo = null;
        const scroll = () => {
          bar.scrollLeft += 5 * direction;
          settle();
          const atEnd = direction < 0 ? bar.scrollLeft < 1 : bar.scrollLeft + bar.clientWidth >= bar.scrollWidth - 1;
          if (!atEnd) loop = requestAnimationFrame(scroll);
        };
        loop = requestAnimationFrame(scroll);
      }, HOLD);
      window.addEventListener('pointerup', stop);
      window.addEventListener('pointercancel', stop);
    });
    button.addEventListener('click', () => {
      if (held) {
        held = false;
        return;
      }
      step[side]();
    });
  }
  /** A slide gives way the moment the user moves the bar by hand. */
  const stopSlide = () => {
    if (goingTo === null) return;
    cancelAnimationFrame(frame);
    goingTo = null;
    settle();
  };
  // An up-and-down wheel scrolls the bar sideways while it holds hidden
  // tabs, at once and not slid, as VS Code's tab bar does; a sideways
  // swipe scrolls it natively and is left alone, a bar that fits lets
  // the wheel pass, and so does a wheel with Ctrl held or a pinch, which
  // asks the browser to zoom.
  bar.addEventListener('wheel', (event) => {
    if (event.ctrlKey || bar.scrollWidth <= bar.clientWidth + 1) return;
    stopSlide();
    if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    event.preventDefault();
    bar.scrollLeft += event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
  }, { passive: false });
  bar.addEventListener('pointerdown', stopSlide);
  bar.addEventListener('scroll', settle);
  new ResizeObserver(settle).observe(bar);
  /** Bring a tab into view, past the chevrons, moving the bar only while the tab lies hidden. */
  const reveal = (tab) => {
    const CHEVRON = chevronWidth();
    const from = bar.scrollLeft;
    const hiddenLeft = from >= 1 && tab.offsetLeft < from + CHEVRON;
    const hiddenRight = tab.offsetLeft + tab.offsetWidth > from + bar.clientWidth - (from + bar.clientWidth < bar.scrollWidth - 1 ? CHEVRON : 0);
    if (hiddenLeft) bar.scrollLeft = Math.max(0, tab.offsetLeft - CHEVRON);
    else if (hiddenRight) bar.scrollLeft = tab.offsetLeft + tab.offsetWidth - bar.clientWidth + CHEVRON;
  };
  Object.assign(bar, { reveal, heading: () => goingTo ?? bar.scrollLeft });
  return el('div', { className: 'tab-strip' }, [left, bar, right]);
}

/**
 * An icon referencing a symbol of the sprite in `index.html`. A pillar
 * tints it with the pillar's colour where the icon stands for a type.
 * @param {string} symbolId
 * @param {string} [pillar]
 * @returns {SVGElement}
 */
export function icon(symbolId, pillar) {
  return svg('svg', { class: 'icon', 'aria-hidden': 'true', focusable: 'false', ...(pillar ? { 'data-pillar': pillar } : {}) }, [svg('use', { href: `#${symbolId}` })]);
}

/**
 * A tag with Carbon's tooltip, one anatomy wherever a tag stands: a
 * caption, small, saying what the tag is, a parameter's name or an
 * entity's identifier; the main line, at body size, saying what it
 * holds, the value or the title; and a note beneath where there is
 * one, a rationale or a state. Shown on hover or focus and dismissed
 * with Escape. Where a tag cannot be a button, within a field that is
 * itself a button, a span with the browser's own. With an action the
 * tag is operational, as Carbon names it, acting on click and showing
 * the pointer.
 * @param {string} className
 * @param {Array<Node>} content
 * @param {{ caption: string, main?: string, note?: string }} lines
 * @param {string|number} key  with the tipKey, the tooltip's id
 * @param {string|null} tipKey  null within a field, where a tag cannot be a button
 * @param {((event: MouseEvent) => void)|null} [onAct]  what a click does, where the tag acts
 */
export function tooltipTag(className, content, { caption, main = '', note = '' }, key, tipKey, onAct = null) {
  const said = [caption, main].filter(Boolean).join(' ');
  if (tipKey === null) return el('span', { className, attributes: { title: note ? `${said}\n${note}` : said } }, content);
  const id = `tag-${tipKey}-${key}`;
  const tip = el('span', { className: 'tooltip', attributes: { role: 'tooltip', id } }, [
    el('span', { className: 'tooltip-caption', text: caption }),
    ...(main ? [el('span', { className: 'tooltip-main', text: main })] : []),
    ...(note ? [el('span', { className: 'tooltip-note', text: note })] : []),
  ]);
  const held = el('button', { className: `${className} tag-trigger${onAct ? ' operational' : ''}`, attributes: { type: 'button', 'aria-describedby': id } }, [...content, tip]);
  held.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') held.blur();
  });
  if (onAct) held.addEventListener('click', onAct);
  return held;
}

/**
 * Carbon's accordion item, closed at first: a heading with the chevron
 * first over what it holds, opened and closed by the heading. Items
 * placed one after another stack, sharing one rule between them.
 * @param {string} label
 * @param {HTMLElement} content
 */
export function accordion(label, content) {
  const chevron = el('span', { className: 'fold-chevron' }, [icon('i-chevron-right')]);
  const heading = el('button', { className: 'fold-head', attributes: { type: 'button', 'aria-expanded': 'false' } }, [chevron, el('span', { text: label })]);
  const body = el('div', { className: 'fold-body' }, [content]);
  body.hidden = true;
  heading.addEventListener('click', () => {
    body.hidden = !body.hidden;
    heading.setAttribute('aria-expanded', String(!body.hidden));
    chevron.replaceChildren(icon(body.hidden ? 'i-chevron-right' : 'i-chevron-down'));
  });
  return el('div', { className: 'fold' }, [heading, body]);
}

/**
 * Carbon's tooltip on an icon-only button: its label, shown under it on
 * hover or focus and dismissed with Escape. The label is also the
 * button's accessible name, the tooltip itself hidden from assistive
 * technology, and the browser's own title is never set. Calling it
 * again changes the text, for a label that follows the state. The
 * tooltip hangs from the edge asked for, and flips to the other edge
 * when it would run past the box that clips it.
 * @template {HTMLElement} T
 * @param {T} button
 * @param {string} text  the tooltip
 * @param {Object} [options]
 * @param {'start'|'end'} [options.align]  which edge of the button the tooltip hangs from; end for a button at the right of its row
 * @param {string} [options.label]  the accessible name where it says more than the tooltip
 * @returns {T}
 */
export function tooltipOn(button, text, { align = 'start', label = text } = {}) {
  let tip = [...button.children].find((held) => held.classList.contains('tooltip'));
  if (!tip) {
    tip = el('span', { className: align === 'end' ? 'tooltip tooltip-end' : 'tooltip', attributes: { 'aria-hidden': 'true' } });
    button.classList.add('tip-trigger');
    button.appendChild(tip);
    button.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') button.blur();
    });
    const place = () => {
      tip.classList.toggle('tooltip-end', align === 'end');
      tip.classList.remove('tooltip-up');
      const clip = clippingBox(button);
      const box = tip.getBoundingClientRect();
      if (align === 'end' ? box.left < clip.left : box.right > clip.right) tip.classList.toggle('tooltip-end', align !== 'end');
      if (box.bottom > clip.bottom) tip.classList.add('tooltip-up');
    };
    button.addEventListener('mouseenter', place);
    button.addEventListener('focus', place);
  }
  tip.textContent = text;
  button.setAttribute('aria-label', label);
  button.removeAttribute('title');
  return button;
}

/**
 * A tooltip for a control that cannot hold one, a control drawn in SVG:
 * one floating box over the page, shown from the control's end while
 * the pointer or the focus is on it, above it where there is no room
 * beneath.
 * @param {Element} control
 * @param {string} text
 */
export function floatTip(control, text) {
  const doc = control.ownerDocument;
  const show = () => {
    let tip = /** @type {HTMLElement | null} */ (doc.querySelector('.tooltip-floating'));
    if (!tip) {
      tip = el('span', { className: 'tooltip tooltip-end tooltip-floating', attributes: { 'aria-hidden': 'true' } });
      doc.body.appendChild(tip);
    }
    tip.textContent = text;
    tip.classList.remove('tooltip-up');
    const box = control.getBoundingClientRect();
    const view = doc.defaultView;
    tip.style.top = `${box.bottom + 12}px`;
    tip.style.left = `${Math.max(0, box.right + 4 - tip.getBoundingClientRect().width)}px`;
    if (tip.getBoundingClientRect().bottom > view.innerHeight) {
      tip.classList.add('tooltip-up');
      tip.style.top = `${box.top - 12 - tip.getBoundingClientRect().height}px`;
    }
  };
  const hide = () => doc.querySelector('.tooltip-floating')?.remove();
  control.addEventListener('pointerenter', show);
  control.addEventListener('focus', show);
  control.addEventListener('pointerleave', hide);
  control.addEventListener('blur', hide);
  control.addEventListener('click', hide);
}

/**
 * The box that would clip something hanging off an element: across, the
 * nearest ancestor that hides or scrolls its overflow that way, and down
 * likewise, or the viewport.
 * @param {Element} element
 * @returns {{ left: number, right: number, bottom: number }}
 */
function clippingBox(element) {
  const view = element.ownerDocument.defaultView;
  /** @type {{ left: number, right: number } | null} */
  let across = null;
  /** @type {number | null} */
  let bottom = null;
  for (let held = element.parentElement; held && (across === null || bottom === null); held = held.parentElement) {
    const style = view.getComputedStyle(held);
    if (across === null && style.overflowX !== 'visible') across = held.getBoundingClientRect();
    if (bottom === null && style.overflowY !== 'visible') bottom = held.getBoundingClientRect().bottom;
  }
  return { left: across ? across.left : 0, right: across ? across.right : view.innerWidth, bottom: bottom ?? view.innerHeight };
}

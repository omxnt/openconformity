/**
 * Exercises the split's arithmetic, which needs no page: a sash drag
 * cascading from the pane beside it, bounded by what both sides can
 * give and take, and a change in the room going to the panes in their
 * order. The rows on the page are driven in the browser. Run from this
 * directory.
 */

import { cascade, distribute, changeOrder } from '../app/modules/split.js';
import { deepEqual, summary } from './harness.js';

const pane = (size, floor, ceiling = Infinity) => ({ size, floor, ceiling });

// --- A sash drag cascades (no requirement) ----------------------------------------

{
  const row = [pane(400, 341), pane(400, 341), pane(600, 594)];
  deepEqual(cascade(row, 0, 30), [430, 370, 600], 'the pane beside the sash gives first');
  deepEqual(cascade(row, 0, 62), [462, 341, 597], 'and at its floor the next one along gives the rest');
  deepEqual(cascade(row, 0, 80), [465, 341, 594], 'the move bounded by what the far side can give');
  deepEqual(cascade(row, 1, -100), [359, 341, 700], 'dragged the other way the tree folds to its floor and then the navigator gives, the preview taking the room');
  deepEqual(cascade(row, 1, -300), [341, 341, 718], 'and no further than both floors allow');
  deepEqual(cascade(row, 0, 0), [400, 400, 600], 'no move, no change');
}

// --- A ceiling bounds a drag (no requirement) -------------------------------------

{
  const column = [pane(400, 65), pane(300, 185, 977)];
  deepEqual(cascade(column, 0, -500), [65, 635], 'the relationship pane grows until the editor is at its floor');
  deepEqual(cascade([pane(1200, 65), pane(300, 185, 977)], 0, -900), [523, 977], 'or until its own ceiling');
  deepEqual(cascade(column, 0, 200), [515, 185], 'and shrinks to its floor');
}

// --- A held pane moves nothing (no requirement) -----------------------------------

{
  const row = [pane(32, 32, 32), pane(900, 657)];
  deepEqual(cascade(row, 0, 100), [32, 900], 'a folded pane, its floor its ceiling, gives and takes nothing');
}

// --- The room's change goes in order (no requirement) -----------------------------

{
  const row = [pane(400, 341), pane(800, 657)];
  deepEqual(changeOrder([{ takesChange: false }, { takesChange: true }]), [1, 0], 'the pane that takes the change first, then the rest from the last backwards');
  deepEqual(changeOrder([{}, {}, { takesChange: true }]), [2, 1, 0], 'with three, the flexible one and then the two before it from the end');
  deepEqual(distribute(row, [1, 0], -100), { sizes: [400, 700], left: 0 }, 'a narrower room comes off the flexible pane');
  deepEqual(distribute(row, [1, 0], -200), { sizes: [343, 657], left: 0 }, 'then off the next');
  deepEqual(distribute(row, [1, 0], -300), { sizes: [341, 657], left: -98 }, 'each to its floor, and what no pane can take is left over');
  deepEqual(distribute(row, [1, 0], 300), { sizes: [400, 1100], left: 0 }, 'a wider room goes to the flexible pane');
  deepEqual(distribute([pane(400, 341), pane(800, 657, 900)], [1, 0], 300), { sizes: [600, 900], left: 0 }, 'and past its ceiling to the next');
}

summary('test-split');

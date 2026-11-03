/**
 * The registry of views, what the model can be read as, in menu and tab
 * order. A pure list, so the actions and the flows read it without the
 * pane that renders a view.
 */

import { RISK_VIEW } from './view-risk.js';
import { SAFETY_VIEW } from './view-safety.js';
import { MODEL_VIEW } from './view-model.js';

/**
 * @typedef {Object} Built  a view read off a model
 * @property {string} id
 * @property {string} title
 * @property {string[]} [exports]  the formats it saves as, every format where unset
 * @property {'whole'} [saves]  a save takes every section whichever is open
 * @property {Array<{ name: string, tables: Array<Object> }>} sections is no sheet but the files saved beside the workbook
 * @property {Array<{ name: string, text: string }>} [files]  the files saved beside the workbook in one zip, where there are any
 *
 * @typedef {Object} View
 * @property {string} id
 * @property {string} name
 * @property {(model: import('./model.js').Model) => Built} build
 */

/**
 * Every view, in menu and tab order.
 * @type {View[]}
 */
export const VIEWS = [RISK_VIEW, SAFETY_VIEW, MODEL_VIEW];

/**
 * Source pins: each check reads the published source, the page or a
 * bundled asset for a fact a requirement states and no behaviour test
 * can reach, the content security policy, the one frame and its sandbox,
 * the licences, the contrast of the tokens. A failure here means the
 * source no longer states that fact. Run from this directory.
 */

import './shim.js';
import { createActions } from '../app/modules/actions.js';
import { REQUIREMENT_PATTERNS } from '../app/modules/attributes.js';
import { createStore } from '../app/modules/store.js';
import { hiddenContent, unknownContent } from '../app/modules/project.js';
import { loadProject, REVISION_KEYS_V1, REQUIREMENT_TYPES_V1 } from '../app/modules/files.js';
import { LIBRARY } from '../app/library/data.js';
import { EXAMPLE_PROJECT } from '../app/modules/example.js';
import { ENTITY_TYPES, RELATIONSHIP_TYPES } from '../app/modules/metamodel.js';
import { attributesFor } from '../app/modules/attributes.js';
import { LANDING_OFFER } from '../app/modules/landing.js';
import { ok, deepEqual, summary } from './harness.js';
import { fakeStorage } from './helpers.js';

/**
 * Every module the software loads, walked from the page's entry along
 * its imports, so a module is scanned the day it is imported and none
 * is listed by hand. Each as its path under app/ and its source.
 */
function modulesFrom(entry) {
  const seen = new Map();
  const walk = (path) => {
    if (seen.has(path)) return;
    const source = readFile(`../app/${path}`);
    seen.set(path, source);
    const folder = path.slice(0, path.lastIndexOf('/') + 1);
    for (const [, target] of source.matchAll(/\b(?:from|import) '(\.[^']+)'/g)) {
      const parts = (folder + target).split('/');
      const resolved = [];
      for (const part of parts) {
        if (part === '..') resolved.pop();
        else if (part !== '.') resolved.push(part);
      }
      walk(resolved.join('/'));
    }
  };
  walk(entry);
  return [...seen].map(([path, source]) => [path.replace(/^modules\//, '').replace(/\.js$/, ''), source]);
}
const sources = modulesFrom('modules/app.js').filter(([name]) => name !== 'example' && name !== 'library/data');
ok(sources.length >= 40, `${sources.length} modules load from the page's entry`);
const page = readFile('../app/index.html');
const sheet = readFile('../app/style.css');

// --- V-INS-001 The page states its content security policy first (N-SEC-001, N-SEC-002, N-SEC-006, N-OPS-002) ---

const POLICY = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; frame-src https://embed.diagrams.net; object-src 'none'; base-uri 'none'; form-action 'none'; require-trusted-types-for 'script'; trusted-types 'none'";

{
  ok(page.includes(`<meta http-equiv="Content-Security-Policy" content="${POLICY}">`), 'the page allows its own scripts, styles and fonts, images from itself and data, the editor frame alone, and no connection, object, base or form, and requires trusted types so an HTML sink throws');
  ok(page.indexOf('Content-Security-Policy') < page.indexOf('<script') && page.indexOf('Content-Security-Policy') < page.indexOf('<link'), 'stated before anything loads');
  ok(!/<script(?![^>]*\ssrc=)/.test(page) && !/\sstyle="/.test(page) && page.includes('<script src="theme.js"></script>'), 'no inline script or style stands on the page, the theme being a file');
  const notFound = readFile('../app/404.html');
  ok(notFound.includes(`<meta http-equiv="Content-Security-Policy" content="${POLICY}">`) && !/<script(?![^>]*\ssrc=)/.test(notFound) && !/\sstyle="/.test(notFound), 'the not-found page states the same policy and holds no inline script or style');
}

// --- V-INS-002 No module builds or parses markup from text (N-SEC-001, N-SEC-002) ---

{
  ok(sources.every(([, source]) => !/innerHTML|insertAdjacentHTML|outerHTML|srcdoc/.test(source)), 'every element is created and every string set as text');
  ok(sources.every(([name, source]) => name === 'drawing' || !source.includes('DOMParser')) && !readFile('../app/modules/drawing.js').includes('DOMParser'), 'no module parses markup with the browser, the drawing check reading XML itself');
  ok(sources.every(([, source]) => !/\beval\(|new Function\(/.test(source)), 'nothing evaluates text as code');
}

// --- V-INS-003 The one frame, sandboxed, on the editor's origin (C-TEC-008, N-SEC-004, N-PRV-007) ---

{
  const editorModule = readFile('../app/modules/drawing-editor.js');
  ok(!page.includes('<iframe') && sources.every(([name, source]) => name === 'drawing' || name === 'drawing-editor' || !source.includes('iframe')), 'no frame stands in the page, and only the editor module creates one');
  ok(editorModule.split("el('iframe'").length === 2 && editorModule.indexOf("el('iframe'") > editorModule.indexOf("if (!store.consented() && !(await consent(dialogs, store))) return null;"), 'the one frame is created in one place, after the consent has been given');
  ok(editorModule.includes("sandbox: FRAME_SANDBOX,") && editorModule.includes("allow: FRAME_ALLOW,") && editorModule.includes("referrerpolicy: 'no-referrer',") && editorModule.includes("export const FRAME_SANDBOX = 'allow-scripts allow-same-origin';"), 'sandboxed to scripts on its own origin, allowed nothing, sending no referrer');
  ok(editorModule.includes("frame.contentWindow?.postMessage(JSON.stringify(message), EDITOR_ORIGIN)") && !editorModule.includes("postMessage(JSON.stringify(message), '*')"), "what is posted goes to the editor's origin alone");
  ok(editorModule.includes("const message = acceptMessage(event, frame.contentWindow);"), 'and what is heard passes the acceptance the session test drives');
  ok(editorModule.includes("post({ action: 'load', xml: embeddedModel(drawing) ?? '', autosave: 1 });") && !editorModule.includes('store.model()') && !editorModule.includes('store.project()'), "the one drawing's model is what is handed over, nothing of the project");
  ok(editorModule.includes("const verdict = checkDrawing(text);"), 'what returns is checked as a drawing is');
  ok(/text: `Diagrams are created and edited in draw\.io[^`]*\$\{EDITOR_ORIGIN\.replace\('https:\/\/', ''\)\}[^`]*diagram[^`]*`/.test(editorModule), 'the consent names the service, its origin and the diagram handed over (N-PRV-005)');
}

// --- V-INS-004 The page's keys yield to what is open (F-MOD-007, F-MOD-002, N-ACC-003) ---

{
  const wiring = readFile('../app/modules/app.js');
  const global = wiring.slice(wiring.indexOf("document.addEventListener('keydown'"));
  ok(global.indexOf('if (overlay.dialogOpen()) return;') !== -1 && global.indexOf('if (overlay.dialogOpen()) return;') < global.indexOf("if (key === 's')"), 'no shortcut acts while a dialog is open');
  ok(wiring.includes("if (event.key !== 'Escape' || event.defaultPrevented || store.picker() === null || store.drawingOpen()) return;") && wiring.includes('store.endPicking();'), 'Escape leaves a picking once nothing else has taken the key');
  const views = readFile('../app/modules/views.js');
  ok(views.includes("event.preventDefault();\n      onClose();"), 'an Escape that closes a view is not also the one that leaves a picking');
  ok(views.includes('const part = savedPart(built, Math.min(open.section, built.sections.length - 1));'), 'the workbook is saved from a section that exists');
}

// --- V-INS-005 Nothing leaves the page but by a link the user follows (N-PRV-002, N-OPS-002) ---

{
  ok(sources.every(([, source]) => !/\bfetch\(|XMLHttpRequest|WebSocket|navigator\.sendBeacon/.test(source)), 'no module fetches, opens a socket or sends a beacon');
  ok(readFile('../app/modules/shell.js').includes("window.open(url, '_blank', 'noopener')") && /<a class="wordmark"[^>]*target="_blank"[^>]*rel="noopener"/.test(page), 'every external link leaves in a new tab with no opener');
  for (const theme of ['light', 'dark']) {
    let held = '';
    try {
      held = readFile(`../app/assets/images/metamodel-${theme}.png`);
    } catch {
      held = '';
    }
    ok(held.length > 0, `the ${theme} metamodel export is bundled, so the diagram opens without a network`);
  }
  ok(!sheet.includes('fonts.googleapis') && !sheet.includes('@import') && !/url\("https?:/.test(sheet), 'the stylesheet loads nothing from outside');
}

// --- V-INS-006 A drawing reaches the page as an image from a data address (N-SEC-003) ---

{
  const cell = readFile('../app/modules/drawing-cell.js');
  const pictures = [...cell.matchAll(/el\('img', \{[^}]*attributes: \{ src: ([^,]+),/g)].map((match) => match[1]);
  deepEqual(pictures, ['dataUrl(text)', 'dataUrl(text)'], 'the two picture elements, the card and the enlargement, take the drawing as a data address');
  const metamodel = readFile('../app/modules/metamodel-pane.js');
  deepEqual([...metamodel.matchAll(/src: '([^']+)'/g)].map((match) => match[1]), ['assets/images/metamodel-light.png', 'assets/images/metamodel-dark.png'], 'the metamodel pane draws the two bundled exports and nothing else');
  ok(sources.every(([name, source]) => name === 'drawing-cell' || name === 'views' || name === 'metamodel-pane' || !/el\('img'/.test(source)) && !page.includes('<img'), 'and no other module but the views and the metamodel pane, nor the page, draws a picture');
  const viewPictures = [...readFile('../app/modules/views.js').matchAll(/el\('img', \{ attributes: \{ src: ([^,]+),/g)].map((match) => match[1]);
  deepEqual(viewPictures, ['dataUrl(held.drawing)', 'dataUrl(spec.figure.drawing)'], 'the view draws a diagram only as an image from a data address, in a table cell or a figure');
  ok(!cell.includes("el('svg'") && !cell.includes("el('object'") && !cell.includes("el('embed'"), 'never as markup in the page');
}

// --- V-INS-007 Nothing is read from the address (N-PRV-002, N-SEC-010) -------

{
  ok(sources.every(([, source]) => !/location\.(search|hash)|window\.name\b|URLSearchParams|document\.referrer/.test(source)), 'no module reads the address, the window name or the referrer');
  ok(sources.every(([name, source]) => name === 'shell' || !source.includes('location.href')) && readFile('../app/modules/shell.js').split('location.href').length === 2 && readFile('../app/modules/shell.js').includes("window.location.href = 'mailto:info@openconformity.org';"), 'the address is written once, to open the mail client, and never read');
}

// --- V-INS-008 Only the model changes filing, so its children index stays true (F-WSP-001, F-WSP-004) ---

{
  const writers = sources.filter(([name, source]) => name !== 'model' && /\.nodes\.(set|delete|clear)\(|\.parent\s*=[^=]/.test(source)).map(([name]) => name);
  ok(writers.length === 0, `no module but the model writes to the node list or to a parent${writers.length > 0 ? ` (written in: ${writers.join(', ')})` : ''}`);
}

// --- V-INS-009 A view leaves the software as a saved file, never as a print (F-VIE-001) ---

{
  ok(sources.every(([, source]) => !/window\.print\(/.test(source)) && !sheet.includes('@media print') && !sheet.includes('@page'), 'no module prints and the stylesheet holds no print layout');
  const viewSource = readFile('../app/modules/views.js');
  ok(viewSource.includes('const book = workbook(viewSheets(part.built, labelOf), WRITER, about);') && viewSource.includes('download(part.filename, book,') && viewSource.includes('zip([{ name: part.filename, data: book }, ...files])'), 'the view saves as an Excel workbook, in a zip with the diagrams it names where the view holds any');
}

// --- V-INS-010 The way to report a vulnerability is published where tools look (C-PRJ-006) ---

{
  for (const [where, host] of [['../app', 'app.openconformity.org'], ['../site', 'openconformity.org']]) {
    const fields = readFile(`${where}/.well-known/security.txt`).split('\n').filter(Boolean).map((line) => line.split(': '));
    const field = (name) => fields.filter(([key]) => key === name).map(([, value]) => value);
    ok(field('Contact').includes('mailto:info@openconformity.org') && field('Policy')[0]?.endsWith('/SECURITY.md') && field('Canonical')[0] === `https://${host}/.well-known/security.txt`, `${host} publishes its contact, its policy and its own address`);
    const expires = Date.parse(field('Expires')[0] ?? '');
    ok(expires > Date.now() && expires - Date.now() < 366 * 24 * 3600 * 1000, `and an expiry within the coming year, renewed at a release before it passes (${field('Expires')[0]})`);
  }
}

// --- V-INS-011 The host sends the policy and the headers the page cannot (N-SEC-006, N-SEC-007) ---

{
  const expected = (policy) => [
    '/*',
    `  Content-Security-Policy: ${policy}; frame-ancestors 'none'`,
    '  Strict-Transport-Security: max-age=15552000; includeSubDomains',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: no-referrer',
    '  Cross-Origin-Opener-Policy: same-origin',
    '  Cross-Origin-Resource-Policy: same-origin',
    "  Permissions-Policy: accelerometer=(), autoplay=(), camera=(), display-capture=(), encrypted-media=(), fullscreen=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), picture-in-picture=(), publickey-credentials-get=(), screen-wake-lock=(), serial=(), usb=(), xr-spatial-tracking=()",
  ];
  deepEqual(readFile('../app/_headers').trimEnd().split('\n'), expected(POLICY), 'every path of the software carries the page policy with framing forbidden, transport security for 180 days without preload, no type sniffing, no referrer, no opener, no embedding of its files by another origin and no device feature');
  const sitePage = readFile('../site/index.html');
  const sitePolicy = /<meta http-equiv="Content-Security-Policy" content="([^"]*)">/.exec(sitePage)?.[1];
  ok(typeof sitePolicy === 'string' && sitePolicy.includes("frame-src 'none'") && sitePolicy.includes("trusted-types 'none'"), 'the site states a policy of its own that frames nothing');
  deepEqual(readFile('../site/_headers').trimEnd().split('\n'), expected(sitePolicy), 'and its host sends the same headers around it');
  ok(!/<script(?![^>]*\ssrc=)/.test(sitePage) && !/\sstyle="/.test(sitePage), 'the site holds no inline script or style either');
  const anchors = sources.flatMap(([, source]) => [...source.matchAll(/el\('a',[^\n]*target: '_blank'[^\n]*/g)].map((match) => match[0]));
  ok(anchors.length === 2 && anchors.every((anchor) => anchor.includes("rel: 'noopener noreferrer'")), 'every anchor the software draws to another tab opens without an opener and sends no referrer, host or no host');
}

// --- V-INS-012 The software is static files of the web platform (C-TEC-001, C-TEC-002, C-TEC-004, C-TEC-007) ---

{
  const files = [...(globalThis.arguments ?? [])];
  ok(files.includes('index.html') && files.includes('404.html') && files.includes('modules/app.js'), `run.sh hands over the ${files.length} files under app/`);
  const kinds = new Set(['html', 'css', 'js', 'svg', 'png', 'woff2', 'txt', 'md', 'json']);
  const foreign = files.filter((path) => path !== '_headers' && !kinds.has(path.slice(path.lastIndexOf('.') + 1)));
  ok(foreign.length === 0, `every file is markup, style, script, an image, a font, a text or a schema${foreign.length > 0 ? ` (not: ${foreign.join(', ')})` : ''}`);
  ok(files.every((path) => !path.startsWith('functions/') && path !== '_worker.js' && path !== '_routes.json'), 'and none is code the host would run');
  const code = (source) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  ok(sources.every(([, source]) => [...code(source).matchAll(/\b(?:from|import) '([^']+)'/g)].every(([, target]) => target.startsWith('.')) && !/\bimport\(/.test(code(source))), 'every import is a relative path to a file of the software, none loaded on demand');
  const scripts = [...page.matchAll(/<script\b[^>]*>/g)].map((match) => match[0]);
  ok(scripts.length === 2 && scripts.filter((tag) => tag.includes('type="module"')).length === 1 && scripts.includes('<script src="theme.js">'), 'every script on the page is a module but the theme script, which runs before the stylesheet');
}

// --- V-INS-013 The file surface stays on the baseline (F-PER-001, N-CMP-002) ---

{
  ok(page.includes('id="file-input"') && page.includes('accept=".json'), 'a .json file input is the way in');
  ok(sources.every(([, source]) => !source.includes('showOpenFilePicker') && !source.includes('showSaveFilePicker')), 'no module uses the File System Access API');
  ok(!readFile('../app/modules/history.js').includes('structuredClone'), 'a snapshot is copied by hand, so an older browser without structuredClone runs the software');
}

// --- V-INS-014 The shipped data opens without a question (N-SEC-005) ---------

{
  for (const [name, data] of [['library', LIBRARY], ['example', EXAMPLE_PROJECT]]) {
    const loaded = loadProject(data);
    ok(loaded.ok && hiddenContent(loaded.model).count === 0 && unknownContent(loaded.model).length === 0, `the shipped ${name} holds nothing under a choice not in force and nothing no definition presents`);
  }
}

// --- V-INS-015 The licences ride with the software (C-PRJ-003, C-TEC-005) ----

{
  ok(readFile('../app/LICENSE.txt').includes('EUROPEAN UNION PUBLIC LICENCE v. 1.2'), 'the EUPL-1.2 text is reachable at LICENSE.txt');
  ok(readFile('../app/assets/fonts/LICENSE.txt').includes('SIL OPEN FONT LICENSE'), 'the OFL rides with the fonts');
  ok(readFile('../app/assets/icons/LICENSE.txt').includes('Apache License'), 'the Apache licence rides with the icons');
}

// --- V-INS-026 The project schema rides with the software (F-PER-001) --------

{
  ok(readFile('../app/schema.json') === readFile('../specs/schema.json'), 'the schema served beside the software is the specification, byte for byte');
  ok(readFile('../app/modules/about.js').includes("link('schema.json', 'Project schema')"), 'and About links it');
}

// --- V-INS-016 No standard's content is transcribed (C-PRJ-005) --------------

{
  const doc = readFile('../specs/attributes.md');
  ok(!doc.includes('PL risk graph') && !doc.includes('SIL matrix') && !doc.includes('| rated |') && !doc.includes('ISO 13849-1:2023, Safety of machinery'), 'no table of a harmonised standard reads a level, the tool ships no table nobody has verified');
  ok(!readFile('../app/modules/rating.js').includes('PL_') && !readFile('../app/modules/rating.js').includes('SIL_'), "the rating dialog draws the scenario's methods alone");
  ok(doc.includes('| [2] | EARS, Easy Approach to Requirements Syntax') && doc.includes('| Pattern | Syntax, EARS [2] |'), 'the requirement patterns cite their source');
  const patternRows = Object.fromEntries([...doc.matchAll(/^\| ([A-Z][a-z ]+) \| `([^`]+)` \|$/gm)].map((match) => [match[1], match[2]]));
  deepEqual(patternRows, REQUIREMENT_PATTERNS, "and the document's table of patterns is the one the software notes under the requirement");
}

// --- V-INS-017 Every glyph drawn is in the sprite, with its provenance (C-TEC-005, G-SYS-004) ---

{
  const origin = readFile('../app/assets/icons/ORIGIN.md');
  const named = new Set();
  for (const [, source] of sources) for (const [, glyph] of source.matchAll(/'(i-[a-z0-9-]+)'/g)) named.add(glyph);
  for (const [, glyph] of page.matchAll(/href="#(i-[a-z0-9-]+)"/g)) named.add(glyph);
  ok(named.size > 30, `the software names ${named.size} glyphs`);
  for (const glyph of [...named].sort()) {
    ok(page.includes(`<symbol id="${glyph}"`), `${glyph} is in the sprite`);
    ok(origin.includes(`\`${glyph}\``), `${glyph} has its provenance recorded`);
  }
  const actions = createActions({ store: createStore({ storage: fakeStorage() }), flows: {} });
  ok(actions.every((action) => named.has(action.icon)), 'every action draws under a named glyph');
}

// --- V-INS-018 The ways into a project are the actions themselves (F-APP-002) ---

{
  const actions = createActions({ store: createStore({ storage: fakeStorage() }), flows: {} });
  for (const offer of LANDING_OFFER) {
    const action = actions.find((held) => held.id === offer.id);
    ok(action !== undefined && action.label === offer.label && action.icon === offer.icon, `the landing's ${offer.id} is the action, under its label and glyph`);
  }
  ok(!readFile('../app/modules/navigator.js').includes('landing-'), 'and the navigator landing carries no buttons, they live in one place');
}

// --- V-INS-019 Pane headers are landmarks (G-SYS-005, N-ACC-001) -------------

{
  ok(!page.includes('pane-title'), 'no pane header only names its pane');
  for (const pane of ['Navigator', 'Editor', 'Relationships']) {
    ok(page.includes(`aria-label="${pane}"`), `the ${pane} pane stays an ARIA landmark`);
  }
  ok(!page.includes(' title="'), 'no control on the page relies on a browser title for its name');
}

// --- V-INS-020 The pre-paint theme script speaks the store's literals (N-CMP-002) ---

{
  const script = readFile('../app/theme.js');
  const source = readFile('../app/modules/store.js');
  const key = source.match(/const THEME_KEY = '([^']+)'/)?.[1];
  ok(typeof key === 'string', 'the store names its theme key');
  ok(script.includes(`localStorage.getItem('${key}')`), "the theme script reads the store's own key");
  const themes = source
    .match(/const THEMES = \[([^\]]+)\]/)?.[1]
    .match(/'[^']+'/g)
    .map((quoted) => quoted.slice(1, -1));
  ok(Array.isArray(themes) && themes.length === 2, 'the store holds two themes');
  ok(script.includes(`stored === '${themes[0]}' || stored === '${themes[1]}'`), "the theme script accepts exactly the store's theme values");
  ok(script.includes(`? '${themes[1]}' : '${themes[0]}'`), 'and its system fallback lands on the same pair');
}

// --- V-INS-021 The minimum viewport (F-APP-001, N-CMP-001) -------------------

{
  const shell = readFile('../app/modules/shell.js');
  const floor = (name) => Number(shell.match(new RegExp(`const ${name} = (\\d+);`))?.[1]);
  const bar = (selector) => Number(sheet.match(new RegExp(`\\n${selector} \\{[^}]*\\n  height: (\\d+)px;`))?.[1]);
  const across = floor('NAVIGATOR_FLOOR') + 1 + floor('COLUMN_FLOOR');
  const down = bar('\\.shell-bar') + floor('EDITOR_FLOOR') + 1 + floor('RELATIONSHIPS_FLOOR') + bar('\\.status-bar');
  ok(across === 667 && down === 324, `the floors and the bars sum to the supported viewport, 667 wide and 324 tall: ${across} by ${down}`);
  ok(shell.includes("createSplit({ container: row, axis: 'x'") && /\n\.workspace \{[^}]*overflow: auto;/.test(sheet) && !/\nbody \{[^}]*min-(width|height)/.test(sheet), 'the row across holds the floors and the workspace scrolls under them, the page holding none');
  ok(!page.includes('desktop-sized screen') && !sheet.includes('small-viewport'), 'and no notice stands in for the layout');
}

// --- V-INS-022 Pointer targets (N-ACC-001) -----------------------------------

{
  ok(sheet.includes('.splitter-vertical::after { inset: 0 -12px 0 0;') && sheet.includes('.splitter-horizontal::after { inset: 0 0 -12px 0;'), 'the splitters take a 13px pointer target, the 1px line and 12px into the pane that follows, leaving the pane before its scrollbar');
}

// --- V-INS-023 Text carries AA contrast in both themes (N-ACC-001) -----------

{
  const g100At = sheet.indexOf(':root[data-theme="g100"]');
  const themes = { white: sheet.slice(0, g100At), g100: sheet.slice(g100At).split('}')[0] };

  /** @param {string} block @param {string} name */
  const token = (block, name) => {
    const match = block.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`));
    if (!match) throw new Error(`token --${name} not found`);
    return match[1];
  };
  /** @param {string} hex */
  const luminance = (hex) => {
    const channel = (index) => {
      const value = Number.parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16) / 255;
      return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2);
  };
  /** @param {string} one @param {string} other */
  const contrast = (one, other) => {
    const [high, low] = [luminance(one), luminance(other)].sort((a, b) => b - a);
    return (high + 0.05) / (low + 0.05);
  };

  for (const [theme, block] of Object.entries(themes)) {
    const background = token(block, 'background');
    const layer = token(block, 'layer');
    for (const name of ['text', 'text-second', 'text-helper', 'link', 'danger-text', 'accent']) {
      ok(contrast(token(block, name), background) >= 4.5, `${theme}: --${name} carries AA on the background`);
    }
    for (const name of ['text', 'text-second', 'text-helper']) {
      ok(contrast(token(block, name), layer) >= 4.5, `${theme}: --${name} carries AA on the layer`);
    }
    const second = token(block, 'layer-02');
    for (const name of ['text', 'text-second', 'text-helper', 'link', 'danger-text']) {
      ok(contrast(token(block, name), second) >= 4.5, `${theme}: --${name} carries AA on the second layer, a dialog's body`);
    }
    for (const name of ['pillar-system', 'pillar-legislative', 'pillar-risk', 'pillar-requirements']) {
      ok(contrast(token(block, name), background) >= 3, `${theme}: --${name} carries 3:1 for the type icons`);
    }
    ok(contrast(token(block, 'focus'), background) >= 3, `${theme}: the focus ring carries 3:1`);
  }

  ok(!sheet.includes('var(--text-place)'), 'the placeholder tier styles no text, what reads must meet AA');
  ok(sheet.includes('.dialog a { color: var(--link); text-decoration: underline; }'), 'a link inside prose is underlined, colour alone cannot mark it (N-ACC-002)');
}

// --- V-INS-024 The typefaces, vendored and applied (G-SYS-002, G-SYS-003) ----

{
  const faces = [...sheet.matchAll(/@font-face \{\s*font-family: "([^"]+)";\s*src: url\("assets\/fonts\/([^"]+)"\) format\("woff2"\);/g)].map((match) => [match[1], match[2]]);
  deepEqual(faces.map(([family]) => family), ['IBM Plex Sans', 'IBM Plex Sans', 'IBM Plex Mono'], 'the two typefaces are declared from the stylesheet, Plex Sans in two weights and Plex Mono in one');
  for (const [, file] of faces) ok(readFile(`../app/assets/fonts/${file}`).length > 0, `${file} is vendored with the software`);
  ok(readFile('../app/assets/fonts/LICENSE.txt').includes('SIL Open Font License') || readFile('../app/assets/fonts/LICENSE.txt').includes('OFL'), 'under their open licence');
  ok(sheet.includes('body {\n  font-family: "IBM Plex Sans", Tahoma, sans-serif;'), 'prose renders in IBM Plex Sans, from the body down');
  ok(sheet.includes('.mono {\n  font-family: "IBM Plex Mono", ui-monospace, monospace;'), 'and identifiers and data values in IBM Plex Mono');
}

// --- The security model cites the verification document truly (no requirement) ---

{
  const verification = readFile('../docs/verification.md');
  const activities = new Map();
  const coverage = new Map();
  for (const line of verification.split('\n')) {
    const row = /^\| ([A-Z]-[A-Z]{3}-\d{3}) \| [^|]* \| ([^|]*) \| (Tested|Partly|Manual|None) \|$/.exec(line);
    if (row) {
      activities.set(row[1], row[2].match(/V-[A-Z]{3}-\d{3}/g) ?? []);
      coverage.set(row[1], row[3]);
    }
  }
  const rank = { Tested: 0, Partly: 1, Manual: 2, None: 3 };
  const order = (id) => ['TST', 'INS', 'DEM', 'ANA'].indexOf(id.slice(2, 5)) * 1000 + Number(id.slice(6));
  const controls = readFile('../docs/security.md').split('\n').filter((line) => /^\| CT-\d{2} \|/.test(line));
  ok(controls.length > 30, 'the controls table is found');
  for (const line of controls) {
    const cells = line.split('|').map((cell) => cell.trim());
    const requirements = cells[3].match(/[A-Z]-[A-Z]{3}-\d{3}/g);
    if (!requirements) continue;
    const expected = [...new Set(requirements.flatMap((id) => activities.get(id) ?? []))].sort((a, b) => order(a) - order(b));
    const cited = cells[5].match(/V-[A-Z]{3}-\d{3}/g) ?? [];
    deepEqual(cited, expected, `${cells[1]} cites the activities verification.md lists for its requirements`);
    const weakest = requirements.map((id) => coverage.get(id) ?? 'None').sort((a, b) => rank[b] - rank[a])[0];
    ok(cells[6] === weakest, `${cells[1]} carries the coverage verification.md gives its requirements`);
  }
}

// --- The release line (no requirement) ------------------------------------

{
  const version = readFile('../app/modules/version.js');
  ok(/export const VERSION = '\d+\.\d+\.\d+(-[0-9A-Za-z.]+)?';/.test(version) && /export const PHASE = '[A-Z][a-z]+( beta)?';/.test(version), 'the version is a semantic version and the phase one word, two constants in one module');
}

// --- V-INS-025 Every name a file of each version can contain still exists, or is placed by a migration (F-PER-004, F-PER-007) ---

for (const version of [1, 2]) {
  const published = JSON.parse(readFile(`fixtures/schema-${version}-names.json`));
  /** The keys a migration from this version places, so a file holding them keeps its meaning without the definition. */
  const placed = version === 1 ? { PROJECT: REVISION_KEYS_V1 } : {};
  /** The choice values a migration from this version keeps as written and states, the select showing them as not an option until the user chooses. */
  const kept = version === 1 ? { REQ: { type: REQUIREMENT_TYPES_V1 } } : {};
  const missing = [];
  for (const code of published.entityTypes) if (!Object.hasOwn(ENTITY_TYPES, code)) missing.push(`entity type ${code}`);
  for (const [id, ends] of Object.entries(published.relationshipTypes)) {
    const type = RELATIONSHIP_TYPES[id];
    if (!type) missing.push(`relationship type ${id}`);
    else if (type.source !== ends.source || type.target !== ends.target) missing.push(`relationship type ${id} from ${ends.source} to ${ends.target}`);
  }
  for (const [code, keys] of Object.entries(published.attributes)) {
    const definitions = new Map(attributesFor(code).map((definition) => [definition.key, definition]));
    for (const [key, values] of Object.entries(keys)) {
      const definition = definitions.get(key);
      if (!definition) {
        if (!(placed[code] ?? []).includes(key)) missing.push(`${code} attribute ${key}`);
        continue;
      }
      for (const value of values) if (!(definition.values ?? []).includes(value) && !(kept[code]?.[key] ?? []).includes(value)) missing.push(`${code} attribute ${key} value ${value}`);
    }
  }
  ok(published.schemaVersion === version && published.entityTypes.length === 18 && Object.keys(published.relationshipTypes).length === 44, `the frozen list is the one version ${version} published, eighteen entity types and forty-four relationship types`);
  ok(missing.length === 0, `every type code, relationship type with its ends, attribute key and choice value version ${version} published still exists or is placed by a migration, so a version ${version} file keeps its meaning${missing.length > 0 ? ` (missing: ${missing.join(', ')})` : ''}`);
}

summary('test-pins');

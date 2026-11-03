"""The browser drives: the software opened in headless Chrome and acted on
as a user would, each drive a demonstration named by its V-DEM identifier
in manual.md. Run from this directory with `python3 drives.py`. It serves
app/ on a free local port, opens a fresh browser profile per drive,
reports each drive's result with any console error, exception or failed
request the page raised, and exits non-zero when any drive fails.
Python's standard library and a local Chrome, nothing to install."""

import http.server
import json
import os
import select
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import time
import traceback

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(HERE, '..', 'app')
CHROME_PATHS = [
    os.environ.get('CHROME', ''),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    shutil.which('google-chrome') or '',
    shutil.which('chromium') or '',
    shutil.which('chromium-browser') or '',
]


def chrome_path():
    for path in CHROME_PATHS:
        if path and os.path.exists(path):
            return path
    raise SystemExit('No Chrome was found. Set CHROME to the browser executable.')


class Handler(http.server.SimpleHTTPRequestHandler):
    """app/ served as files, with no request log."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=APP, **kwargs)

    def log_message(self, *args):
        pass


class Server:
    """app/ served on a free port, quietly, for the length of the run."""

    def start(self):
        self.httpd = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        self.port = self.httpd.server_address[1]
        threading.Thread(target=self.httpd.serve_forever, daemon=True).start()
        return f'http://127.0.0.1:{self.port}/'

    def stop(self):
        self.httpd.shutdown()


class Page:
    """One headless Chrome on a fresh profile, driven over the DevTools pipe."""

    def __init__(self, url):
        self.profile = tempfile.mkdtemp(prefix='openconformity-drive-')
        r0, w0 = os.pipe()
        r1, w1 = os.pipe()
        while r0 < 5:
            r0 = os.dup(r0)
        while w1 < 5:
            w1 = os.dup(w1)
        flags = ['--headless=new', '--disable-gpu', '--no-first-run', '--window-size=1400,900', f'--user-data-dir={self.profile}']
        if os.environ.get('CI'):
            flags += ['--no-sandbox', '--disable-dev-shm-usage']
        self.proc = subprocess.Popen(
            [chrome_path(), *flags, '--remote-debugging-pipe', 'about:blank'],
            pass_fds=(3, 4), stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            preexec_fn=lambda: (os.dup2(r0, 3), os.dup2(w1, 4)))
        os.close(r0)
        os.close(w1)
        self.out = os.fdopen(w0, 'wb', 0)
        self.inp = os.fdopen(r1, 'rb', 0)
        self.buffer = b''
        self.seq = 0
        self.events = []
        target = self.call('Target.createTarget', {'url': 'about:blank'})['targetId']
        self.session = self.call('Target.attachToTarget', {'targetId': target, 'flatten': True})['sessionId']
        for method in ('Runtime.enable', 'Log.enable', 'Page.enable', 'Network.enable'):
            self.call(method, session=True)
        self.call('Network.setCacheDisabled', {'cacheDisabled': True}, session=True)
        self.navigate(url)

    def send(self, method, params=None, session=False):
        self.seq += 1
        message = {'id': self.seq, 'method': method, 'params': params or {}}
        if session:
            message['sessionId'] = self.session
        self.out.write(json.dumps(message).encode() + b'\0')
        return self.seq

    def read(self):
        while b'\0' not in self.buffer:
            ready, _, _ = select.select([self.inp], [], [], 60)
            if not ready:
                raise RuntimeError('no answer from Chrome in 60 s')
            chunk = os.read(self.inp.fileno(), 65536)
            if not chunk:
                raise RuntimeError('Chrome closed')
            self.buffer += chunk
        raw, self.buffer = self.buffer.split(b'\0', 1)
        return json.loads(raw)

    def call(self, method, params=None, session=False):
        wanted = self.send(method, params, session)
        while True:
            message = self.read()
            if message.get('id') == wanted:
                if 'error' in message:
                    raise RuntimeError(message['error'].get('message', 'DevTools error'))
                return message.get('result', {})
            self.events.append(message)

    def settle(self, seconds=1.5):
        """Read events until the page has been quiet for the time given, the load event shortening the wait."""
        deadline = time.time() + max(seconds, 4)
        while time.time() < deadline:
            ready, _, _ = select.select([self.inp], [], [], 0.2)
            if not ready:
                continue
            message = self.read()
            self.events.append(message)
            if message.get('method') == 'Page.loadEventFired':
                deadline = min(deadline, time.time() + seconds)

    def navigate(self, url):
        self.call('Page.navigate', {'url': url}, session=True)
        self.settle()

    def reload(self):
        self.call('Page.reload', session=True)
        self.settle()

    def viewport(self, width, height):
        self.call('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': False}, session=True)
        self.settle(0.5)

    def wheel(self, x, y, dx, dy):
        """Turn the mouse wheel over a point, as a user would, and let the scroll land."""
        self.call('Input.dispatchMouseEvent', {'type': 'mouseWheel', 'x': x, 'y': y, 'deltaX': dx, 'deltaY': dy}, session=True)
        self.settle(0.5)

    def eval(self, expression):
        """Evaluate an expression, awaiting a promise, and return its value or raise its error."""
        result = self.call('Runtime.evaluate', {'expression': expression, 'returnByValue': True, 'awaitPromise': True}, session=True)
        if 'exceptionDetails' in result:
            held = result['exceptionDetails'].get('exception', {})
            raise AssertionError(f"the page threw {held.get('description', result['exceptionDetails'].get('text'))}")
        return result.get('result', {}).get('value')

    def problems(self):
        """Every console error, exception and failed request so far, then forgotten."""
        found = []
        for message in self.events:
            method = message.get('method')
            params = message.get('params', {})
            if method == 'Runtime.consoleAPICalled' and params['type'] in ('error', 'warning', 'assert'):
                found.append(f"console {params['type']}: " + ' '.join(str(a.get('value', a.get('description', ''))) for a in params['args']))
            elif method == 'Runtime.exceptionThrown':
                found.append('exception: ' + str(params['exceptionDetails'].get('exception', {}).get('description', params['exceptionDetails'].get('text'))))
            elif method == 'Log.entryAdded' and params['entry']['level'] in ('error', 'warning'):
                found.append(f"{params['entry']['level']}: {params['entry']['text']}")
            elif method == 'Network.responseReceived' and params['response']['status'] >= 400:
                found.append(f"request {params['response']['status']}: {params['response']['url']}")
        self.events = []
        return found

    def close(self):
        self.proc.kill()
        self.proc.wait()
        shutil.rmtree(self.profile, ignore_errors=True)


# --- The page helpers every drive shares, as JavaScript ---------------------

HELPERS = """
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const byText = (sel, text) => [...document.querySelectorAll(sel)].find((e) => e.textContent.trim().startsWith(text));
  const row = (id) => document.querySelector('.tree-row[data-id="' + id + '"]');
  const key = (el, init) => el.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }));
  const dialogTitle = () => document.querySelector('.dialog-title')?.textContent ?? null;
  const menu = async (item, entry) => { byText('.menubar-item', item)?.click(); await wait(250); const e = byText('.menu-entry', entry); if (!e) throw new Error('no menu entry ' + entry); e.click(); await wait(400); };
  const loadExample = async () => { await menu('File', 'Load example'); if (dialogTitle()) { byText('.dialog-button', 'Load')?.click(); await wait(400); } };
  const must = (held, what) => { if (!held) throw new Error(what); };
  const entityId = (r) => /^[A-Z]{3}-\\d{3}$/.test(r.dataset.id || '');
  const firstEntity = async () => {
    for (let i = 0; i < 20; i += 1) {
      const e = [...document.querySelectorAll('.tree-row')].find(entityId);
      if (e) return e;
      const f = [...document.querySelectorAll('.tree-row')].find((r) => (r.dataset.id || '').startsWith('F-') && r.getAttribute('aria-expanded') === 'false');
      must(f, 'a folder to open');
      f.click(); await wait(150); key(row(f.dataset.id), { key: 'ArrowRight' }); await wait(250);
    }
    throw new Error('no entity found in the tree');
  };
  const collapseAll = async () => {
    for (let i = 0; i < 20; i += 1) {
      const f = [...document.querySelectorAll('.tree-row')].find((r) => (r.dataset.id || '').startsWith('F-') && r.getAttribute('aria-expanded') === 'true');
      if (!f) return;
      f.querySelector('.twisty').click(); await wait(200);
      if (row(f.dataset.id)?.getAttribute('aria-expanded') === 'true') { row(f.dataset.id).click(); await wait(150); key(row(f.dataset.id), { key: 'ArrowLeft' }); await wait(250); }
    }
  };
"""


def script(body):
    """A drive's JavaScript as one awaited expression over the helpers."""
    return f'(async () => {{ {HELPERS} {body} return true; }})()'


# --- The drives ----------------------------------------------------------------

def drive_001(page):
    page.eval(script("""
      must(document.querySelector('header.shell-bar') && document.querySelector('nav[aria-label="Main"]'), 'the shell bar and its navigation are landmarks');
      must(document.querySelector('main.workspace'), 'the workspace is the main landmark');
      for (const name of ['Navigator', 'Editor', 'Relationships']) must(document.querySelector('section[aria-label="' + name + '"]'), name + ' is a labelled region');
      await loadExample();
      const nav = document.querySelector('#pane-navigator').getBoundingClientRect();
      const editor = document.querySelector('#pane-editor').getBoundingClientRect();
      const rel = document.querySelector('#pane-relationships').getBoundingClientRect();
      must(nav.height > editor.height && editor.bottom <= rel.top + 1, 'the navigator stands at full height with the editor over the relationship pane');
    """))


def drive_002(page):
    page.viewport(600, 300)
    page.eval(script("""
      await loadExample();
      const doc = document.documentElement;
      const workspace = document.querySelector('#workspace');
      must(doc.scrollWidth === innerWidth && doc.scrollHeight === innerHeight, 'below the supported viewport the page keeps the window: ' + doc.scrollWidth + ' by ' + doc.scrollHeight);
      must(workspace.scrollWidth >= 667 && workspace.scrollHeight > workspace.clientHeight, 'and the workspace keeps the floors: ' + workspace.scrollWidth + ' by ' + workspace.scrollHeight);
      must(!document.querySelector('.small-viewport'), 'and no notice stands in the way');
      const inWindow = (selector) => { const box = document.querySelector(selector).getBoundingClientRect(); return box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight; };
      must(inWindow('#shell-theme') && inWindow('#status-messages'), 'the shell bar and the status bar keep the window, the theme and the messages in reach');
      must(Math.round(document.querySelector('#pane-navigator').getBoundingClientRect().width) === 341 && Math.round(document.querySelector('#workspace-column').getBoundingClientRect().width) === 325, 'the navigator and the column hold their floors');
      const form = document.querySelector('#pane-editor .form');
      must(form.scrollWidth === 1088 && form.scrollWidth > form.clientWidth, 'the form keeps the width of the graph with its gutter and scrolls inside its pane');
      const heights = [document.querySelector('#pane-editor'), document.querySelector('#pane-relationships')].map((pane) => Math.round(pane.getBoundingClientRect().height));
      must(heights[0] === 65 && heights[1] === 185, 'and so do the editor and the relationship pane: ' + heights.join(' and '));
    """))
    # The wheel over the navigator's toolbar, where no pane scrolls, as a user reaches the rest.
    page.wheel(100, 64, 400, 0)
    page.wheel(100, 64, 0, 400)
    page.eval(script("""
      const workspace = document.querySelector('#workspace');
      must(workspace.scrollLeft > 0 && workspace.scrollTop > 0, 'and the wheel scrolls the workspace both ways to reach the rest: ' + workspace.scrollLeft + ' by ' + workspace.scrollTop);
      must(window.scrollX === 0 && window.scrollY === 0, 'the page staying put');
      workspace.scrollTo(0, 0);
    """))
    page.viewport(700, 600)
    page.eval(script("""
      await menu('Edit', 'Import from library'); await wait(600);
      must(document.querySelector('.library-import').getBoundingClientRect().right > innerWidth, 'with the library open the row is wider than the window, Import past its edge');
    """))
    page.wheel(500, 64, 400, 0)
    page.eval(script("""
      const box = document.querySelector('.library-import').getBoundingClientRect();
      must(box.left >= 0 && box.right <= innerWidth, 'and the wheel over the head brings Import into reach: ' + Math.round(box.left) + ' to ' + Math.round(box.right));
      byText('#editor-head button', 'Cancel').click(); await wait(400);
      document.querySelector('#workspace').scrollTo(0, 0);
    """))
    page.viewport(600, 500)
    page.eval(script("""
      await menu('View', 'Project model workbook'); await wait(600);
      const workspace = document.querySelector('#workspace');
      must(workspace.scrollWidth === workspace.clientWidth, 'a view takes the window as it stands, holding none of the floors of the panes it covers');
      must([...document.querySelectorAll('#view-head button')].at(-1).getBoundingClientRect().right <= innerWidth, 'its Export in reach');
      const right = document.querySelector('#pane-view .tab-scroll.right');
      must(!right.classList.contains('gone') && right.getBoundingClientRect().right <= innerWidth, 'and the chevron over the end of its tabs in the window');
      byText('#view-head button', 'Close').click(); await wait(400);
    """))
    page.viewport(1400, 900)
    page.eval(script("""
      const doc = document.documentElement;
      const workspace = document.querySelector('#workspace');
      must(doc.scrollWidth === innerWidth && doc.scrollHeight === innerHeight && workspace.scrollWidth === workspace.clientWidth && workspace.scrollHeight === workspace.clientHeight, 'and at the supported size nothing scrolls');
    """))


def drive_004(page):
    page.eval(script("""
      await loadExample();
      await menu('Edit', 'New folder');
      must(dialogTitle() !== null, 'a folder is asked for by name');
      const input = document.querySelector('.dialog input');
      input.value = 'Kept after reload'; input.dispatchEvent(new Event('input', { bubbles: true }));
      byText('.dialog-button', 'Create')?.click() ?? byText('.dialog-button', 'Add')?.click(); await wait(400);
      must([...document.querySelectorAll('.tree-row')].some((r) => r.textContent.includes('Kept after reload')), 'the folder is in the tree');
    """))
    page.reload()
    page.eval(script("""
      must(document.title.startsWith('Example project'), 'the project is back after the reload');
      must([...document.querySelectorAll('.tree-row')].some((r) => r.textContent.includes('Kept after reload')), 'and the change with it');
    """))


def drive_005(page):
    page.eval(script("""
      await loadExample();
      await menu('File', 'Clear stored data');
      must(dialogTitle() === 'Clear stored data', 'clearing asks first');
      byText('.dialog-button', 'Cancel')?.click(); await wait(300);
      must(document.title.startsWith('Example project'), 'and cancel keeps the project');
      await menu('File', 'Clear stored data');
      byText('.dialog-button', 'Clear')?.click(); await wait(500);
      must(!document.title.startsWith('Example project') && document.querySelector('.empty-state-title'), 'clearing forgets the project and lands on the landing');
    """))
    page.reload()
    page.eval(script("must(!document.title.startsWith('Example project'), 'and nothing comes back after a reload');"))


def drive_006(page):
    page.eval(script("""
      await loadExample();
      const first = await firstEntity();
      first.click(); await wait(300);
      const head = document.querySelector('#editor-head').textContent;
      must(head.includes(first.dataset.id), 'the editor head names the selected entity');
      must(document.querySelectorAll('#editor-body .cell-value, #editor-body .field-input').length > 0, 'and its attributes stand in the editor pane');
    """))


def drive_015(page):
    page.eval(script("""
      await loadExample();
      const disabled = [...document.querySelectorAll('#pane-relationships .pane-head button')].map((b) => (b.getAttribute('aria-label') || b.textContent.trim()) + ':' + b.disabled);
      must(disabled.includes('Graph:false') && disabled.includes('List:false') && disabled.includes('Messages:false'), 'the tabs stay live with nothing selected: ' + disabled.join(' '));
      must(disabled.some((d) => d.startsWith('Filter the relationships:true')), 'the filter is disabled');
      must(disabled.includes('Hide the relationships:false'), 'and the hide button works');
      must(byText('.empty-state-title', 'Nothing selected'), 'over the empty state');
      document.querySelector('#pane-relationships .pane-collapse').click(); await wait(300);
      const bar = [...document.querySelectorAll('#pane-relationships .pane-head button')].map((b) => b.getAttribute('aria-label') || b.textContent.trim());
      must(bar.length === 1 && bar[0] === 'Show the relationships' && Math.round(document.querySelector('#pane-relationships').getBoundingClientRect().height) === 33, 'folded, the head is a bar holding the chevron alone');
      document.querySelector('#pane-relationships .pane-collapse').click(); await wait(300);
      must(document.querySelectorAll('#pane-relationships .pane-head .tab').length === 3, 'and the chevron opens it with its tabs back');
      const entity = await firstEntity();
      entity.click(); await wait(300);
      [...document.querySelectorAll('#pane-relationships .pane-head button')].find((b) => (b.getAttribute('aria-label') || '').startsWith('Filter the relationships')).click(); await wait(300);
      const field = document.querySelector('#pane-relationships .head-search');
      must(field && document.querySelector('#pane-relationships .head-search-clear')?.hidden === true, 'the filter opens with its clear button hidden while empty');
      field.value = 'x'; field.dispatchEvent(new Event('input', { bubbles: true })); await wait(200);
      must(document.querySelector('#pane-relationships .head-search-clear')?.hidden === false, 'and the button shows once it holds text');
      document.querySelector('#pane-relationships .head-search-clear').click(); await wait(300);
      must(!document.querySelector('#pane-relationships .head-search'), 'and clears and closes the filter');
    """))


def drive_016(page):
    page.eval(script("""
      await loadExample();
      const entity = await firstEntity();
      const held = entity.dataset.id;
      entity.click(); await wait(300);
      byText('#pane-relationships .tab', 'List')?.click(); await wait(400);
      const target = document.querySelector('#pane-relationships tr[aria-label^="Select "]');
      must(target, 'the list offers a related entity to select');
      const targetId = target.getAttribute('aria-label').slice(7).split(',')[0];
      await collapseAll();
      must(!row(held) && !row(targetId), 'every folder is collapsed, the selected entity and the target out of view');
      must(document.querySelector('.tree-row.selected') === null, 'with the selection kept but hidden');
      document.querySelector('#pane-relationships tr[aria-label^="Select ' + targetId + '"]').click(); await wait(500);
      const selected = document.querySelector('.tree-row.selected');
      must(selected && selected.dataset.id === targetId, 'selecting from the list selects the entity in the tree and reveals it: ' + selected?.dataset.id);
    """))


def drive_017(page):
    page.eval(script("""
      await loadExample();
      [...document.querySelectorAll('button')].find((b) => b.querySelector('use[href="#i-edit"]')).click(); await wait(300);
      const input = document.querySelector('input.field-input, textarea.field-input');
      input.value = input.value + ' typed'; input.dispatchEvent(new Event('input', { bubbles: true }));
      byText('.menubar-item', 'File').click(); await wait(250);
      must(byText('.menu-entry', 'Save project')?.disabled === true, 'under an edit Save project stands down');
      document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); document.body.click(); await wait(200);
      key(document.querySelector('.tree-row.selected') ?? document.body, { key: 'Escape' }); await wait(300);
      must(dialogTitle() === 'Discard the changes?', 'Escape from the tree asks to discard the dirty draft');
      byText('.dialog-button', 'Discard').click(); await wait(300);
      must(!document.querySelector('.form-button.button-primary'), 'and leaves the edit');
      byText('.menubar-item', 'File').click(); await wait(250);
      must(byText('.menu-entry', 'Save project')?.disabled === false, 'Save project is offered again');
      document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); document.body.click(); await wait(200);
    """))


def drive_019(page):
    page.eval(script("""
      await loadExample();
      const ids = [...document.querySelectorAll('.tree-row')].map((r) => r.dataset.id).filter((id) => id && id.startsWith('F-'));
      const id = ids[0], target = ids[ids.length - 1];
      row(id).click(); await wait(200);
      key(row(id), { key: 'x', metaKey: true, ctrlKey: true }); await wait(300);
      must(row(id).classList.contains('cut'), 'the cut row is dimmed');
      byText('.menubar-item', 'Edit').click(); await wait(250);
      must(byText('.menu-entry', 'Paste') && byText('.menu-entry', 'Cut'), 'Cut and Paste stand in the Edit menu');
      document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); document.body.click(); await wait(200);
      row(target).click(); await wait(200);
      key(row(target), { key: 'v', metaKey: true, ctrlKey: true }); await wait(400);
      key(row(target), { key: 'ArrowRight' }); await wait(300);
      must(row(id) && row(id).getAttribute('aria-level') === '3' && !row(id).classList.contains('cut'), 'the row is filed inside the target and the dimming is gone');
      row(id).click(); await wait(200);
      key(row(id), { key: 'x', metaKey: true, ctrlKey: true }); await wait(200);
      key(document.body, { key: 'Escape' }); await wait(300);
      must(!row(id).classList.contains('cut'), 'Escape forgets the cut');
      const drag = (from, to, type) => { const data = new DataTransfer(); from.dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: data })); const over = new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: data, clientY: to.getBoundingClientRect().top + 8 }); to.dispatchEvent(over); const allowed = over.defaultPrevented; to.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data, clientY: to.getBoundingClientRect().top + 8 })); from.dispatchEvent(new DragEvent('dragend', { bubbles: true, dataTransfer: data })); return allowed; };
      const project = document.querySelector('.tree-row.project-row') || document.querySelector('.tree-row[aria-level="1"]');
      must(project, 'the project row stands at the top');
      must(drag(row(id), project, 'drop'), 'a drag over the project row is allowed');
      await wait(400);
      must(row(id).getAttribute('aria-level') === '2', 'and the drop files the row at the root: level ' + row(id).getAttribute('aria-level'));
    """))


def drive_020(page):
    page.eval(script("""
      await loadExample();
      const before = document.querySelectorAll('.tree-row').length;
      const ids = [...document.querySelectorAll('.tree-row')].map((r) => r.dataset.id).filter((id) => id && id.startsWith('F-'));
      row(ids[0]).click(); await wait(200);
      key(row(ids[0]), { key: 'c', metaKey: true, ctrlKey: true }); await wait(300);
      row(ids[ids.length - 1]).click(); await wait(200);
      key(row(ids[ids.length - 1]), { key: 'v', metaKey: true, ctrlKey: true }); await wait(500);
      const copy = document.querySelector('.tree-row.selected');
      must(copy && copy.dataset.id !== ids[0] && copy.getAttribute('aria-level') === '3', 'the copy is selected inside the folder under a new identifier');
      must(document.querySelectorAll('.tree-row').length > before, 'with its subtree');
      key(copy, { key: 'v', metaKey: true, ctrlKey: true }); await wait(500);
      must(document.querySelector('.tree-row.selected').dataset.id !== copy.dataset.id, 'a second paste makes another copy');
      byText('.menubar-item', 'Edit').click(); await wait(250);
      must(byText('.menu-entry', 'Copy'), 'Copy stands in the Edit menu');
    """))


def drive_021(page):
    page.eval(script("""
      await loadExample();
      const esr = await (async () => { for (let i = 0; i < 30; i += 1) { const all = [...document.querySelectorAll('.tree-row')].filter((r) => /^ESR-\\d{3}$/.test(r.dataset.id || '')); const levels = {}; for (const r of all) (levels[r.getAttribute('aria-level')] ??= []).push(r.dataset.id); const best = Object.values(levels).sort((a, b) => b.length - a.length)[0] ?? []; if (best.length >= 3) return best.slice(0, 3); const f = [...document.querySelectorAll('.tree-row')].find((r) => (r.dataset.id || '') && r.getAttribute('aria-expanded') === 'false'); must(f, 'a folder to open'); f.click(); await wait(100); key(row(f.dataset.id), { key: 'ArrowRight' }); await wait(200); } throw new Error('no three requirements'); })();
      row(esr[0]).click(); await wait(200);
      row(esr[2]).dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true })); await wait(300);
      must(document.querySelectorAll('.tree-row.selected').length === 3 && row(esr[2]).classList.contains('anchor'), 'a Shift click selects the range with the last as anchor');
      key(row(esr[2]), { key: 'ArrowUp', metaKey: true, ctrlKey: true }); await wait(300);
      must(row(esr[1]).classList.contains('focused') && document.querySelectorAll('.tree-row.selected').length === 3, 'Cmd up moves the focus and keeps the selection');
      key(row(esr[1]), { code: 'Space', key: ' ', metaKey: true, ctrlKey: true }); await wait(300);
      must(document.querySelectorAll('.tree-row.selected').length === 2, 'Cmd Space removes the focused row from the selection');
      key(document.querySelector('.tree-row.anchor'), { key: 'Escape' }); await wait(300);
      must(document.querySelectorAll('.tree-row.selected').length === 1, 'Escape returns to the anchor');
      key(document.querySelector('.tree-row.selected'), { key: 'a', metaKey: true, ctrlKey: true }); await wait(300);
      must(document.querySelectorAll('.tree-row.selected').length > 3, 'Cmd A selects every row shown');
      row(esr[0]).click(); await wait(200);
      row(esr[2]).dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true })); await wait(300);
      must(byText('#editor-body .empty-state-title', '3 essential requirements selected'), 'the editor names the set');
      [...document.querySelectorAll('#editor-head button')].find((b) => b.querySelector('use[href="#i-edit"]')).click(); await wait(400);
      must(byText('#editor-head .button-primary', 'Save for 3'), 'Edit opens the form for the three');
      must(document.querySelectorAll('#editor-body table').length === 0, 'with no table offered');
      const select = document.querySelector('#editor-body select[data-key="applicable"]'); select.value = 'No'; select.dispatchEvent(new Event('change', { bubbles: true }));
      byText('#editor-head .button-primary', 'Save').click(); await wait(600);
      must(document.querySelector('.toast-title')?.textContent === 'Applicable set on 3 essential requirements' && document.querySelector('.toast-action'), 'the toast names what was set and offers Undo');
      row(esr[1]).click(); await wait(300);
      must([...document.querySelectorAll('#editor-body .tag')].some((t) => t.textContent === 'No'), 'the second holds the value');
      row(esr[0]).click(); await wait(200);
      const folder = [...document.querySelectorAll('.tree-row')].find((r) => (r.dataset.id || '').startsWith('F-'));
      must(folder, 'a folder in view');
      folder.dispatchEvent(new MouseEvent('click', { bubbles: true, metaKey: true })); await wait(300);
      must(byText('#editor-body .empty-state-title', 'Not one type'), 'a mixed selection names its types');
      must([...document.querySelectorAll('#editor-head button')].every((b) => !b.querySelector('use[href="#i-edit"]')), 'and offers no Edit');
      row(esr[0]).click(); await wait(200);
      row(esr[1]).dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true })); await wait(300);
      key(row(esr[1]), { key: 'Delete' }); await wait(400);
      must(dialogTitle() === 'Delete 2 rows?', 'Delete asks once with the count');
      byText('.dialog-button', 'Delete').click(); await wait(500);
      must(!row(esr[0]) && !row(esr[1]) && row(esr[2]), 'and both are gone, the third kept');
    """))


def drive_022(page):
    page.eval(script("""
      await loadExample();
      const entity = await firstEntity();
      const subject = entity.dataset.id;
      entity.click(); await wait(300);
      const add = [...document.querySelectorAll('#pane-relationships button')].find((b) => (b.getAttribute('aria-label') || '').startsWith('Add relationship'));
      must(add && !add.disabled, 'the subject offers Add relationship');
      add.click(); await wait(400);
      must(document.querySelectorAll('.tree-row.pickable').length > 0, 'picking opens with candidates in the tree');
      const other = [...document.querySelectorAll('.tree-row')].find((r) => r.dataset.id && r.dataset.id !== subject && !r.classList.contains('pickable'));
      must(other, 'a row that is not a candidate');
      other.click(); await wait(300);
      must(document.querySelector('.tree-row.selected')?.dataset.id === subject, 'a click on it leaves the selection on the subject');
      key(row(subject), { key: 'ArrowDown' }); await wait(300);
      must(document.querySelector('.tree-row.selected')?.dataset.id === subject && document.querySelector('.tree-row.focused'), 'an arrow moves the focus and not the selection');
      key(document.querySelector('.tree-row.focused'), { key: 'End' }); await wait(300);
      must(document.querySelector('.tree-row.focused') === [...document.querySelectorAll('.tree-row')].at(-1), 'End moves the focus to the last row');
      const candidate = document.querySelector('.tree-row.pickable');
      key(candidate, { key: 'Home' }); await wait(200);
      for (let i = 0; i < 40 && !document.querySelector('.tree-row.focused')?.classList.contains('pickable'); i += 1) { key(document.querySelector('.tree-row.focused') ?? row(subject), { key: 'ArrowDown' }); await wait(80); }
      must(document.querySelector('.tree-row.focused')?.classList.contains('pickable'), 'the focus reaches a candidate');
      key(document.querySelector('.tree-row.focused'), { code: 'Space', key: ' ' }); await wait(300);
      must(document.querySelectorAll('.tree-row.picked').length === 1, 'Space picks the focused candidate');
      key(document.body, { key: 'Escape' }); await wait(300);
      must(document.querySelectorAll('.tree-row.pickable').length === 0, 'Escape leaves the picking');
    """))


def drive_023(page):
    page.eval(script("""
      await loadExample();
      const entity = await firstEntity();
      entity.click(); await wait(300);
      const menuState = async () => { byText('.menubar-item', 'Edit').click(); await wait(250); const state = Object.fromEntries([...document.querySelectorAll('.menu-entry')].map((e) => [(e.querySelector('.menu-entry-label') || e).textContent.trim().split(' ')[0], e.disabled])); document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); document.body.click(); await wait(200); return state; };
      const free = await menuState();
      must(free.Edit === false && free.Add === false && free.New === false && free.Delete === false, 'with nothing open the changers are offered: ' + JSON.stringify(free));
      [...document.querySelectorAll('#pane-relationships button')].find((b) => (b.getAttribute('aria-label') || '').startsWith('Add relationship')).click(); await wait(400);
      const picking = await menuState();
      must(picking.Edit === true && picking.Add === true && picking.New === true && picking.Delete === true && picking.Cut === true, 'while picking the changers stand down, Add relationship among them: ' + JSON.stringify(picking));
      const headEdit = [...document.querySelectorAll('#editor-head button')].find((b) => b.querySelector('use[href="#i-edit"]'));
      must(headEdit && headEdit.disabled, 'and the Edit button in the editor head is disabled');
      key(document.querySelector('.tree-row.selected'), { key: 'Enter' }); await wait(300);
      must(!document.querySelector('#editor-head .button-primary'), 'and Enter on the row opens no edit');
      key(document.body, { key: 'Escape' }); await wait(300);
      must(document.querySelectorAll('.tree-row.pickable').length === 0, 'Escape leaves the picking');
      await menu('Edit', 'Import from library'); await wait(300);
      const library = await menuState();
      must(library.Edit === true && library.New === true && library.Delete === true, 'while the library is open the changers stand down: ' + JSON.stringify(library));
      must(byText('#pane-editor .button-primary', 'Import') && byText('#pane-editor .button-secondary', 'Cancel'), 'the library head reads Import and Cancel');
      byText('#pane-editor .button-secondary', 'Cancel').click(); await wait(300);
      must(!byText('#pane-editor .button-primary', 'Import'), 'and Cancel closes it');
      await menu('View', 'Risk assessment'); await wait(400);
      const viewing = await menuState();
      must(viewing.Edit === true && viewing.New === true && viewing.Delete === true, 'while a view is open the changers stand down: ' + JSON.stringify(viewing));
      const viewEntry = async () => { for (let i = 0; i < 2; i += 1) { byText('.menubar-item', 'View').click(); await wait(250); const e = byText('.menu-entry', 'Risk assessment'); if (e) { const state = e.disabled; document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); document.body.click(); await wait(200); return state; } } return 'absent'; };
      must((await viewEntry()) === false, 'while switching views stays offered');
      const closeView = byText('#pane-view .button-secondary', 'Close');
      must(closeView && byText('#pane-view .head-title', 'Risk assessment') && byText('#pane-view .button-primary', 'Export'), 'the view head names the view and offers Close and Export');
      closeView.click(); await wait(400);
      must(document.querySelector('#pane-view').hidden, 'and closes');
      [...document.querySelectorAll('#editor-head button')].find((b) => b.querySelector('use[href="#i-edit"]')).click(); await wait(300);
      const editing = await menuState();
      must(editing.Add === true && editing.Import === true && editing.New === true && editing.Delete === true, 'while editing the changers stand down, Add relationship and Import among them: ' + JSON.stringify(editing));
      byText('.menubar-item', 'View').click(); await wait(250);
      must(byText('.menu-entry', 'Risk assessment')?.disabled === true, 'and the views stand down too');
      document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); document.body.click(); await wait(200);
      const editedId = document.querySelector('.tree-row.selected').dataset.id;
      const otherRow = [...document.querySelectorAll('.tree-row')].find((r) => r.dataset.id && r.dataset.id !== editedId);
      otherRow.click(); await wait(300);
      must(document.querySelector('.tree-row.selected')?.dataset.id === editedId && document.querySelector('#editor-head .button-primary'), 'a click on another row under an edit does nothing');
      const menusBefore = document.querySelectorAll('.dropdown').length;
      otherRow.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true })); await wait(300);
      must(document.querySelectorAll('.dropdown').length === menusBefore, 'and a right click opens no menu');
      byText('#editor-head .button-secondary', 'Cancel').click(); await wait(300);
      must(!document.querySelector('#editor-head .button-primary'), 'Cancel leaves the edit');
    """))


def drive_024(page):
    page.eval(script("""
      await loadExample();
      const entity = await firstEntity();
      entity.click(); await wait(300);
      document.querySelector('#navigator-toolbar .pane-collapse').click(); await wait(300);
      await menu('Edit', 'Import from library'); await wait(500);
      must(Math.round(document.querySelector('#pane-navigator').getBoundingClientRect().width) > 32, 'opening the library opens a folded navigator, the selection being where the import is filed');
      const act = document.querySelector('.library-row[data-id="LEG-004"]');
      must(act, 'the Machinery Regulation stands in the open legislation catalogue');
      must(document.querySelector('#navigator-toolbar .pane-collapse').disabled, 'and the navigator does not fold while the library is open, the selection being where the import is filed');
      act.click(); await wait(300);
      const tabs = [...document.querySelectorAll('.library-preview .tabs .tab')].map((t) => t.textContent);
      must(tabs.join() === 'Legislation,Applicability,Diagram,Notes', 'the preview carries the tabs the editor gives the type: ' + tabs.join());
      const names = [...document.querySelectorAll('.library-preview .cells:not([hidden]) .cell-name > span:first-child')].map((n) => n.textContent);
      must(names.join() === 'Identifier,Reference,Title,Link', 'and every field of the first tab, filled or not: ' + names.join());
      must(document.querySelector('.library-preview .cell-value.mono').textContent === 'LEG-004', "with the library's identifier");
      document.querySelectorAll('.library-preview .tabs .tab')[1].click(); await wait(200);
      const empty = [...document.querySelectorAll('.library-preview .cells:not([hidden]) .cell-value')].map((n) => n.textContent);
      must(empty.join() === '–,–', 'an empty tab shows its fields with the dash: ' + empty.join());
      must(!document.querySelector('.library-preview .notice'), 'and no notice is placed');
      document.querySelector('.library-row[data-id="F-19"]').click(); await wait(200);
      must(document.querySelector('.library-preview .library-preview-head').textContent === 'Nothing to preview', 'a catalogue row leaves the preview with its label');
      const librarySplitter = document.querySelector('.library-split .splitter'); librarySplitter.focus(); for (let i = 0; i < 80; i++) key(librarySplitter, { key: 'ArrowRight' }); await wait(200);
      const tree = Math.round(document.querySelector('.library-tree').getBoundingClientRect().width);
      must(tree > 341, 'the library tree drags wider than its floor: ' + tree);
      const splitter = document.querySelector('#splitter-main'); splitter.focus(); for (let i = 0; i < 80; i++) key(splitter, { key: 'ArrowRight' }); await wait(200);
      const width = (sel) => Math.round(document.querySelector(sel).getBoundingClientRect().width);
      must(width('.library-tree') === 200 && width('.library-split .library-side:last-child') === 209, 'a navigator drag folds the library tree down to its floor and stops at the preview, which never gives: ' + width('.library-tree') + ' and ' + width('.library-split .library-side:last-child'));
      for (let i = 0; i < 80; i++) key(splitter, { key: 'ArrowLeft' }); await wait(200);
      must(width('.library-tree') === tree, 'and the tree unfolds to the width it had as the drag comes back: ' + width('.library-tree'));
      [...document.querySelectorAll('#pane-editor .pane-head button')].find((b) => b.textContent.trim() === 'Cancel').click(); await wait(400);
      must(!document.querySelector('.column.library-open') && !document.querySelector('#navigator-toolbar .pane-collapse').disabled, 'the library closed by Cancel, the navigator folds again');
    """))


def drive_025(page):
    page.eval(script("""
      await loadExample();
      const pane = document.querySelector('#pane-navigator');
      const chevron = document.querySelector('#navigator-toolbar .pane-collapse');
      must(chevron && chevron.getAttribute('aria-expanded') === 'true' && chevron === document.querySelector('#navigator-toolbar').lastElementChild, 'the toolbar ends in the chevron, open');
      must(!document.querySelector('#shell-navigator'), 'and the shell bar carries no toggle');
      const column = document.querySelector('#workspace-column').getBoundingClientRect().width;
      chevron.click(); await wait(300);
      must(Math.round(pane.getBoundingClientRect().width) === 32 && document.querySelector('#splitter-main').offsetParent !== null, 'the navigator folds to a rail one button wide with its splitter beside it');
      const shown = [...document.querySelectorAll('#navigator-toolbar > *, #navigator-search, #navigator-body')].filter((e) => e.offsetParent !== null);
      must(shown.length === 1 && shown[0] === chevron && chevron.getAttribute('aria-expanded') === 'false', 'the chevron alone stands in the rail, pointing the other way');
      must(document.querySelector('#workspace-column').getBoundingClientRect().width > column, 'and the column took the width');
      must(document.querySelector('#workspace-row').style.minWidth === '358px', 'and the workspace floor followed the fold, the rail in place of the navigator floor: ' + document.querySelector('#workspace-row').style.minWidth);
    """))
    page.reload()
    page.eval(script("""
      await wait(300);
      const pane = document.querySelector('#pane-navigator');
      const folded = () => Math.round(pane.getBoundingClientRect().width) === 32;
      const fold = async () => { document.querySelector('#navigator-toolbar .pane-collapse').click(); await wait(300); };
      must(folded(), 'the navigator stays folded over a reload');
      key(document.body, { key: 'f', metaKey: true, ctrlKey: true }); await wait(300);
      must(!folded() && document.activeElement === document.querySelector('#navigator-filter'), 'the filter key opens it and focuses the filter');
      await fold();
      must(folded(), 'the chevron folds it again');
      await fold();
      must(!folded(), 'and opens it');
      const picked = await firstEntity();
      picked.click(); await wait(300);
      await fold();
      [...document.querySelectorAll('#pane-relationships button')].find((b) => (b.getAttribute('aria-label') || '').startsWith('Add relationship')).click(); await wait(400);
      must(!folded() && document.querySelectorAll('.tree-row.pickable').length > 0, 'Add relationship opens the navigator with the candidates pickable');
      must(document.querySelector('#navigator-toolbar .pane-collapse').disabled && !document.querySelector('#pane-relationships .pane-collapse'), 'and neither pane offers its chevron while picking, the navigator chevron disabled and the head without one');
      const column = document.querySelector('#workspace-column').getBoundingClientRect().height;
      const ceiling = column - 33;
      const relHeight = () => Math.round(document.querySelector('#pane-relationships').getBoundingClientRect().height);
      const editorHeight = () => Math.round(document.querySelector('#pane-editor').getBoundingClientRect().height);
      must(relHeight() === Math.round(ceiling) && editorHeight() === 33 && document.querySelector('#editor-body').offsetParent === null && document.querySelector('#splitter-column').offsetParent === null, 'the relationship pane takes the column below the editor head while picking, the tabs, the form and the sash gone: ' + relHeight() + ' of ' + Math.round(ceiling));
      const editButton = [...document.querySelectorAll('#editor-head button')].find((b) => b.querySelector('use[href="#i-edit"]'));
      must(byText('#editor-head .subhead-title', '[') && editButton.disabled && getComputedStyle(editButton).color !== getComputedStyle(document.querySelector('#editor-head .subhead-title')).color, 'the head still names the entity picked for, Edit entity stood down and greyed');
      must([...document.querySelectorAll('#relationships-head button')].find((b) => (b.getAttribute('aria-label') || '').startsWith('Filter')).disabled, 'and the filter stands down');
      must(Math.round(document.querySelector('#relationships-head').getBoundingClientRect().bottom) === Math.round(document.querySelector('#navigator-search').getBoundingClientRect().bottom) && Math.round(document.querySelector('#editor-head').getBoundingClientRect().bottom) === Math.round(document.querySelector('#navigator-toolbar').getBoundingClientRect().bottom), 'both rows level with the navigator toolbar and filter rows');
      must(byText('#relationships-head .tab', 'Messages').disabled && !byText('#relationships-head .tab', 'List').disabled, 'and Messages stands down among the tabs');
      const columnSplitter = document.querySelector('#splitter-column'); columnSplitter.focus(); key(columnSplitter, { key: 'ArrowDown' }); key(columnSplitter, { key: 'ArrowDown' }); await wait(200);
      must(relHeight() === Math.round(ceiling), 'and the splitter answers to nothing');
      const editorBefore = 65;
      document.querySelector('#pane-relationships .pane-head button:last-child').focus();
      must([...document.querySelectorAll('#pane-relationships .pane-head button')].map((b) => b.textContent.trim()).slice(-2).join() === 'Cancel,Done', 'Cancel and Done end the head');
      key(document.body, { key: 'Escape' }); await wait(300);
      must(!document.querySelector('#navigator-toolbar .pane-collapse').disabled && document.querySelector('#pane-relationships .pane-collapse'), 'both chevrons are back once the picking ends');
      must(relHeight() === 337 && editorHeight() > editorBefore && document.querySelector('#editor-body').offsetParent !== null, 'and the pane is back at its height with the editor whole again: ' + relHeight());
      must(!folded() && Math.round(pane.getBoundingClientRect().width) === 341, 'and the navigator, folded before the picking, stays open at its floor');
      document.querySelector('#pane-relationships .pane-collapse').click(); await wait(300);
      await menu('Edit', 'Add relationship'); await wait(400);
      must(relHeight() > 33, 'a picking from the menu opens a folded relationship pane');
      key(document.body, { key: 'Escape' }); await wait(300);
      must(relHeight() === 337 && !document.querySelector('#pane-relationships').classList.contains('collapsed'), 'and leaves it open at its default');
      await fold();
      await menu('Edit', 'Delete entity'); await wait(400);
      must(!folded() && dialogTitle() !== null, 'an action on the folded selection opens the navigator before it asks: ' + dialogTitle());
      key(document.body, { key: 'Escape' }); await wait(300);
      const order = [...document.querySelectorAll('#navigator-toolbar [data-action]')].map((b) => b.dataset.action);
      must(order.indexOf('undo') === order.indexOf('delete') - 2 && !order.includes('move-up'), 'undo and redo stand before Delete and the toolbar holds no move buttons: ' + order.join());
      [...document.querySelectorAll('#pane-relationships button')].find((b) => (b.getAttribute('aria-label') || '').startsWith('Add relationship')).click(); await wait(400);
    """))
    page.viewport(1400, 600)
    page.eval(script("""
      const column = document.querySelector('#workspace-column').getBoundingClientRect().height;
      const relHeight = Math.round(document.querySelector('#pane-relationships').getBoundingClientRect().height);
      const workspace = document.querySelector('#workspace');
      must(relHeight === Math.round(column - 33) && workspace.scrollHeight === workspace.clientHeight, 'a window shrunk while picking takes the pane down with it, the column below the editor head: ' + relHeight + ' in ' + Math.round(column));
      key(document.body, { key: 'Escape' }); await wait(300);
    """))


def drive_026(page):
    page.eval(script("""
      await loadExample();
      const entity = await firstEntity();
      entity.click(); await wait(300);
      const id = entity.dataset.id;
      const parent = [...document.querySelectorAll('.tree-row')].find((r) => r.getAttribute('aria-level') === '2' && r.getAttribute('aria-expanded') === 'true');
      parent.querySelector('[class*="twist"]').click(); await wait(300);
      must(!row(id), 'the selected row is out of view under its closed folder');
      await menu('Edit', 'Delete entity'); await wait(400);
      must(dialogTitle() !== null && row(id) && row(id).classList.contains('selected'), 'Delete opens the folder and the row stands selected in view under the question: ' + dialogTitle());
      key(document.body, { key: 'Escape' }); await wait(300);
      must(dialogTitle() === null && row(id), 'cancelled, with the row still in view');
    """))



def drive_027(page):
    page.eval(script("""
      await loadExample();
      const entity = await firstEntity();
      entity.click(); await wait(300);
      byText('.menubar-item', 'Edit').click(); await wait(250);
      must(byText('.menu-entry', 'Import from project…'), 'the Edit menu offers Import from project beside Import from library');
    """))
    # The entry is clicked through the browser's input layer, so the click counts as the user's and the file input may open.
    page.call('Page.setInterceptFileChooserDialog', {'enabled': True}, session=True)
    box = page.eval("(() => { const r = [...document.querySelectorAll('.menu-entry')].find((e) => e.textContent.trim() === 'Import from project…').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()")
    for kind in ('mousePressed', 'mouseReleased'):
        page.call('Input.dispatchMouseEvent', {'type': kind, 'x': box[0], 'y': box[1], 'button': 'left', 'clickCount': 1}, session=True)
    root = page.call('DOM.getDocument', {}, session=True)['root']['nodeId']
    node = page.call('DOM.querySelector', {'nodeId': root, 'selector': '#file-input'}, session=True)['nodeId']
    page.call('DOM.setFileInputFiles', {'nodeId': node, 'files': [os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures', 'schema-2.json')]}, session=True)
    page.eval(script("""
      await wait(800);
      must(byText('#pane-editor .head-title', 'Import from [EX-1] Example project') && document.querySelector('#pane-editor .head-count').hidden, 'the picker opens on the project, named in the head, the count silent: ' + document.querySelector('#pane-editor .head-title')?.textContent);
      const shelves = [...document.querySelectorAll('.library-row.catalogue')];
      must(shelves.length === 1 && shelves[0].textContent.includes('[EX-1] Example project') && shelves[0].querySelector('use[href="#i-project"]'), 'the project stands as the one root row, with its icon and label');
      must(shelves[0].nextElementSibling?.getAttribute('aria-level') === '2', "with the file's root beneath it");
      must(byText('#pane-editor .library-preview-head', 'Nothing to preview'), 'the preview row carries its one label while nothing is highlighted');
      shelves[0].click(); await wait(300);
      const projectTabs = [...document.querySelectorAll('.library-preview .tabs .tab')].map((t) => t.textContent);
      must(!document.querySelector('#pane-editor .library-preview-head') && projectTabs.join() === 'Project,Revisions,Settings,Notes', "the project row previews the project's own tabs in that row: " + projectTabs.join());
      const counted = () => parseInt(document.querySelector('#status-size').textContent, 10);
      const before = counted();
      const fileEntity = () => [...document.querySelectorAll('.library-row')].find((row) => !row.dataset.id.startsWith('F-'));
      for (let i = 0; i < 40 && !fileEntity(); i += 1) {
        const closed = [...document.querySelectorAll('.library-row[aria-expanded="false"]')][0];
        if (!closed) break;
        closed.querySelector('.twisty').click(); await wait(100);
      }
      must(fileEntity(), 'the file opens to its entities');
      fileEntity().click(); await wait(300);
      must(!document.querySelector('#pane-editor .library-preview-head') && document.querySelector('#pane-editor .library-preview .tabs'), 'a highlighted entity previews its own tabs in that row');
      fileEntity().querySelector('.pick').dispatchEvent(new MouseEvent('click', { bubbles: true, altKey: true })); await wait(200);
      must(document.querySelector('#pane-editor .head-count').textContent === '1 entity picked', 'the count says what is picked: ' + document.querySelector('#pane-editor .head-count').textContent);
      byText('#pane-editor .button-primary', 'Import').click(); await wait(600);
      must(counted() === before + 1, 'a pick lands as one copy in the project: ' + document.querySelector('#status-size').textContent);
      byText('#pane-editor .button-secondary', 'Cancel').click(); await wait(300);
      await menu('Edit', 'Import from library'); await wait(500);
      must(byText('#pane-editor .head-title', 'Import from library') && document.querySelectorAll('.library-row.catalogue').length >= 3, 'Import from library opens on the shipped catalogues, the project gone');
    """))


def drive_028(page):
    page.eval(script("""
      await loadExample();
      const entity = await firstEntity();
      entity.click(); await wait(300);
      const tabs = () => [...document.querySelectorAll('#pane-relationships .head-tabs .tab')].map((t) => t.textContent);
      must(tabs().join() === 'Graph,List,Messages', 'the relationship pane offers Graph, List and Messages: ' + tabs().join());
      const corner = document.querySelector('#status-messages');
      must(corner.textContent.trim() === 'Messages (3)' && [...corner.querySelectorAll('.status-icon')].map((g) => g.classList[2]).join() === 'kind-error,kind-warning,kind-info', 'the status bar names the tab with the count and wears one glyph per kind, the worst first: ' + corner.textContent.trim());
      corner.click(); await wait(400);
      const selected = () => document.querySelector('#pane-relationships .head-tabs .tab[aria-selected="true"]')?.textContent;
      const messagesShown = () => { const t = document.querySelector('#pane-relationships .table.messages'); return Boolean(t) && !t.closest('[hidden]'); };
      must(selected() === 'Messages' && messagesShown(), 'the status bar opens the Messages tab with its table: ' + selected());
      must(!byText('#pane-relationships .head-title', 'Messages') && !document.querySelector('#pane-relationships button[aria-label="Close the messages"]'), 'with no head of its own and no close');
      byText('#pane-relationships .head-tabs .tab', 'Graph').click(); await wait(300);
      must(selected() === 'Graph' && !messagesShown(), 'the Graph tab brings the graph back');
      document.querySelector('.tree-row').click(); await wait(300);
      must(['Graph', 'List', 'Messages'].every((name) => byText('#pane-relationships .head-tabs .tab', name)?.disabled === false), 'with the project row selected every tab stays offered, Graph and List showing their empty state');
      byText('#pane-relationships .head-tabs .tab', 'Messages').click(); await wait(300);
      must(selected() === 'Messages' && messagesShown(), 'and opens from the tab with nothing selected');
      const rows = () => [...document.querySelectorAll('#pane-relationships tbody tr')].map((r) => [r.querySelector('td:nth-child(2) .tag').classList[1], r.querySelector('td:nth-child(3)').textContent.trim()]);
      must(rows().length === 3 && rows().every(([state, text]) => text.startsWith({ added: 'PRM-005 was added', changed: 'PRM-002 was changed', unlinked: 'PRM-008 was removed' }[state])), 'one row per event, removed, changed and added, each saying which measure and what happened: ' + JSON.stringify(rows()));
      [...document.querySelectorAll('#pane-relationships tbody tr')].find((r) => r.textContent.includes('PRM-008')).querySelector('td:nth-child(2) .tag').click(); await wait(400);
      must(document.querySelector('#editor-head').textContent.includes('PRM-008') && selected() === 'Messages', 'the concerns tag selects the measure itself, the Messages tab staying: ' + document.querySelector('#editor-head').textContent.trim());
      [...document.querySelectorAll('#pane-relationships tbody tr')].find((r) => r.textContent.includes('HAZ-007')).click(); await wait(400);
      document.querySelector('.pane-editor .tag.unlinked').click(); await wait(400);
      must(document.querySelector('#editor-head').textContent.includes('PRM-008'), 'and so does the tag on the entity: ' + document.querySelector('#editor-head').textContent.trim());
      [...document.querySelectorAll('#pane-relationships tbody tr')].find((r) => r.textContent.includes('PRM-005')).querySelector('td:nth-child(4) button').click(); await wait(400);
      must(rows().length === 2 && rows().every(([, text]) => !text.startsWith('PRM-005')), 'marking one event reviewed leaves the others: ' + JSON.stringify(rows()));
      for (let i = 0; i < 20 && !row('PRM-006'); i += 1) {
        const f = [...document.querySelectorAll('.tree-row')].find((r) => (r.dataset.id || '').startsWith('F-') && r.getAttribute('aria-expanded') === 'false');
        if (!f) break;
        f.click(); await wait(150); key(row(f.dataset.id), { key: 'ArrowRight' }); await wait(250);
      }
      row('PRM-006').click(); await wait(300);
      [...document.querySelectorAll('#editor-head button')].find((b) => b.getAttribute('aria-label') === 'Edit entity').click(); await wait(300);
      const title = document.querySelector('#editor-body [data-key="title"]'); title.value = title.value + ' (revised)'; title.dispatchEvent(new Event('input', { bubbles: true })); await wait(100);
      [...document.querySelectorAll('#editor-head button')].find((b) => b.textContent.trim() === 'Save').click(); await wait(400);
      must(rows().some(([state, text]) => state === 'changed' && text === 'PRM-006 was changed since the last review.'), 'a measure the record names, edited since the project opened, is an event of its own, changed, the baseline written on opening: ' + JSON.stringify(rows()));
      [...document.querySelectorAll('#pane-relationships tbody tr')].find((r) => r.textContent.includes('SCN-004')).click(); await wait(400);
      const notice = document.querySelector('.pane-editor .notice');
      must(notice && notice.classList.contains('notice-warning') && notice.textContent.includes('PRM-006 was changed'), 'and the scenario carries a warning notification saying so');
      notice.querySelector('button').click(); await wait(400);
      must(!document.querySelector('.pane-editor .notice') && rows().length === 2, 'marking it reviewed takes the digest it has now, and the notification goes');
    """))


def drive_029(page):
    page.eval(script("""
      await loadExample();
      const filter = document.querySelector('#navigator-filter'); filter.value = 'ELM-001'; filter.dispatchEvent(new Event('input', { bubbles: true })); await wait(400);
      [...document.querySelectorAll('.tree-row')].find((x) => x.dataset.id === 'ELM-001').click(); await wait(300);
      const edit = () => [...document.querySelectorAll('#editor-head button')].find((b) => b.querySelector('use[href="#i-edit"]'));
      edit().click(); await wait(400);
      must(document.querySelector('#pane-editor .form').scrollLeft === 0, 'Edit focuses the first field with the form staying at its left edge');
      byText('#editor-head .button-secondary', 'Cancel').click(); await wait(400);
      must(!dialogTitle() && edit(), 'an untouched edit of an entity with a diagram closes on Cancel with no question');
      edit().click(); await wait(400);
      byText('#editor-head .button-primary', 'Save').click(); await wait(400);
      must(!dialogTitle() && edit(), 'and saves with no question');
      byText('#editor-body .tab', 'Diagram').click(); await wait(300);
      must(document.querySelector('#editor-body .drawing-image'), 'the diagram still there afterwards');
      const r = (sel) => Math.round(document.querySelector(sel).getBoundingClientRect().bottom);
      must(r('#navigator-toolbar') === r('#editor-head') && r('#navigator-search') === r('#editor-body .tab-strip'), 'the navigator toolbar and filter stand level with the editor head and tabs: ' + [r('#navigator-toolbar'), r('#editor-head'), r('#navigator-search'), r('#editor-body .tab-strip')].join());
    """))


def drive_031(page):
    page.eval(script("""
      await menu('Help', 'Shortcuts');
      must(dialogTitle() === 'Shortcuts', 'Help opens the Shortcuts dialog: ' + dialogTitle());
      const heads = [...document.querySelectorAll('.dialog .shortcuts .fold-head')];
      must(heads.map((h) => h.textContent).join() === 'Everywhere,The tree,The selection,The clipboard,The relationships,The editor,The library,The panes,The metamodel,The dialogs,The menu bar', 'one accordion item per place of the document, in its order: ' + heads.map((h) => h.textContent).join());
      must(heads.every((h) => h.getAttribute('aria-expanded') === 'false'), 'each closed at first');
      heads[0].click(); await wait(200);
      const first = document.querySelector('.dialog .shortcuts .fold-body:not([hidden]) tr');
      must(first && first.children[1].textContent === (/Mac/.test(navigator.platform) ? '⌘S' : 'Ctrl S') && first.children[0].textContent.startsWith('Saves'), 'an item opens to its rows, what the key does and then the key as this platform writes it: ' + (first ? first.textContent : 'none'));
      key(document.activeElement, { key: 'Escape' }); await wait(300);
      must(!dialogTitle(), 'Escape closes it');
    """))


def drive_032(page):
    page.eval(script("""
      await menu('Help', 'Metamodel'); await wait(300);
      for (let i = 0; i < 50 && !document.querySelector('.metamodel-image.light').complete; i += 1) await wait(100);
      await wait(200);
      const pane = document.querySelector('#pane-metamodel');
      const transform = () => document.querySelector('.metamodel-canvas').style.transform;
      const scale = () => Number(transform().match(/scale\\(([^)]+)\\)/)[1]);
      must(!pane.hidden && document.querySelector('.workspace').classList.contains('metamodel') && document.querySelector('#pane-navigator').offsetParent === null, 'Help opens the metamodel over the workspace, with no project open');
      must(document.querySelector('#metamodel-head .head-title').textContent === 'Metamodel' && document.activeElement.classList.contains('metamodel-stage'), 'its head names it and the stage takes the focus');
      byText('.menubar-item', 'Edit').click(); await wait(250);
      must([...document.querySelectorAll('.menu-entry')].every((e) => e.disabled), 'the Edit menu stands down while the metamodel is open, since it is a mode');
      const corner = document.querySelector('#status-messages');
      must(!corner || corner.hidden || corner.disabled, 'and so does the messages corner, so the metamodel is left by its own buttons alone');
      key(document.activeElement, { key: 'Escape' }); await wait(200);
      byText('.menubar-item', 'Help').click(); await wait(250);
      must(!byText('.menu-entry', 'About').disabled && !byText('.menu-entry', 'Shortcuts').disabled, 'while the help dialogs stay');
      key(document.activeElement, { key: 'Escape' }); await wait(200);
      const fitted = scale();
      must(fitted > 0 && fitted < 1, 'the diagram opens fitted to the pane: ' + fitted);
      document.querySelector('#metamodel-head button[aria-label="Zoom in"]').click(); await wait(100);
      must(scale() > fitted, 'Zoom in enlarges it');
      const stage = document.querySelector('.metamodel-stage');
      const r = stage.getBoundingClientRect();
      stage.dispatchEvent(new WheelEvent('wheel', { deltaY: 200, clientX: r.left + 100, clientY: r.top + 100, bubbles: true, cancelable: true })); await wait(100);
      must(scale() < fitted * 1.25, 'and the wheel zooms the other way');
      const before = transform();
      stage.dispatchEvent(new PointerEvent('pointerdown', { button: 0, clientX: r.left + 300, clientY: r.top + 300, pointerId: 1, bubbles: true }));
      stage.dispatchEvent(new PointerEvent('pointermove', { clientX: r.left + 350, clientY: r.top + 320, pointerId: 1, bubbles: true }));
      stage.dispatchEvent(new PointerEvent('pointerup', { clientX: r.left + 350, clientY: r.top + 320, pointerId: 1, bubbles: true })); await wait(100);
      must(before !== transform(), 'a drag pans it');
      document.querySelector('#metamodel-head button[aria-label="Fit"]').click(); await wait(100);
      must(Math.abs(scale() - fitted) < 1e-9, 'Fit brings the whole diagram back');
      key(stage, { key: '+' }); await wait(50);
      must(scale() > fitted, 'plus zooms from the keys');
      key(stage, { key: 'Escape' }); await wait(300);
      must(pane.hidden && !document.querySelector('.workspace').classList.contains('metamodel') && document.querySelector('#pane-navigator').offsetParent !== null, 'Escape closes it and the workspace returns');
      await menu('Help', 'Metamodel'); await wait(300);
      byText('#metamodel-head button', 'Close').click(); await wait(300);
      must(pane.hidden, 'and so does Close');
    """))


def drive_033(page):
    page.eval(script("""
      await loadExample();
      for (let i = 0; i < 20 && !row('REQ-001'); i += 1) {
        const f = [...document.querySelectorAll('.tree-row')].find((r) => (r.dataset.id || '').startsWith('F-') && r.getAttribute('aria-expanded') === 'false');
        if (!f) break;
        f.click(); await wait(150); key(row(f.dataset.id), { key: 'ArrowRight' }); await wait(250);
      }
      row('REQ-001').click(); await wait(300);
      must(!document.querySelector('#editor-body .field-note'), 'in view the requirement stands alone, no pattern beneath it');
      [...document.querySelectorAll('#editor-head button')].find((b) => b.getAttribute('aria-label') === 'Edit entity').click(); await wait(300);
      const type = document.querySelector('#editor-body select[data-key="type"]');
      must([...type.options].map((o) => o.value).join('|') === '|Ubiquitous|State driven|Event driven|Optional feature|Unwanted behaviour|Complex' && document.querySelector('#editor-body [data-cell="type"] .cell-name').textContent.startsWith('Pattern'), 'the Pattern field offers the six EARS patterns: ' + [...type.options].map((o) => o.value).join('|'));
      const note = () => document.querySelector('#editor-body [data-cell="description"] .field-note');
      must(note() && !note().hidden && note().textContent === 'The <system name> shall <system response>', 'and under the requirement Carbon helper text reads the chosen pattern: ' + note()?.textContent);
      type.value = 'Unwanted behaviour'; type.dispatchEvent(new Event('input', { bubbles: true })); await wait(100);
      must(note().textContent === 'If <trigger>, then the <system name> shall <system response>', 'following the pattern as it changes: ' + note().textContent);
      type.value = ''; type.dispatchEvent(new Event('input', { bubbles: true })); await wait(100);
      must(note().hidden, 'and gone with no pattern chosen');
      byText('#editor-head .button-secondary', 'Cancel').click(); await wait(300);
      if (dialogTitle()) { byText('.dialog-button', 'Discard').click(); await wait(300); }
    """))


def drive_034(page):
    page.viewport(1000, 700)
    page.eval(script("""
      await loadExample();
      const entity = await firstEntity(); entity.click(); await wait(300);
      const editorStrip = document.querySelector('#editor-body .tab-strip');
      const gone = (b) => b.classList.contains('gone');
      must(editorStrip && gone(editorStrip.querySelector('.tab-scroll.left')) && gone(editorStrip.querySelector('.tab-scroll.right')), 'the entity tabs stand in a strip whose chevrons stay folded away while every tab fits');
      await menu('View', 'Project model workbook'); await wait(500);
      const bar = document.querySelector('#view-body .tabs');
      const left = document.querySelector('#view-body .tab-scroll.left');
      const right = document.querySelector('#view-body .tab-scroll.right');
      must(bar.scrollWidth > bar.clientWidth && gone(left) && !gone(right), 'the twenty-four section tabs of the model workbook overflow the bar, the right chevron shown and the left folded away');
      const shown = (tab) => { const atStart = bar.scrollLeft < 1, atEnd = bar.scrollLeft + bar.clientWidth >= bar.scrollWidth - 1; return tab.offsetLeft >= bar.scrollLeft + (atStart ? 0 : 40) - 1 && tab.offsetLeft + tab.offsetWidth <= bar.scrollLeft + bar.clientWidth - (atEnd ? 0 : 40) + 1; };
      const firstHidden = [...bar.querySelectorAll('.tab')].find((tab) => tab.offsetLeft + tab.offsetWidth > bar.clientWidth - 32);
      right.click(); await wait(600);
      must(bar.scrollLeft > 0 && shown(firstHidden) && !gone(left), 'the right chevron brings the next hidden tab fully into view before it, and the left chevron appears: ' + bar.scrollLeft);
      const before = bar.scrollLeft;
      const hiddenLeft = [...bar.querySelectorAll('.tab')].filter((tab) => tab.offsetLeft < bar.scrollLeft + 40 - 1).at(-1);
      left.click(); await wait(600);
      must(bar.scrollLeft < before && shown(hiddenLeft), 'and the left chevron brings the next hidden tab on the left fully into view');
      for (let i = 0; i < 40 && !gone(right); i += 1) { right.click(); await wait(250); }
      must(gone(right) && !gone(left), 'pressed to the end the right chevron goes and the left stays');
      const last = [...bar.querySelectorAll('.tab')].at(-1);
      must(last.getBoundingClientRect().right <= bar.getBoundingClientRect().right + 1, 'with the last tab in view');
      const lastName = last.textContent;
      [...bar.querySelectorAll('.tab')].find((t) => t.textContent === 'Single hazards').click(); await wait(400);
      const identifierHead = document.querySelector('#view-body .section:not([hidden]) table.data thead tr:last-child th');
      const scroller = document.querySelector('#view-body .view-scroll');
      must(identifierHead.getBoundingClientRect().width < 160 && scroller.scrollWidth > scroller.clientWidth, 'a column of a view takes the width its content needs, the identifier narrow, and the view scrolls sideways past the pane: ' + Math.round(identifierHead.getBoundingClientRect().width) + ' of ' + scroller.scrollWidth);
      [...bar.querySelectorAll('.tab')].find((t) => t.textContent === 'Revisions').click(); await wait(400);
      window.__revisionsWidth = Math.round(document.querySelector('#view-body .section:not([hidden]) table.data').getBoundingClientRect().width);
      last.click(); await wait(400);
      must(document.querySelector('#view-body .tab[aria-selected="true"]')?.textContent === lastName, 'and it opens its section, the bar redrawn with it in view');
      const back = document.querySelector('#view-body .tab-scroll.left');
      for (let i = 0; i < 40 && !gone(back); i += 1) { back.click(); await wait(250); }
      must(gone(back) && document.querySelector('#view-body .tabs').scrollLeft === 0 && !gone(document.querySelector('#view-body .tab-scroll.right')), 'walked back to the first tab the left chevron goes and the right returns');
    """))
    page.viewport(1400, 700)
    page.eval(script("""
      await wait(300);
      [...document.querySelectorAll('#view-body .tab')].find((t) => t.textContent === 'Revisions').click(); await wait(400);
      const table = document.querySelector('#view-body .section:not([hidden]) table.data');
      const width = Math.round(table.getBoundingClientRect().width);
      const pane = document.querySelector('#view-body .view-scroll').clientWidth;
      must(width === window.__revisionsWidth && width < pane - 40, 'a table keeps one width whatever the window, the revisions ending before the edge of a wide pane: ' + width + ' at both widths, in ' + pane);
      const heads = [...table.querySelectorAll('thead tr:last-child th')];
      const before = heads.map((th) => Math.round(th.getBoundingClientRect().width));
      heads[0].click(); await wait(300);
      const after = [...document.querySelector('#view-body .section:not([hidden]) table.data').querySelectorAll('thead tr:last-child th')].map((th) => Math.round(th.getBoundingClientRect().width));
      must(JSON.stringify(before) === JSON.stringify(after) && document.querySelector('#view-body th[aria-sort]'), 'every column sorts, and sorting widens nothing, the arrow having its room from the start: ' + before.join(' ') + ' then ' + after.join(' '));
      [...document.querySelectorAll('#view-body .tab')].find((t) => t.textContent === 'Single hazards').click(); await wait(400);
      const scroller = document.querySelector('#view-body .view-scroll');
      scroller.scrollLeft = 60; await wait(100);
      [...document.querySelector('#view-body .section:not([hidden]) table.data').querySelectorAll('thead tr:last-child th')][1].click(); await wait(300);
      must(document.querySelector('#view-body .view-scroll').scrollLeft === 60 && document.activeElement === document.querySelector('#view-body .section:not([hidden]) th[aria-sort]'), 'and on a table wider than the pane a sort keeps the table where it was scrolled to, the focus on the head that was pressed: ' + document.querySelector('#view-body .view-scroll').scrollLeft);
      byText('#view-head button', 'Close').click(); await wait(300);
    """))


def drive_030(page):
    page.eval(script("""
      await loadExample();
      const entity = await firstEntity();
      entity.click(); await wait(300);
      const dimmed = (id) => getComputedStyle(document.getElementById(id)).opacity === '0.25';
      const mode = () => document.getElementById('workspace').dataset.mode;
      must(mode() === '' && !dimmed('navigator-body') && !dimmed('relationships-body') && !dimmed('editor-body'), 'with no mode open every pane stands at full strength');
      [...document.querySelectorAll('#editor-head button')].find((b) => b.querySelector('use[href="#i-edit"]')).click(); await wait(300);
      must(mode() === 'editing' && dimmed('navigator-body') && dimmed('relationships-body') && !dimmed('editor-body'), 'under an edit the navigator and the relationship pane stand at the disabled strength, the editor not: ' + mode());
      byText('#editor-head .button-secondary', 'Cancel').click(); await wait(300);
      must(mode() === '' && !dimmed('navigator-body'), 'Cancel brings them back');
      [...document.querySelectorAll('#pane-relationships button')].find((b) => (b.getAttribute('aria-label') || '').startsWith('Add relationship')).click(); await wait(400);
      must(mode() === 'picking' && document.getElementById('editor-body').offsetParent === null && !dimmed('navigator-body') && !dimmed('relationships-body'), 'under a picking the editor body is gone, the tree and the relationship pane at full strength: ' + mode());
      key(document.body, { key: 'Escape' }); await wait(300);
      await menu('Edit', 'Import from library'); await wait(500);
      must(mode() === 'library' && !dimmed('navigator-body') && !dimmed('editor-body'), 'under an import nothing in sight is dimmed, the tree and the picker both live');
      byText('#pane-editor .button-secondary', 'Cancel').click(); await wait(300);
    """))


def drive_035(page):
    page.viewport(667, 600)
    page.eval(script("""
      await loadExample();
      const filter = document.querySelector('#navigator-filter'); filter.value = 'HSR-001'; filter.dispatchEvent(new Event('input', { bubbles: true })); await wait(400);
      row('HSR-001').click(); await wait(300);
      const column = Math.round(document.querySelector('#workspace-column').getBoundingClientRect().width);
      must(column === 325, 'at 667 wide the column stands at its floor: ' + column);
      const fits = (selector) => { const head = document.querySelector(selector); return head.scrollWidth <= head.clientWidth; };
      const shown = (selector) => { const node = document.querySelector(selector); return !!node && node.offsetParent !== null; };
      must(fits('#editor-head') && fits('#relationships-head'), 'both heads hold their parts at the floor');
      must(!shown('#editor-head .subhead-kind') && Math.round(document.querySelector('#editor-head .designation').getBoundingClientRect().height) <= 18, 'the type name goes whole and the identifier stands on one line');
      const name = document.querySelector('#editor-head .pane-head-name');
      name.dispatchEvent(new PointerEvent('pointerenter'));
      must(name.title === 'Harmonised Requirement HSR-001 ' + document.querySelector('#editor-head .subhead-title').textContent, 'and the name carries the whole as its tooltip: ' + name.title);
      [...document.querySelectorAll('#editor-head button')].find((b) => b.querySelector('use[href="#i-edit"]')).click(); await wait(400);
      must(fits('#editor-head'), "an edit's Cancel and Save stand beside the name");
      byText('#editor-head .button-secondary', 'Cancel').click(); await wait(400);
      [...document.querySelectorAll('#pane-relationships button')].find((b) => (b.getAttribute('aria-label') || '').startsWith('Add relationship')).click(); await wait(500);
      must(fits('#relationships-head') && !shown('#relationships-head .head-count') && shown('#relationships-head .tab-scroll.right'), 'while picking the count goes, the tabs reach their chevron and the head holds Cancel and Done');
      const strip = document.querySelector('#relationships-head .tab-strip').getBoundingClientRect();
      const chosen = document.querySelector('#relationships-head .tab[aria-selected="true"]').getBoundingClientRect();
      must(chosen.left >= strip.left - 0.5 && chosen.right <= strip.right + 0.5, 'and the chosen tab shows whole');
      byText('#relationships-head .button-secondary', 'Cancel').click(); await wait(400);
      [...document.querySelectorAll('#relationships-head button')].find((b) => (b.getAttribute('aria-label') || '').startsWith('Filter')).click(); await wait(300);
      const filterWidth = Math.round(document.querySelector('#relationships-head .head-search').getBoundingClientRect().width);
      must(fits('#relationships-head') && filterWidth < 176 && filterWidth >= 80, 'with the filter open at the floor the filter narrows to the room left: ' + filterWidth);
      key(document.querySelector('#relationships-head .head-search'), { key: 'Escape' }); await wait(200);
    """))
    page.viewport(1400, 900)
    page.eval(script("""
      must(document.querySelector('#editor-head .subhead-kind').offsetParent !== null, 'in a wide window the type name stands again');
      const name = document.querySelector('#editor-head .pane-head-name');
      name.dispatchEvent(new PointerEvent('pointerenter'));
      must(!name.title, 'and the name, whole, carries no tooltip');
    """))
    page.viewport(752, 600)
    page.eval(script("""
      await menu('Edit', 'Import from library'); await wait(600);
      const width = (selector) => Math.round(document.querySelector(selector).getBoundingClientRect().width);
      must(width('.library-tree') === 200 && width('.library-split .library-side:last-child') === 209, 'at 752 wide the library tree and the preview stand at their floors: ' + width('.library-tree') + ' and ' + width('.library-split .library-side:last-child'));
      must(document.querySelector('.library-import').getBoundingClientRect().right <= innerWidth, 'with Import in the window');
      byText('#pane-editor .button-secondary', 'Cancel').click(); await wait(400);
    """))


def drive_036(page):
    page.viewport(700, 500)
    page.eval(script("""
      await loadExample();
      await menu('Edit', 'New folder');
      const input = document.querySelector('.dialog input');
      input.value = 'Unsaved'; input.dispatchEvent(new Event('input', { bubbles: true }));
      byText('.dialog-button', 'Create')?.click() ?? byText('.dialog-button', 'Add')?.click(); await wait(400);
      must(!document.querySelector('#shell-unsaved').hidden, 'a change shows Unsaved changes');
      const bar = document.querySelector('.shell-bar');
      must(bar.scrollWidth <= bar.clientWidth && !bar.className.includes('compact'), 'at 700 wide the shell bar holds every part whole');
    """))
    page.viewport(600, 500)
    page.eval(script("""
      const bar = document.querySelector('.shell-bar');
      must(bar.classList.contains('compact-unsaved') && !bar.classList.contains('compact-menus') && document.querySelector('#shell-unsaved span').offsetParent === null, 'at 600 Unsaved changes shows its icon alone, the four menus whole');
    """))
    page.viewport(500, 500)
    page.eval(script("""
      const bar = document.querySelector('.shell-bar');
      const button = document.querySelector('#shell-menu');
      must(bar.classList.contains('compact-menus') && button.offsetParent !== null && document.querySelector('.shell-nav').offsetParent === null, 'at 500 the menus stand behind the menu button');
      button.click(); await wait(250);
      must([...document.querySelectorAll('.menu-entry-label')].map((label) => label.textContent).join() === 'File,Edit,View,Help', 'which names the four');
      byText('.menu-entry', 'Edit').click(); await wait(300);
      must(byText('.menu-entry', 'New folder') && button.getAttribute('aria-expanded') === 'true', 'and opens the Edit menu in its place');
      key(document.activeElement, { key: 'ArrowRight' }); await wait(300);
      must(byText('.menu-entry', 'Project model workbook'), 'the right arrow moving on to View');
      key(document.activeElement, { key: 'Escape' }); await wait(200);
    """))
    page.viewport(320, 500)
    page.eval(script("""
      const bar = document.querySelector('.shell-bar');
      const status = document.querySelector('.status-bar');
      must(bar.classList.contains('compact-tag') && document.querySelector('#shell-beta').offsetParent === null, 'at 320 the Beta tag goes');
      must(bar.scrollWidth <= bar.clientWidth && status.scrollWidth <= status.clientWidth, 'and neither bar runs past the window');
      const reach = (selector) => { const box = document.querySelector(selector).getBoundingClientRect(); return box.left >= 0 && box.right <= innerWidth; };
      must(['#shell-menu', '#shell-theme', '#shell-unsaved', '#status-messages'].every(reach), 'the menu button, the theme, Unsaved changes and the messages in reach');
      must(document.querySelector('#status-size').offsetParent === null, "the status bar's count gone whole");
    """))
    page.viewport(1400, 900)
    page.eval(script("""
      const bar = document.querySelector('.shell-bar');
      must(!bar.className.includes('compact') && document.querySelector('.shell-nav').offsetParent !== null && document.querySelector('#status-size').offsetParent !== null, 'in a wide window every part stands again');
    """))


DRIVES = [
    ('V-DEM-001', 'Pane headers are landmarks', drive_001),
    ('V-DEM-002', 'The minimum viewport', drive_002),
    ('V-DEM-004', 'A change survives a reload', drive_004),
    ('V-DEM-005', 'Clear stored data asks, then forgets', drive_005),
    ('V-DEM-006', 'A selected entity shows its attributes', drive_006),
    ('V-DEM-015', 'The relationship pane keeps its head when nothing is selected', drive_015),
    ('V-DEM-016', 'Selecting from the list reveals the entity in the tree', drive_016),
    ('V-DEM-017', 'Save project waits for an open edit', drive_017),
    ('V-DEM-019', 'Cut and paste in the tree', drive_019),
    ('V-DEM-020', 'Copy and paste in the tree', drive_020),
    ('V-DEM-021', 'Select several rows and act on the set', drive_021),
    ('V-DEM-022', 'Picking owns the tree', drive_022),
    ('V-DEM-023', 'One mode at a time', drive_023),
    ('V-DEM-024', 'The library preview is the editor\'s view', drive_024),
    ('V-DEM-025', 'The chevron folds the navigator to a rail', drive_025),
    ('V-DEM-026', 'An action reveals the selection it acts on', drive_026),
    ('V-DEM-027', 'Import from a project', drive_027),
    ('V-DEM-028', 'Messages as a tab of the relationship pane', drive_028),
    ('V-DEM-029', 'An untouched edit asks nothing, and the panes stand level', drive_029),
    ('V-DEM-030', 'A pane a mode has made inert stands at the disabled strength', drive_030),
    ('V-DEM-031', 'The shortcuts as a dialog from Help', drive_031),
    ('V-DEM-032', 'The metamodel over the workspace', drive_032),
    ('V-DEM-033', 'The EARS pattern under the requirement', drive_033),
    ('V-DEM-034', 'Tabs that overflow scroll by their chevrons', drive_034),
    ('V-DEM-035', "The heads at the column's floor", drive_035),
    ('V-DEM-036', 'The bars give way as the window narrows', drive_036),
]


def main():
    wanted = set(sys.argv[1:])
    server = Server()
    url = server.start()
    failed = 0
    try:
        for ident, title, drive in DRIVES:
            if wanted and ident not in wanted:
                continue
            # A drive runs once more when Chrome itself gave no answer, since a
            # cold start on a shared machine is not a finding about the software.
            for attempt in (1, 2):
                page = None
                try:
                    page = Page(url)
                    page.problems()
                    drive(page)
                    page.settle(0.5)
                    problems = page.problems()
                    if problems:
                        failed += 1
                        print(f'{ident} FAIL {title}: the console raised ' + ' | '.join(problems))
                    else:
                        print(f'{ident} PASS {title}')
                    break
                except RuntimeError as error:
                    if attempt == 1:
                        print(f'{ident} RETRY {title}: {error}')
                        continue
                    failed += 1
                    print(f'{ident} FAIL {title}: {error}')
                except Exception as error:
                    failed += 1
                    print(f'{ident} FAIL {title}: {error}')
                    if not isinstance(error, AssertionError):
                        traceback.print_exc()
                    break
                finally:
                    if page:
                        page.close()
    finally:
        server.stop()
    print(f'drives: {len(DRIVES) - failed} of {len(DRIVES)} passed' if not wanted else '')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()

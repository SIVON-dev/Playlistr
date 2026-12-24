"""Drives the packed Firefox version in a real Firefox against the stand-in Spotify.

  npm run build && FIREFOX=/path/to/firefox python3 e2e/firefox.py

Chromium gets the full click-through in run.py. This covers what differs between the browsers: installing, the toolbar
button, Spotify's sign-in window, reading and writing songs, the background updates, file import and how it looks.
Needs Python 3.10+ and `pip install marionette_driver`. Pictures land in e2e/out/firefox-*.png.
"""
import collections
import glob
import hashlib
import json
import os
import re
import select
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import time
from urllib.parse import urlsplit

from marionette_driver import By, Wait
from marionette_driver.addons import Addons
from marionette_driver.keys import Keys
from marionette_driver.marionette import ActionSequence, Marionette

import spotify

sys.stdout.reconfigure(encoding='utf-8')   # playlist names have emoji, which a Windows console can't take by default
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out')
ADDON = 'playlistr@sivoninc.com'
UUID = '5b0f6d1c-7a52-4c1e-9f1b-0d2c5e8a9b31'
PAGE = f'moz-extension://{UUID}/app.html'
HOSTS = ('api.spotify.com', 'accounts.spotify.com', 'i.scdn.co', 'open.spotify.com')
REDIRECT = f'https://{hashlib.sha1(ADDON.encode()).hexdigest()}.extensions.allizom.org/'
REPORT = []


def note(what, ok=True, why=''):
    REPORT.append((bool(ok), what))
    print(('  PASS  ' if ok else '  FAIL  ') + what + ('' if ok or not why else f'\n          {why}'), flush=True)


def same(what, got, want):
    note(what, got == want, f'got {got!r}, wanted {want!r}')


def free_port():
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        return s.getsockname()[1]


def tunnel(port, asked):
    """A proxy that takes Firefox to the stand-in for Spotify's addresses, and refuses (but writes down) every other one."""
    def serve(client):
        try:
            head = b''
            while b'\r\n\r\n' not in head:
                more = client.recv(4096)
                if not more:
                    return
                head += more
            method, target = head.split(b' ')[:2]
            host = urlsplit(target.decode()).hostname if b'://' in target else target.decode().rsplit(':', 1)[0]
            asked.append(host)
            if method != b'CONNECT' or host not in HOSTS:
                return client.sendall(b'HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\n\r\n')
            with socket.create_connection(('127.0.0.1', port)) as up:
                client.sendall(b'HTTP/1.1 200 OK\r\n\r\n')
                while True:
                    for s in select.select([client, up], [], [])[0]:
                        data = s.recv(65536)
                        if not data:
                            return
                        (up if s is client else client).sendall(data)
        except OSError:
            pass
        finally:
            client.close()

    door = socket.create_server(('127.0.0.1', 0), backlog=64)

    def listen():
        while True:
            threading.Thread(target=serve, args=(door.accept()[0],), daemon=True).start()
    threading.Thread(target=listen, daemon=True).start()
    return door.getsockname()[1]


class Fox:
    """One Firefox with the add-on, one stand-in Spotify."""

    def __init__(self, binary, songs=1200, dark=False):
        self.sp, self.songs = spotify.library(songs)
        port, self.stop = spotify.serve(self.sp)
        self.asked = []
        proxy, remote = tunnel(port, self.asked), free_port()
        self.dir = tempfile.mkdtemp()
        prefs = {
            'marionette.port': remote, 'extensions.webextensions.uuids': json.dumps({ADDON: UUID}),
            'network.proxy.type': 1, 'network.proxy.ssl': '127.0.0.1', 'network.proxy.ssl_port': proxy, 'network.proxy.http': '127.0.0.1', 'network.proxy.http_port': proxy,
            'browser.shell.checkDefaultBrowser': False, 'browser.aboutwelcome.enabled': False, 'datareporting.policy.dataSubmissionEnabled': False,
            # Firefox's own errands, so that whatever else is asked for comes from the add-on.
            'network.captive-portal-service.enabled': False, 'network.connectivity-service.enabled': False, 'media.gmp-manager.updateEnabled': False, 'media.gmp-provider.enabled': False,
            'browser.download.folderList': 2, 'browser.download.dir': self.dir, 'browser.download.useDownloadDir': True, 'browser.download.alwaysOpenPanel': False,
            'extensions.background.idle.timeout': 1500,   # put the background to sleep after 1.5 s instead of 30, so every check also wakes it
            'ui.systemUsesDarkTheme': int(dark), 'layout.css.prefers-color-scheme.content-override': 0 if dark else 1,
        }
        with open(f'{self.dir}/user.js', 'w') as f:
            f.writelines(f'user_pref({json.dumps(k)}, {json.dumps(v)});\n' for k, v in prefs.items())
        self.proc = subprocess.Popen([binary, '--headless', '--marionette', '--remote-allow-system-access', '--no-remote', '--profile', self.dir],
                                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                                     env={**os.environ, 'HOME': self.dir, 'MOZ_HEADLESS_WIDTH': '1280', 'MOZ_HEADLESS_HEIGHT': '900', 'MOZ_REMOTE_ALLOW_SYSTEM_ACCESS': '1'})
        self.m = Marionette('127.0.0.1', port=remote)
        self.m.raise_for_port(timeout=60)
        self.m.start_session({'acceptInsecureCerts': True})
        self.version = self.m.session_capabilities['browserVersion']
        self.first = self.m.current_window_handle

    # --- finding and pressing things

    def js(self, code, *args):
        return self.m.execute_script(code, script_args=args)

    def run(self, code, *args):
        """Runs an async function body in the page and returns its answer. Extension functions only exist there."""
        return self.m.execute_async_script(f'const done = arguments[arguments.length - 1], args = [...arguments].slice(0, -1); (async (...args) => {{ {code} }})(...args).then(done, (e) => done("ERROR " + e));',
                                           script_args=args, sandbox=None, script_timeout=60000)

    def wait(self, what, test, seconds=30):
        end, last = time.time() + seconds, None
        while time.time() < end:
            try:
                last = test()
                if last:
                    return last
            except Exception as e:   # the page may be between two states
                last = e
            time.sleep(0.1)
        self.picture('stuck')
        raise AssertionError(f'waited {seconds} s for {what}; last: {last!r}; the page says: {self.text()[:300]!r}')

    def text(self):
        return re.sub(r'\s+', ' ', self.js('return document.body.innerText'))

    def sees(self, words, seconds=30):
        return bool(self.wait(repr(words), lambda: words in self.text(), seconds))

    def button(self, name, where='body'):
        """The first visible button or link whose accessible text matches the pattern."""
        return self.js('''const rx = new RegExp(arguments[0]);
          return [...document.querySelectorAll(arguments[1] + ' :is(button, a, summary, [role=tab])')].find((b) =>
            b.checkVisibility() && !b.disabled && rx.test((b.getAttribute('aria-label') || b.innerText || b.textContent).replace(/\\s+/g, ' ').trim())) ?? null''', name, where)

    def press(self, name, then=None, where='body'):
        self.wait(f'the button {name!r}', lambda: self.button(name, where)).click()
        if then:
            self.sees(then, 60)

    def tabs(self):
        return [tuple(x) for x in self.js('''return [...document.querySelectorAll('.bin')].map((t) =>
          [t.querySelector('.tabname').innerText.replace(/\\n/g, ' '), parseInt(t.querySelector('.tabcount').innerText)])''')]

    def picture(self, name):
        os.makedirs(OUT, exist_ok=True)
        with open(f'{OUT}/firefox-{self.version.split(".")[0]}-{name}.png', 'wb') as f:
            f.write(self.m.screenshot(format='binary', full=False))

    # --- windows

    def ours(self):
        """Handles of the tabs that show Playlistr."""
        now, out = self.m.current_window_handle, []
        for h in self.m.window_handles:
            self.m.switch_to_window(h, focus=False)
            if self.m.get_url().startswith(PAGE):
                out.append(h)
        self.m.switch_to_window(now if now in self.m.window_handles else self.m.window_handles[0], focus=False)
        return out

    def selected(self):
        """The address of the tab in front."""
        with self.m.using_context('chrome'):
            return self.js('return window.gBrowser.selectedBrowser.currentURI.spec')

    def drag(self, src, dst):
        """Drags with the mouse, so Firefox itself decides whether that starts a drag and whether it may end here.
        A headless Firefox never lets go of the button, on any page, so the drop itself is sent by hand."""
        def middle(css):
            return self.js("const e = document.querySelector(arguments[0]); e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [Math.round(r.x + Math.min(r.width / 2, 300)), Math.round(r.y + r.height / 2)]", css)
        self.js("""const b = document.body; b.dataset.accepts = '';
          document.addEventListener('dragstart', (e) => (b.dataset.drags = [...e.dataTransfer.types].join()), { once: true });
          window.addEventListener('dragover', (e) => (b.dataset.accepts = e.defaultPrevented && e.target.closest(arguments[0]) ? 'yes' : ''))""", dst)
        (x, y), (a, b) = middle(src), middle(dst)
        mouse = ActionSequence(self.m, 'pointer', 'mouse', {'pointerType': 'mouse'})
        mouse.pointer_move(x, y).pointer_down().pause(100).pointer_move(x + 12, y + 6, duration=100).pointer_move(a, b, duration=300).pause(200).pointer_up().perform()
        return tuple(self.js('return [document.body.dataset.drags, document.body.dataset.accepts]'))

    def drop(self, dst, kind, what):
        self.js("""const d = new DataTransfer(); d.setData(arguments[1], arguments[2]);
          document.querySelector(arguments[0]).dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: d }))""", dst, kind, what)

    def toolbar_button(self):
        with self.m.using_context('chrome'):
            self.js('''const { CustomizableUI } = ChromeUtils.importESModule ? (window.CustomizableUI ? window : ChromeUtils.importESModule("moz-src:///browser/components/customizableui/CustomizableUI.sys.mjs")) : window;
              const id = 'playlistr_sivoninc_com-browser-action';
              if (CustomizableUI.getPlacementOfWidget(id)?.area !== 'nav-bar') CustomizableUI.addWidgetToArea(id, 'nav-bar');
              document.getElementById('playlistr_sivoninc_com-BAP').click();''')

    def clipboard(self):
        with self.m.using_context('chrome'):
            return self.js("""const t = Cc['@mozilla.org/widget/transferable;1'].createInstance(Ci.nsITransferable);
              t.init(null); t.addDataFlavor('text/plain');
              Services.clipboard.getData(t, Services.clipboard.kGlobalClipboard, window.browsingContext.currentWindowContext);
              const d = {}; t.getTransferData('text/plain', d);
              return d.value.QueryInterface(Ci.nsISupportsString).data""")

    def complaints(self):
        """What the browser's own console holds against the add-on."""
        with self.m.using_context('chrome'):
            return self.js('''return Services.console.getMessageArray().filter((x) => x instanceof Ci.nsIScriptError && x.sourceName.includes(arguments[0])).map((x) => x.toString())''', UUID)

    def close(self):
        try:
            self.m.delete_session()
        except Exception:
            pass
        self.proc.terminate()
        self.proc.wait(20)
        self.stop()
        shutil.rmtree(self.dir, ignore_errors=True)


def click_through(binary):
    zips = glob.glob(os.path.join(HERE, '..', 'packages', 'playlistr-*-firefox.zip'))
    package = shutil.copy(zips[0], os.path.join(tempfile.mkdtemp(), 'playlistr.xpi'))
    f = Fox(binary)
    m, sp = f.m, f.sp
    print(f'Firefox {f.version}')
    try:
        Addons(m).install(package, temp=True)
        tab = f.wait('Playlistr to open', lambda: f.ours())[0]
        note('the package installs and Playlistr opens by itself')
        m.switch_to_window(tab)
        f.sees('Your liked songs, filed by genre')
        f.picture('1-start')
        m.switch_to_window(f.first)
        time.sleep(2.5)   # the background is asleep by now
        f.toolbar_button()
        time.sleep(1.5)
        same('the toolbar button returns to the open tab instead of opening another', (len(f.ours()), f.selected()), (1, PAGE))
        m.switch_to_window(tab)

        # Without an account
        t = time.time()
        f.press('^See it with sample songs')
        f.wait('the shelf', f.tabs, 60)
        note(f'170 sample songs are sorted without an account ({time.time() - t:.1f} s)', sum(n for _, n in f.tabs()) == 170, str(f.tabs()))
        same('nothing was asked of Spotify', len(sp.log), 0)
        f.press(r'^Get \d+ playlists', then='with you')
        f.press('^Download all as CSV')
        got = f.wait('the CSV file', lambda: glob.glob(f'{f.dir}/*.csv'))
        same('the CSV holds every song once', len(open(got[0], encoding='utf-8-sig').read().strip().splitlines()) - 1, 170)
        f.press('^Sort something else')
        f.press('^Sort songs from a file')
        path = f'{f.dir}/My export.csv'
        with open(path, 'w', encoding='utf-8') as out:
            rows = [(f'spotify:track:{s[0]}', s[1], ', '.join(s[5]), s[3]) for s in f.songs[:60]]
            out.write('Track URI,Track Name,Artist Name(s),Album Name\n' + '\n'.join(','.join('"%s"' % x.replace('"', '""') for x in row) for row in rows))
        m.find_element(By.CSS_SELECTOR, '#file').send_keys(path)
        f.wait('the shelf', f.tabs)
        same('a CSV file is sorted', sum(n for _, n in f.tabs()), 60)
        f.press(r'^Get \d+ playlist', then='with you')
        f.press('^Copy songs')
        links = f.wait('the clipboard', f.clipboard).splitlines()
        note('Copy songs puts Spotify links on the clipboard', links and all(re.match(r'https://open\.spotify\.com/track/\w{22}$', x) for x in links), str(links[:2]))
        f.press('^Sort something else')

        # Signing in
        sp.deny = True
        f.press('^Connect Spotify')
        note("Spotify's sign-in window opens, and pressing Cancel there is explained", f.sees('You pressed Cancel on the Spotify page.'))
        sp.deny, sp.ask = False, True
        before = set(m.window_handles)
        f.press('^Connect Spotify')
        popup = f.wait("Spotify's window", lambda: set(m.window_handles) - before).pop()
        m.switch_to_window(popup)
        f.wait("Spotify's page", lambda: 'Log in to Spotify' in f.text())
        same('the window shows which site is asking for a password', f.js('return location.host'), 'accounts.spotify.com')
        m.close()
        m.switch_to_window(tab)
        note('closing that window is explained', f.sees('The Spotify window closed before you finished.'))
        sp.ask = False
        f.press('^Connect Spotify', then='What should Playlistr sort?')
        note('signing in works')
        same('the sign-in returns to the address listed for Firefox', {q['redirect_uri'] for q in sp.seen}, {REDIRECT})

        # Sorting
        sp.faults += [('GET /me/tracks', {'status': 429, 'headers': {'Retry-After': '2'}, 'after': 4}), ('GET /me/tracks', {'status': 502, 'after': 9}), ('GET /me/tracks', {'drop': True, 'after': 13})]
        t = time.time()
        f.press('^Sort my Liked Songs')
        first = f.wait('the shelf', f.tabs, 60)
        note(f'1,200 songs arrive in full through a rate limit, a server error and a lost connection ({time.time() - t:.1f} s): ' + ', '.join(f'{n} {c}' for n, c in first), sum(c for _, c in first) == 1200)
        time.sleep(1)
        f.picture('2-shelf')
        f.js("const s = document.querySelector('.row select'); s.value = [...s.options].find((o) => o.label === arguments[0]).value; s.dispatchEvent(new Event('change', { bubbles: true }))", first[1][0])
        f.wait('the move', lambda: f.tabs()[1][1] == first[1][1] + 1)
        m.find_element(By.CSS_SELECTOR, 'body').send_keys(Keys.CONTROL, 'z')
        note('a song can be moved, and Ctrl+Z undoes it', f.wait('undo', lambda: f.tabs() == first))
        same('a song can be picked up with the mouse, and a tab takes it', f.drag('.row:nth-of-type(3)', '.bin:nth-of-type(3)'), ('text/playlistr', 'yes'))
        f.drop('.bin:nth-of-type(3)', 'text/playlistr', f.js("return document.querySelector('.row:nth-of-type(3) a').href.split('/').pop()"))
        f.wait('the drop', lambda: f.tabs() != first)
        same('letting go moves it', sorted(a[1] - b[1] for a, b in zip(f.tabs(), first) if a != b), [-1, 1])
        f.press('^Undo$')
        f.press('^Fewer playlists')
        same('one playlist fewer', len(f.wait('the change', lambda: f.tabs() != first and f.tabs())), len(first) - 1)
        f.press('^Automatic')
        f.wait('automatic', lambda: f.tabs() == first)
        f.press('^Check')
        f.sees('Enter')
        f.picture('3-check')
        who = f.js("return document.querySelector('h1').innerText")
        m.find_element(By.CSS_SELECTOR, 'body').send_keys(Keys.ENTER)
        note('guesses can be checked from the keyboard', f.wait('the next one', lambda: f.js("return document.querySelector('h1').innerText") != who))
        f.press('^Stop checking')
        want = f.wait('the shelf', f.tabs)

        # Creating
        items = '(POST|PUT) /playlists/\\w+/items'
        sp.faults += [(items, {'drop': True, 'happen': True, 'after': 2}), (items, {'status': 503, 'after': 5}), (items, {'status': 429, 'headers': {'Retry-After': '1'}, 'after': 7}),
                      (items, {'drop': True, 'happen': True, 'after': 11}), ('POST /me/playlists', {'drop': True, 'happen': True, 'after': 6})]
        f.press(r'^Create \d+ playlists', then='on Spotify')
        f.wait('the last playlist', lambda: f.button('^Sort something else'), 90)
        time.sleep(0.5)
        f.picture('4-created')
        made = [sp.playlists[p] for p in reversed(sp.library)]
        same('every playlist is there exactly once, with every song in it, despite lost answers, a server error and a rate limit',
             [(re.sub(r'^\S+ ', '', p['name']), len(p['items'])) for p in made], want)
        everything = [t for p in made for t, _ in p['items']]
        same('no song twice', (len(everything), len(set(everything))), (1200, 1200))

        # Keeping up to date, with the page closed and the background asleep
        f.press('^Keep updated')
        f.wait('the switch', lambda: f.js("const c = document.querySelector('main input[type=checkbox]'); if (!c) return false; if (!c.checked) c.click(); return c.checked"))
        time.sleep(0.5)
        more = [s for s in f.songs if s[0] not in {t for t, _ in sp.liked}][:4]
        sp.like([s[0] for s in more], start='2026-12-22T18:00:00Z', step=60)
        sp.delay = 0.5   # slow enough, with a pause on top, that a background put to sleep half-way would not finish
        sp.faults.append(('GET /me/tracks', {'status': 429, 'headers': {'Retry-After': '5'}}))
        f.run("await chrome.alarms.create('update-playlists', { when: Date.now() + 4000 })")
        m.navigate('about:blank')
        total = sum(len(p['items']) for p in sp.playlists.values())
        f.wait('the background', lambda: sum(len(p['items']) for p in sp.playlists.values()) == total + 4, 60)
        note('with the page closed, the background wakes up and files 4 new songs')
        sp.delay = 0
        time.sleep(1)
        m.navigate(PAGE)
        f.press('^Keep updated')
        note('the page shows when that was', f.sees('Last updated just now'))
        f.picture('5-keep-updated')

        # Cleaning up
        f.press('^Clean up')
        f.press('^Allow it on Spotify')
        total = len(sp.following)
        note(f'{total} followed artists with their liked songs', f.sees(f'You follow {total} artists', 60))
        f.press('^No liked songs$')
        f.press(r'^Select \d+ artists')
        f.press(r'^Unfollow \d+ artists')
        f.press('^Unfollow', where='dialog')
        f.sees('Unfollowed')
        k = int(re.search(r'Unfollowed (\d+) artists', f.text()).group(1))
        same(f'{k} artists without a liked song are unfollowed', len(sp.following), total - k)
        same('nobody was followed', sp.count('PUT /me'), 0)
        f.picture('6-clean-up')

        # Settings
        f.press('^Settings')
        f.js("[...document.querySelectorAll('dialog label')].find((l) => /Dark/.test(l.innerText)).click()")
        f.wait('the dark theme', lambda: f.js('return getComputedStyle(document.body).backgroundColor') == 'rgb(36, 38, 44)')
        note('the dark theme works')
        f.picture('7-dark')
        f.press('^Disconnect$', where='dialog')
        f.press('^Yes, disconnect', where='dialog')
        f.sees('Your liked songs, filed by genre')
        same('disconnecting leaves nothing behind', f.run('return [await chrome.storage.local.get(null), await chrome.storage.session.get(null)]'), [{}, {}])

        mozilla = ('mozilla.org', 'mozilla.net', 'mozilla.com', 'firefox.com')
        others = collections.Counter(h for h in f.asked if h not in HOSTS and not h.endswith(mozilla))
        same('besides Firefox itself, nobody but Spotify was contacted', dict(others), {})
        same('no errors in the console', f.complaints(), [])
        same("every request follows Spotify's API description" if sp.spec else 'every request got an answer the app understands', sorted(set(sp.problems)), [])
    except AssertionError as e:
        note('the click-through reaches the end', False, str(e))
    finally:
        f.close()


def main():
    binary = os.environ.get('FIREFOX') or shutil.which('firefox')
    if not binary:
        sys.exit('Set FIREFOX to the Firefox program to test with.')
    click_through(binary)
    bad = [w for ok, w in REPORT if not ok]
    print(f'{len(REPORT) - len(bad)} of {len(REPORT)} checks passed')
    sys.exit(bool(bad))


if __name__ == '__main__':
    main()

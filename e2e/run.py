"""Drives the built extension in Chromium against the stand-in Spotify and presses every button.

  npm run build && npm run e2e            everything (about 3 minutes); the click-through log lands in e2e/out/report.txt
  python3 e2e/run.py create follow        only the parts whose names contain one of these words

Needs Python 3.10+, `pip install playwright` and `playwright install chromium`.
"""
import collections
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import traceback

from playwright.sync_api import expect, sync_playwright

from spotify import library, serve

sys.stdout.reconfigure(encoding='utf-8')   # playlist names have emoji, which a Windows console can't take by default
HERE = os.path.dirname(os.path.abspath(__file__))
EXT = os.path.join(HERE, '..', 'extension')
OUT = os.path.join(HERE, 'out')
ID = 'gjkekodhcfbdpilmkaadbjpcoblagnoi'
AXE = open(os.path.join(HERE, '..', 'node_modules', 'axe-core', 'axe.min.js'), encoding='utf-8').read()
HOSTS = ('api.spotify.com', 'accounts.spotify.com', 'i.scdn.co', 'open.spotify.com')
PARTS, REPORT = [], []


def part(f):
    PARTS.append(f)
    return f


class Run:
    """One browser with the extension, one stand-in Spotify."""

    def __init__(self, pw, songs=1200, width=1280, height=860, dark=False, loose=False):
        self.sp, self.songs = library(songs)
        self.port, self.stop = serve(self.sp)
        rules = ', '.join(f'MAP {h}:443 127.0.0.1:{self.port}' for h in HOSTS)
        args = [f'--disable-extensions-except={EXT}', f'--load-extension={EXT}', '--no-proxy-server', '--ignore-certificate-errors', f'--host-resolver-rules={rules}']
        if loose:   # a browser of its own, which goes on when let_go() disconnects the test from it
            self.dir = tempfile.mkdtemp()
            self.proc = subprocess.Popen([pw.chromium.executable_path, '--headless=new', '--no-sandbox', '--no-first-run', f'--user-data-dir={self.dir}', '--remote-debugging-port=0', *args, 'about:blank'],
                                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            door = os.path.join(self.dir, 'DevToolsActivePort')
            while not (os.path.exists(door) and open(door).read().strip()):
                time.sleep(0.1)
            self.browser = pw.chromium.connect_over_cdp(f'http://127.0.0.1:{open(door).readline().strip()}')
            self.ctx = self.browser.contexts[0]
        else:
            self.ctx = pw.chromium.launch_persistent_context('', channel='chromium', headless=True, viewport={'width': width, 'height': height}, color_scheme='dark' if dark else 'light',
                                                             accept_downloads=True, permissions=['clipboard-read', 'clipboard-write'], args=args)
        self.errors = []
        self.page = self.ctx.new_page()
        self.watch(self.page)
        self.open()

    def watch(self, page):
        page.on('pageerror', lambda e: self.errors.append(f'page error: {e}'))
        page.on('console', lambda m: self.errors.append(f'console: {m.text}') if m.type == 'error' and 'Failed to load resource' not in m.text and 'net::ERR' not in m.text else None)

    def open(self):
        self.page.goto(f'chrome-extension://{ID}/app.html')
        self.page.wait_for_selector('header.site')

    def worker(self):
        return self.ctx.service_workers[0] if self.ctx.service_workers else self.ctx.wait_for_event('serviceworker')

    def button(self, name, exact=False):
        return self.page.get_by_role('button', name=name, exact=exact)

    def press(self, name, exact=False, then=None):
        self.button(name, exact).first.click()
        if then:
            self.page.wait_for_selector(f'text={then}', timeout=30000)

    def sees(self, text):
        expect(self.page.locator('body')).to_contain_text(text, timeout=15000)
        return True

    def connect(self):
        self.press('Connect Spotify', then='What should Playlistr sort?')

    def sort_liked(self):
        self.press('Sort my Liked Songs')
        self.page.wait_for_selector('.shelf', timeout=60000)

    def dialog(self, is_open):
        expect(self.page.locator('dialog[open]')).to_have_count(1 if is_open else 0)

    def tabs(self):
        return [(t.query_selector('.tabname').inner_text().replace('\n', ' '), int(re.match(r'\d+', t.query_selector('.tabcount').inner_text()).group())) for t in self.page.query_selector_all('.bin')]

    def broken_words(self):
        """Words on the shelf's tabs that don't fit on one line."""
        return self.page.evaluate('''[...document.querySelectorAll('.word')].filter((w) => { const r = document.createRange(); r.selectNodeContents(w); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size > 1; }).map((w) => w.innerText)''')

    def title(self):
        return self.page.locator('h1').inner_text().replace('\n', ' ')

    def store(self, area='local'):
        return self.page.evaluate(f'chrome.storage.{area}.get(null)')

    def axe(self, where):
        self.page.evaluate(AXE)
        # What a sticky bar happens to cover at this scroll position is not a fault, so the bars join the page for the scan.
        flat = self.page.add_style_tag(content='.bar, .stick { position: static !important }')
        r = self.page.evaluate("axe.run(document, {runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']})")
        flat.evaluate('(e) => e.remove()')
        bad = [f"{v['id']}: {v['nodes'][0]['html'][:110]} {v['nodes'][0]['failureSummary'][:160]}" for v in r['violations']]
        note(f'accessibility scan: {where}', not bad, '; '.join(bad))

    def let_go(self):
        """Disconnects from a loose browser and leaves it running. A test that stays connected keeps the background awake."""
        self.browser.close()

    def end(self):
        self.proc.terminate()
        self.proc.wait(20)
        self.stop()
        shutil.rmtree(self.dir, ignore_errors=True)

    def close(self):
        note('no errors in the console', not self.errors, '; '.join(self.errors[:4]))
        note("every request follows Spotify's API description" if self.sp.spec else "every request got an answer the app understands", not self.sp.problems, '; '.join(sorted(set(self.sp.problems))[:4]))
        self.ctx.close()
        self.stop()


def note(what, ok=True, why=''):
    REPORT.append((bool(ok), what))
    print(('  PASS  ' if ok else '  FAIL  ') + what + ('' if ok or not why else f'\n          {why}'), flush=True)


def same(what, got, want):
    note(what, got == want, f'got {got!r}, wanted {want!r}')


# --- The parts -------------------------------------------------------------------------------------------------------

@part
def start_screen_and_settings(pw):
    r = Run(pw)
    r.axe('start screen, light')
    same('"Keep updated" tab opens, with nothing to update yet', r.press('Keep updated') or r.title(), 'Keep playlists up to date')
    r.axe('keep updated, empty')
    same('"Sort some songs first" goes back to sorting', r.press('Sort some songs first') or r.title(), 'Your liked songs, filed by genre')
    same('"Clean up" tab opens', r.press('Clean up') or r.title(), 'Clean up who you follow')
    r.page.locator('a.brand').click()
    same('the Playlistr name goes home', r.title(), 'Your liked songs, filed by genre')
    r.press('Settings')
    r.dialog(True)
    note('Settings opens as a dialog')
    r.axe('settings dialog')
    r.page.get_by_label('Dark').check()
    expect(r.page.locator('body')).to_have_css('background-color', 'rgb(36, 38, 44)')
    note('choosing Dark turns the page dark')
    r.page.keyboard.press('Escape')
    r.dialog(False)
    note('Escape closes Settings')
    r.axe('start screen, dark')
    r.open()
    same('the choice is remembered after a reload', r.page.evaluate("document.documentElement.dataset.theme"), 'dark')
    links = {a.inner_text(): a.get_attribute('href') for a in r.page.query_selector_all('main a, footer a')}
    note('terms, privacy policy and Spotify are linked before anyone connects', all(links.get(k, '').startswith('https://github.com/SIVON-dev/Playlistr/') for k in ('terms of use', 'privacy policy')) and 'https://open.spotify.com' in links.values(), str(links))
    seen = []
    for _ in range(9):
        r.page.keyboard.press('Tab')
        seen.append(r.page.evaluate("(document.activeElement.innerText || '').trim()"))
    note('Tab walks through the page in reading order', seen[:6] == ['Playlistr', 'Sort', 'Keep updated', 'Clean up', 'Settings', 'Connect Spotify'], str(seen))
    note('the focused control has a visible outline', r.page.evaluate("(() => { document.querySelector('.btn.main').focus(); const s = getComputedStyle(document.activeElement); return document.activeElement.matches(':focus-visible') && s.outlineStyle !== 'none' })()"))
    r.close()


@part
def sample_songs_without_an_account(pw):
    r = Run(pw)
    r.press('See it with sample songs')
    r.page.wait_for_selector('.shelf')
    note('170 sample songs are sorted without an account: ' + ', '.join(f'{n} {c}' for n, c in r.tabs()), sum(c for _, c in r.tabs()) == 170)
    same('nothing was asked of Spotify', len(r.sp.log), 0)
    r.axe('sorted songs, from a file')
    r.press(re.compile(r'^Get \d+ playlists'), then='with you')
    r.axe('take the playlists with you')
    with r.page.expect_download() as d:
        r.press('Download all as CSV')
    text = open(d.value.path(), encoding='utf-8-sig').read()
    same('the CSV holds every song once', len(text.strip().splitlines()) - 1, 170)
    r.press('Back to the playlists')
    note('Back returns to the shelf', r.page.locator('.shelf').count() == 1)
    r.press('Start over')
    same('Start over goes back to the start', r.title(), 'Your liked songs, filed by genre')
    r.close()


@part
def songs_from_files(pw):
    r = Run(pw)
    picks = [s for s in r.songs if s[5][0] in ('Radiohead', 'Metallica', 'Kendrick Lamar', 'Daft Punk', 'The Weeknd', 'Linkin Park', 'Nirvana')][:40]
    csv = '"Track URI","Track Name","Album Name","Artist Name(s)"\n' + '\n'.join('"spotify:track:%s","%s","%s","%s"' % (s[0], s[1].replace('"', '""'), s[3].replace('"', '""'), ', '.join(s[5])) for s in picks)
    r.press('Sort songs from a file')
    r.axe('sort from a file dialog')
    r.page.set_input_files('#file', {'name': 'My export.csv', 'mimeType': 'text/csv', 'buffer': csv.encode()})
    r.page.wait_for_selector('.shelf')
    same('an Exportify CSV is sorted', sum(c for _, c in r.tabs()), len(picks))
    r.press(re.compile(r'^Get \d+ playlist'), then='with you')
    r.press('Copy songs')
    got = r.page.evaluate('navigator.clipboard.readText()').splitlines()
    note('Copy songs puts Spotify links on the clipboard', got and all(re.match(r'https://open\.spotify\.com/track/\w{22}$', x) for x in got), str(got[:2]))
    r.press('Sort something else')
    r.press('Sort songs from a file')
    lists = {'playlists': [{'name': n, 'items': [{'track': {'trackName': s[1], 'artistName': s[5][0], 'albumName': s[3], 'trackUri': f'spotify:track:{s[0]}'}, 'addedDate': '2025-01-02'} for s in part_]} for n, part_ in (('Gym', picks[:12]), ('Study', picks[12:40]))]}
    r.page.set_input_files('#file', {'name': 'Playlist1.json', 'mimeType': 'application/json', 'buffer': json.dumps(lists).encode()})
    r.page.wait_for_selector('text=Which list should Playlistr sort?')
    r.axe('choose a list dialog')
    r.press('Gym', then='from Gym')
    same('one list from Spotify\'s own data download is sorted', sum(c for _, c in r.tabs()), 12)
    r.press('Start over')
    r.press('Sort songs from a file')
    r.page.locator('#paste').fill('Daft Punk - One More Time\nMetallica - One\nΛΕΞ - Μέρες')
    r.press('Sort these songs')
    r.page.wait_for_selector('.shelf')
    same('pasted lines are sorted', sum(c for _, c in r.tabs()), 3)
    r.press('Start over')
    r.press('Sort songs from a file')
    r.page.set_input_files('#file', {'name': 'broken.json', 'mimeType': 'application/json', 'buffer': b'{oops'})
    note('a damaged file is explained', r.sees("isn't valid JSON"))
    r.close()


@part
def signing_in(pw):
    r = Run(pw)
    r.sp.deny = True
    r.press('Connect Spotify')
    note('pressing Cancel on the Spotify page is explained', r.sees('You pressed Cancel on the Spotify page.'))
    r.axe('start screen with a problem')
    r.press('Dismiss')
    note('Dismiss hides the message', r.page.locator('.trouble').count() == 0)
    r.sp.deny, r.sp.not_invited = False, True
    r.press('Connect Spotify')
    note('an account Spotify has not cleared gets told so', r.sees("Spotify hasn't opened Playlistr to your account yet."))
    note('and can ask for an invitation by email', (r.page.get_by_role('link', name='Ask for an invitation').get_attribute('href') or '').startswith('mailto:'))
    same('that sign-in is not kept', 'auth.refresh' in r.store(), False)
    r.sp.not_invited = False
    r.connect()
    r.page.wait_for_selector('text=Or one of your playlists')
    asked = {s for q in r.sp.refresh.values() for s in q.split()}
    note('only what sorting needs was asked for', 'user-follow-modify' not in asked and 'user-library-read' in asked, str(asked))
    note('the access token is kept in memory only', 'access' in r.store('session') and r.sp.access and not any(t in json.dumps(r.store()) for t in r.sp.access))
    r.axe('choose what to sort')
    r.press('Settings')
    r.press('Disconnect', exact=True)
    r.press('Stay connected')
    r.press('Disconnect', exact=True)
    r.press('Yes, disconnect and delete')
    r.page.wait_for_selector('text=Your liked songs, filed by genre')
    same('disconnecting leaves nothing behind', (r.store(), r.store('session')), ({}, {}))
    r.close()


@part
def sorting_through_every_kind_of_trouble(pw):
    r = Run(pw)
    sp = r.sp
    sp.playlist('Mixed bag', [s[0] for s in r.songs[:70]] + ['local', 'episode', 'gone'])
    theirs = sp.playlist('Dana\'s party', [s[0] for s in r.songs[100:160]], owner={'id': 'dana', 'display_name': 'Dana'}, mine=False)
    r.connect()
    r.page.wait_for_selector('.tiles li')
    note('every playlist to choose from links back to Spotify', r.page.evaluate("[...document.querySelectorAll('.tiles li')].every((l) => l.querySelector('a')?.href.startsWith('https://open.spotify.com/playlist/'))"))
    sp.faults += [('GET /me/tracks', {'status': 429, 'headers': {'Retry-After': '2'}, 'after': 4}), ('GET /me/tracks', {'status': 502, 'after': 9}), ('GET /me/tracks', {'drop': True, 'after': 13})]
    t = time.time()
    r.sort_liked()
    note(f'1,200 songs arrive in full through a rate limit, a server error and a lost connection ({time.time() - t:.1f} s)', sum(c for _, c in r.tabs()) == 1200, str(r.tabs()))
    r.press('Start over')
    for a in sp.access.values():
        a['until'] = 0
    before = len(sp.access)
    r.sort_liked()
    note('an expired sign-in renews itself, once', len(sp.access) == before + 1 and sum(c for _, c in r.tabs()) == 1200, f'{len(sp.access) - before} renewals')
    r.press('Start over')
    r.press('Mixed bag')
    r.page.wait_for_selector('.shelf')
    same('a playlist is sorted; a podcast, a local file and a removed song are skipped', sum(c for _, c in r.tabs()), 70)
    r.press('Start over')
    r.page.get_by_label("Someone else's public playlist").fill(f'https://open.spotify.com/playlist/{theirs}?si=abc')
    r.press('Sort it')
    r.page.wait_for_selector('.shelf')
    same("someone else's playlist works from its link", (r.title().split(' from ')[1], sum(c for _, c in r.tabs())), ("Dana's party", 60))
    r.press('Start over')
    r.page.get_by_label("Someone else's public playlist").fill('https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M')
    r.press('Sort it')
    note('a playlist Spotify keeps from apps is explained', r.sees('one Spotify made itself'))
    r.page.get_by_label("Someone else's public playlist").fill('hello')
    r.press('Sort it')
    note('something that is not a link is explained', r.sees("That isn't a Spotify playlist link"))
    sp.delay = 0.25
    r.press('Sort my Liked Songs')
    r.page.wait_for_selector('text=Reading your Liked Songs')
    r.axe('reading songs')
    r.press('Stop')
    same('Stop stops', r.title(), 'What should Playlistr sort?')
    r.page.wait_for_timeout(700)   # let the requests that were under way finish
    sp.delay = 0
    sp.faults.append(('GET /me/tracks', {'status': 429, 'headers': {'Retry-After': '5400'}, 'body': {'error': {'status': 429, 'message': 'Quota exceeded', 'reason': 'QUOTA_EXCEEDED'}}}))
    r.press('Sort my Liked Songs')
    note("Spotify's longer pause says when to come back", r.sees('Spotify has paused Playlistr for a while. Try again in about 2 hours.'))
    r.page.wait_for_timeout(600)
    asked = len(sp.log)
    r.press('Sort my Liked Songs')
    r.page.wait_for_timeout(400)
    same('and nothing more is asked until then', len(sp.log), asked)
    r.page.evaluate("chrome.storage.local.remove('api.blockedUntil')")
    sp.refresh.clear()
    sp.access.clear()
    r.press('Sort my Liked Songs')
    note('a revoked sign-in asks to connect again', r.sees('Your Spotify sign-in ran out. Connect again to carry on.'))
    r.press('Connect Spotify', then='What should Playlistr sort?')
    r.close()


@part
def changing_the_sort(pw):
    r = Run(pw)
    r.connect()
    r.sort_liked()
    pg, tabs = r.page, r.tabs
    r.axe('sorted library, light')
    first = tabs()
    note('1,200 liked songs become: ' + ', '.join(f'{n} {c}' for n, c in first), sum(c for _, c in first) == 1200)
    same('no name is broken in the middle of a word', r.broken_words(), [])
    shown = pg.evaluate("[...document.querySelectorAll('.row')].map((x) => { const a = x.querySelector('.title a'); return [a.href.split('/track/')[1], a.title.startsWith(a.innerText), !!x.querySelector('.explicit')] })")
    note('every song links back to Spotify, tells its full name, and carries the explicit mark when Spotify gives it one', shown and all(t in r.sp.tracks and full and mark == r.sp.explicit(t) for t, full, mark in shown) and any(m for *_, m in shown), str(shown[:3]))
    note('the songs are credited to Spotify right above the list', pg.locator('.list .credit').is_visible())
    rows = pg.locator('.row')
    note('only the rows on screen exist in the page', rows.count() < 40, str(rows.count()))
    pg.locator('.bin').nth(1).click()
    same('pressing a tab opens that playlist', pg.locator('.name input').input_value(), first[1][0])

    r.button(re.compile('^Options')).focus()
    song = pg.locator('.row .title').first.inner_text()
    pg.locator('.row select').first.select_option(label=first[2][0])
    same('Move to moves one song', (tabs()[1][1], tabs()[2][1]), (first[1][1] - 1, first[2][1] + 1))
    note('and says so', r.sees(f'Moved “{song}” to {first[2][0]}.'))
    pg.keyboard.press('Control+z')
    same('Ctrl+Z undoes it', tabs(), first)
    r.press('Redo')
    same('Redo brings it back', tabs()[2][1], first[2][1] + 1)
    r.press('Undo')

    pg.locator('.row .pick input').nth(1).click()
    pg.locator('.row .pick input').nth(5).click(modifiers=['Shift'])
    note('Shift selects a range', r.sees('5 songs selected'))
    r.axe('songs selected')
    r.press('New playlist')
    same('New playlist takes the selected songs', (len(tabs()), tabs()[-1]), (len(first) + 1, ('New playlist', 5)))
    name = pg.locator('.name input')
    name.fill('Sunday drive')
    name.press('Enter')
    same('typing over the name renames it', tabs()[-1][0], 'Sunday drive')
    pg.locator('.listhead select').select_option(label=first[0][0])
    same('Merge into joins two playlists', (len(tabs()), tabs()[0][1]), (len(first), first[0][1] + 5))
    pg.locator('.bin').nth(3).click()
    gone = tabs()[3]
    r.press('Remove', exact=True)
    note('Remove takes a playlist away and keeps its songs under Left out', len(tabs()) == len(first) - 1 and r.sees(f'Left out: {gone[1]}'))
    r.press(f'Left out: {gone[1]}')
    same('Left out can be opened', pg.locator('.listhead h2').inner_text(), 'Left out')
    pg.locator('.row select').first.select_option(label=tabs()[0][0])
    note('and a song brought back', r.sees(f'Left out: {gone[1] - 1}'))
    while r.button('Undo', exact=True).first.is_enabled():
        r.press('Undo', exact=True)
    same('undoing everything returns the first sort', tabs(), first)

    src, dst = pg.locator('.row').nth(3), pg.locator('.bin').nth(4)
    pg.locator('.bin').first.click()
    src.drag_to(dst)
    same('dragging a song onto a tab moves it', (tabs()[0][1], tabs()[4][1]), (first[0][1] - 1, first[4][1] + 1))
    r.press('Undo', exact=True)

    r.press('Fewer playlists')
    same('one playlist fewer', len(tabs()), len(first) - 1)
    r.press('More playlists')
    r.press('More playlists')
    same('one more than before', (len(tabs()), sum(c for _, c in tabs())), (len(first) + 1, 1200))
    r.press('Automatic')
    same('Automatic goes back', tabs(), first)
    pg.locator('.bin').first.click()
    chip = pg.locator('.splits .chip').first
    label = chip.inner_text()
    chip.click()
    same(f'splitting off “{label}” makes a playlist', len(tabs()), len(first) + 1)
    r.press('Undo', exact=True)
    r.press(re.compile(r'^\d+ more$'))
    r.axe('split dialog')
    pg.locator('dialog .chip').last.click()
    same('so does a decade', len(tabs()), len(first) + 1)
    r.press('Undo', exact=True)

    pg.get_by_placeholder('Find a song or artist').fill('radiohead')
    note('search finds an artist across playlists', 'match' in pg.locator('.listhead h2').inner_text() and pg.locator('.row').count() > 0, pg.locator('.listhead h2').inner_text())
    pg.get_by_placeholder('Find a song or artist').fill('zzzz')
    note('and says when there is nothing', r.sees('No song or artist here is called “zzzz”.'))
    pg.get_by_placeholder('Find a song or artist').press('Escape')
    r.press('Options')
    r.axe('options dialog')
    pg.get_by_label('Give languages their own playlist').uncheck()
    pg.keyboard.press('Escape')
    note('languages can stay together', not any(re.match('(Spanish|German|French|Japanese) ', n) for n, _ in tabs()), str(tabs()))
    r.press('Undo', exact=True)

    r.press(re.compile('^Check'))
    n = int(re.search(r'of (\d+)', pg.locator('.checktop p').inner_text()).group(1))
    r.axe('checking guesses')
    who = r.title()
    pg.keyboard.press('Enter')
    note('Enter keeps a guess and moves on', r.title() != who)
    pg.keyboard.press('Backspace')
    same('Backspace goes back one', r.title(), who)
    if r.button(re.compile('^New playlist:')).count():
        was = len(tabs())
        pg.keyboard.press('n')
        pg.keyboard.press('Escape')
        same('a genre that was too small can have its own playlist after all', len(tabs()), len(first) + 1)
        r.press(re.compile('^Check'))
    pg.keyboard.press('2')
    pg.keyboard.press('l')
    for _ in range(n):
        if "That's all of them" in r.title():
            break
        pg.keyboard.press('Enter')
    same('the whole check can be done from the keyboard', r.title(), "That's all of them")
    r.axe('check finished')
    r.press('Back to the playlists')
    note('nothing sticks out any more', r.sees('Nothing sticks out'))

    after = tabs()
    r.page.wait_for_timeout(500)
    r.open()
    note('closing the tab loses nothing: the sort is offered again', r.sees('You have an unfinished sort.'))
    r.axe('unfinished sort offered')
    r.press('Carry on')
    same('and comes back as it was', tabs(), after)
    r.close()


@part
def creating_playlists(pw):
    r = Run(pw)
    sp = r.sp
    r.connect()
    r.sort_liked()
    want = r.tabs()
    items = '(POST|PUT) /playlists/\\w+/items'
    sp.faults += [(items, {'drop': True, 'happen': True, 'after': 2}), (items, {'status': 503, 'after': 5}), (items, {'status': 429, 'headers': {'Retry-After': '1'}, 'after': 7}),
                  (items, {'drop': True, 'happen': True, 'after': 11}), ('POST /me/playlists', {'drop': True, 'happen': True, 'after': 6})]
    sp.delay = 0.12
    r.press(re.compile(r'^Create \d+ playlists'))
    r.page.wait_for_selector('text=Creating your playlists')
    r.axe('creating playlists')
    r.page.wait_for_timeout(1500)
    r.press('Stop')
    r.page.wait_for_selector('.shelf')
    note('Stop leaves a half-finished run that says so', r.sees('Some of these playlists are already on Spotify.'))
    sp.delay = 0
    r.page.wait_for_timeout(400)
    r.open()
    r.press('Carry on')
    r.press('Finish creating', then='on Spotify')
    r.axe('playlists created')
    made = [sp.playlists[p] for p in reversed(sp.library)]
    same('every playlist is there exactly once, in order, with its emoji', [re.sub(r'^\S+ ', '', p['name']) for p in made], [n for n, _ in want])
    same('with every song in it, none twice, despite a lost answer, a server error and a rate limit', [len(p['items']) for p in made], [c for _, c in want])
    everything = [t for p in made for t, _ in p['items']]
    note('1,200 songs, each in one playlist', len(everything) == 1200 and len(set(everything)) == 1200, f'{len(everything)} songs, {len(set(everything))} different')
    note('private unless asked otherwise', not any(p['public'] for p in made))
    same('described honestly', made[0]['description'], 'Sorted from Liked Songs with Playlistr.')
    r.press('Sort something else')
    r.sort_liked()
    r.press('Options')
    r.page.get_by_label('Put an emoji in playlist names').uncheck()
    r.page.get_by_label('Make the playlists public').check()
    r.page.keyboard.press('Escape')
    while len(r.tabs()) > 2:
        r.press('Fewer playlists')
    r.press(re.compile(r'^Create \d+ playlists'), then='on Spotify')
    last = sp.playlists[sp.library[0]]
    note('public and without an emoji when chosen in Options', last['public'] and last['name'] == r.page.locator('.made a').last.inner_text(), str((last['public'], last['name'])))
    note(f'playlists were created with {sp.count("POST /playlists")} writes', True)
    r.close()


@part
def keeping_playlists_updated(pw):
    r = Run(pw, songs=600)
    sp = r.sp
    r.connect()
    r.sort_liked()
    r.press(re.compile(r'^Create \d+ playlists'), then='on Spotify')
    sp.faults.append(('POST /playlists/\\w+/items', {'drop': True, 'happen': True}))
    r.press('Keep updated')
    r.press('Look for new songs')
    note('with nothing new it says so', r.sees('Nothing new to file'))
    r.axe('keep updated')
    have = {t for t, _ in sp.liked}
    fresh = [s for s in r.songs if s[0] not in have and s[5][0] in ('Metallica', 'Slipknot', 'Kendrick Lamar', 'Drake', 'Daft Punk', 'Radiohead', 'Nirvana', 'Taylor Swift')][:6]
    sp.like([s[0] for s in fresh], start='2026-12-22T09:00:00Z', step=60)
    r.open()
    r.press('Keep updated')
    r.press('Look for new songs')
    note('new likes are found and shown before anything is added', r.sees(f'{len(fresh)} new songs, ready to file'))
    same('each with its link', r.page.locator('.found a[href*="open.spotify.com/track/"]').count(), len(fresh))
    size = {p: len(sp.playlists[p]['items']) for p in sp.library}
    r.press(f'Add {len(fresh)} songs')
    note('and added', r.sees(f'Added {len(fresh)} songs.'))
    grown = {sp.playlists[p]['name']: [sp.tracks[t][5][0] for t, _ in sp.playlists[p]['items'][:len(sp.playlists[p]['items']) - size[p]]] for p in sp.library if len(sp.playlists[p]['items']) > size[p]}
    note('each at the top of the right playlist: ' + '; '.join(f'{k}: {", ".join(v)}' for k, v in grown.items()), sum(map(len, grown.values())) == len(fresh))

    r.page.get_by_label('Update by itself').check()
    more = [s for s in r.songs if s[0] not in {t for t, _ in sp.liked}][:3]
    sp.like([s[0] for s in more], start='2026-12-22T18:00:00Z', step=60)
    dropped = sp.library[-1]
    held = len(sp.playlists[dropped]['items'])
    sp.library.remove(dropped)
    total = sum(len(p['items']) for p in sp.playlists.values())
    r.page.goto('about:blank')
    w = r.worker()
    w.evaluate("chrome.alarms.create('update-playlists', { when: Date.now() + 200 })")
    for _ in range(60):
        time.sleep(0.25)
        run = w.evaluate("chrome.storage.local.get('setups')")['setups'][0].get('lastRun', {})
        if run.get('at', 0) > time.time() * 1000 - 15000 and sp.count('contains') >= 4:
            break
    grew = sum(len(p['items']) for p in sp.playlists.values()) - total
    note(f'with the page closed, the background adds {grew} new songs by itself', grew >= 2, str(run))
    note('and leaves a playlist you deleted alone', len(sp.playlists[dropped]['items']) == held)
    r.open()
    r.press('Keep updated')
    note('the page shows when that was', r.sees('Last updated just now'))
    one = next(s for s in r.songs if s[0] not in {t for t, _ in sp.liked} and s[5][0] in ('Metallica', 'Radiohead', 'Kendrick Lamar', 'Tame Impala', 'Gorillaz', 'Coldplay'))
    sp.like([one[0]], start='2026-12-23T08:00:00Z')
    w.evaluate("chrome.alarms.create('update-playlists', { when: Date.now() + 200 })")
    note('an open page hears about a background update by itself', r.sees('1 song added.'))
    before = len(sp.library)
    r.press('Remove', exact=True)
    r.axe('remove playlists dialog')
    r.press('Remove from Spotify')
    r.page.wait_for_selector('text=Sort some songs first')
    note(f'Remove from Spotify takes them out of the library ({before} to {len(sp.library)})', len(sp.library) == 0)
    r.close()


@part
def a_long_pause_in_the_background(pw):
    r = Run(pw, songs=300, loose=True)
    sp = r.sp
    r.connect()
    r.sort_liked()
    r.press(re.compile(r'^Create \d+ playlists'), then='on Spotify')
    r.press('Keep updated')
    r.page.get_by_label('Update by itself').check()
    r.page.wait_for_timeout(300)
    more = [s for s in r.songs if s[0] not in {t for t, _ in sp.liked}][:4]
    sp.like([s[0] for s in more], start='2026-12-22T18:00:00Z', step=60)
    total = lambda: sum(len(p['items']) for p in sp.playlists.values())
    had, asked = total(), len(sp.log)
    sp.faults.append(('GET /me/tracks', {'status': 429, 'headers': {'Retry-After': '40'}}))
    r.page.evaluate("chrome.alarms.create('update-playlists', { when: Date.now() + 2000 })")
    r.page.goto('about:blank')
    r.let_go()
    t = time.time()
    while total() < had + 4 and time.time() - t < 75:
        time.sleep(0.5)
    note(f'a pause longer than a browser lets a background idle doesn\'t stop an update ({time.time() - t:.0f} s)', total() == had + 4 and time.time() - t > 38, f'{total() - had} of 4 songs added after {len(sp.log) - asked} requests')
    r.end()


@part
def cleaning_up_who_you_follow(pw):
    r = Run(pw)
    sp = r.sp
    r.connect()
    r.press('Clean up')
    r.axe('clean up, asking')
    r.press('Allow it on Spotify')
    r.page.wait_for_selector('text=You follow', timeout=30000)
    total = len(sp.following)
    note(f'{total} followed artists with their liked songs', r.sees(f'You follow {total} artists'))
    r.axe('followed artists')
    note('every artist links back to Spotify', r.page.evaluate("[...document.querySelectorAll('.artistrow')].every((x) => x.querySelector('a')?.href.startsWith('https://open.spotify.com/artist/'))"))
    r.press('No liked songs', exact=True)
    n = r.button(re.compile(r'^Select \d+ artists')).inner_text()
    r.press(re.compile(r'^Select \d+ artists'))
    k = int(re.search(r'\d+', n).group())
    r.press(re.compile(r'^Unfollow \d+ artists'))
    r.axe('unfollow dialog')
    r.page.locator('dialog').get_by_role('button', name=re.compile('^Unfollow')).click()
    note(f'{k} artists without a liked song are unfollowed', r.sees(f'Unfollowed {k} artists.') and len(sp.following) == total - k, str(len(sp.following)))
    r.press('No liked songs', exact=True)
    r.page.get_by_placeholder('Find an artist').fill('zzz')
    note('filters say when nothing matches', r.sees('No artist matches those filters.'))
    r.page.get_by_placeholder('Find an artist').fill('')
    r.page.get_by_label('Genre').select_option('Hip-Hop')
    note('a genre filter works', {x.inner_text() for x in r.page.query_selector_all('.artistrow .style')} == {'Hip-Hop'})
    same('nobody was followed', sp.count('PUT /me'), 0)
    sp.faults.append(('GET /me/following', {'status': 403, 'body': {'error': {'status': 403, 'message': 'Insufficient client scope'}}}))
    r.press('Sort', exact=True)
    r.press('Clean up')
    note('a failure is explained', r.sees('Playlistr needs one more permission from Spotify for this.'))
    r.press('Try again')
    note('and Try again works', r.sees('You follow'))
    r.close()


@part
def the_toolbar_button(pw):
    r = Run(pw)
    w = r.worker()
    app = lambda: [p for p in r.ctx.pages if p.url.endswith('/app.html')]
    r.page.goto('about:blank')
    for p in app():
        p.close()
    with r.ctx.expect_page() as p:
        w.evaluate('chrome.action.onClicked.dispatch({})')
    p.value.wait_for_url(re.compile('app.html'))
    same('the toolbar button opens Playlistr', len(app()), 1)
    r.page.bring_to_front()
    w.evaluate('chrome.action.onClicked.dispatch({})')
    r.page.wait_for_timeout(600)
    same('and returns to the open tab instead of opening another', len(app()), 1)
    r.close()


@part
def small_windows_and_big_libraries(pw):
    r = Run(pw, songs=2587, width=390, height=780)
    r.connect()
    r.sort_liked()
    wide = lambda: r.page.evaluate('Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth)')
    same('at phone width nothing sticks out sideways', (wide(), r.broken_words()), (0, []))
    same('all 2,587 songs are there', sum(c for _, c in r.tabs()), 2587)
    r.axe('sorted library at phone width')
    r.page.locator('.bin').last.click()
    note('the open tab scrolls into view', r.page.evaluate("(() => { const b = document.querySelector('.bin[aria-pressed=true]').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth })()"))
    r.press('Options')
    r.dialog(True)
    same('Options fits too', wide(), 0)
    r.page.keyboard.press('Escape')
    r.dialog(False)
    r.press(re.compile('^Check'))
    same('so does Check', wide(), 0)
    r.page.keyboard.press('Escape')
    small = r.page.evaluate("[...document.querySelectorAll('button, select, input')].filter(e => { const b = (e.closest('label:not(.search)') || e).getBoundingClientRect(); return b.width && (b.height < 44 || b.width < 44) }).map(e => e.outerHTML.slice(0, 80))")
    note('every control is at least 44 pixels high and wide, big enough for a finger', not small, str(small[:3]))
    r.page.set_viewport_size({'width': 1000, 'height': 700})
    for _ in range(3):
        r.press('More playlists')
    same('at 1,000 pixels too', (wide(), r.broken_words()), (0, []))
    name = r.page.locator('.name input')
    name.fill('Supercalifragilisticexpialidocious songs')
    name.press('Enter')
    same('a very long word in a name does no harm', wide(), 0)
    r.close()


@part
def dark_mode_everywhere(pw):
    r = Run(pw, dark=True)
    r.connect()
    r.axe('choose what to sort, dark')
    r.sort_liked()
    r.axe('sorted library, dark')
    r.press(re.compile('^Check'))
    r.axe('checking guesses, dark')
    r.page.keyboard.press('Escape')
    r.press(re.compile(r'^Create \d+ playlists'), then='on Spotify')
    r.axe('playlists created, dark')
    r.press('Clean up')
    r.press('Allow it on Spotify')
    r.page.wait_for_selector('text=You follow', timeout=30000)
    r.axe('followed artists, dark')
    r.close()


def main():
    words = [w.lower() for w in sys.argv[1:]]
    os.makedirs(OUT, exist_ok=True)
    began = time.time()
    with sync_playwright() as pw:
        for f in PARTS:
            name = f.__name__.replace('_', ' ')
            if words and not any(w in name for w in words):
                continue
            print(f'\n{name[0].upper()}{name[1:]}', flush=True)
            REPORT.append((None, name[0].upper() + name[1:]))
            try:
                f(pw)
            except Exception as e:  # noqa: BLE001  one broken part must not hide the others
                note(f'finished without stopping early ({type(e).__name__})', False, traceback.format_exc(limit=-3)[-900:])
    checks = [ok for ok, _ in REPORT if ok is not None]
    summary = f'{sum(checks)} of {len(checks)} checks passed in {time.time() - began:.0f} s'
    if not words:
        with open(os.path.join(OUT, 'report.txt'), 'w', encoding='utf-8') as fh:
            fh.write(f'Playlistr click-through: {summary}\n')
            for ok, what in REPORT:
                fh.write(f'\n{what}\n' if ok is None else f'  {"PASS" if ok else "FAIL"}  {what}\n')
    print('\n' + summary)
    sys.exit(0 if all(checks) else 1)


if __name__ == '__main__':
    main()

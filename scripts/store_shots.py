"""Takes the store pictures from the real extension: python3 scripts/store_shots.py (after npm run build).

Screenshots are 1280 x 800, the promo tile 440 x 280. Covers are made up by e2e/spotify.py, never real artwork.
"""
import base64
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'e2e'))
import run  # noqa: E402
import spotify  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

OUT = os.path.join(HERE, '..', 'store')
SPOKEN = re.compile(r'Folge|Kapitel|Teil \d|Szene|Track \d')


def popular(n=1200, seed=5):
    """The most widely shared songs of the test library, without radio plays and Christmas music."""
    import json
    songs = json.load(open(os.path.join(HERE, '..', 'e2e', 'songs.json'), encoding='utf-8'))
    good = [s for s in songs if not SPOKEN.search(s[1] + s[3]) and not re.search(r'christmas|santa|snow|jingle|noel|navidad|carol', (s[1] + s[3]).lower())][:940]
    sp = spotify.Spotify(good)
    sp.like([s[0] for s in good])
    return sp, songs


run.library = popular


def shot(r, name):
    # No strip kept free for a scrollbar that isn't in the picture, and no half line of text at the bottom edge.
    r.page.add_style_tag(content='html { scrollbar-gutter: auto !important } ' + ('' if r.page.evaluate("(() => { const f = document.querySelector('footer')?.getBoundingClientRect(); return !f || f.bottom <= innerHeight || f.top >= innerHeight })()") else 'footer { visibility: hidden }'))
    r.page.wait_for_timeout(500)
    r.page.screenshot(path=os.path.join(OUT, name + '.png'))


def shelf(r):
    r.connect()
    r.sort_liked()
    r.page.mouse.move(5, 790)
    r.page.wait_for_timeout(900)


with sync_playwright() as pw:
    r = run.Run(pw, width=1280, height=800)
    shelf(r)
    shot(r, '1-your-library-as-playlists')
    r.press(re.compile('^Check'))
    for _ in range(12):   # an artist people know, with more than one song
        if r.title() in ('Laufey', 'Hans Zimmer', 'KAROL G'):
            break
        r.page.keyboard.press('Enter')
    shot(r, '2-check-the-guesses')
    r.page.keyboard.press('Escape')
    r.press(re.compile(r'^Create \d+ playlists'), then='on Spotify')
    shot(r, '3-created-on-spotify')
    r.close()
    d = run.Run(pw, width=1280, height=800, dark=True)
    shelf(d)
    d.page.locator('.bin').nth(2).click()
    shot(d, '4-dark')
    d.close()
    # The promo tile: the shelf and the name, drawn from the same colours and typeface.
    b = pw.chromium.launch()
    p = b.new_page(viewport={'width': 440, 'height': 280})
    font = base64.b64encode(open(os.path.join(HERE, '..', 'src', 'app', 'fonts', 'schibsted-grotesk-latin-wght-normal.woff2'), 'rb').read()).decode()
    p.set_content(f'''<style>@font-face{{font-family:S;src:url(data:font/woff2;base64,{font});font-weight:400 900}}
      body{{margin:0;width:440px;height:280px;background:#24262c;color:#f0ede6;font-family:S;position:relative;overflow:hidden}}
      h1{{margin:0;position:absolute;left:30px;top:26px;font-size:46px;font-weight:780;letter-spacing:-.034em}} p{{margin:0;position:absolute;left:31px;top:84px;font-size:18px;color:#b5b2aa;font-weight:500}}
      canvas{{position:absolute;left:0;bottom:0}}</style><h1>Playlistr</h1><p>Your liked songs, filed by genre</p><canvas width="880" height="300" style="width:440px;height:150px"></canvas>
      <script>const x=document.querySelector('canvas').getContext('2d');x.scale(2,2);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;const t=['#5a5e6a','#6d7280','#808594','#4d515c'];
      let i=0;for(const [n,w] of [[31,3],[24,1],[18,2],[13,1]]){{x.fillStyle='#2f3138';const a=30+i*4;x.fillRect(a-4,8,n*4+6,134);for(let k=0;k<n;k++){{const out=k===Math.floor(n*.62)&&w<3||(w===3&&(k===8||k===22));const h=out?122:66+r()*26;x.fillStyle=out?'#f2a93b':t[Math.floor(r()*4)];x.fillRect(a+k*4,142-h,3,h)}}i+=n+3}}
      x.fillStyle='#4a4e59';x.fillRect(0,142,440,8)</script>''')
    p.wait_for_timeout(400)
    p.screenshot(path=os.path.join(OUT, 'promo-440x280.png'))
    b.close()

"""A stand-in for Spotify, for tests: sign-in, the Web API calls Playlistr makes, and the ways they can fail.

It keeps a small library in memory and answers over HTTPS on localhost; the test browser is told that api.spotify.com,
accounts.spotify.com and i.scdn.co live there. With SPOTIFY_SPEC set to Spotify's published OpenAPI file, every request is
also checked against it: unknown paths, methods and parameters, or a limit that is too high, are reported as problems.
"""
import base64
import collections
import datetime
import hashlib
import json
import os
import re
import secrets
import ssl
import subprocess
import tempfile
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, parse_qsl, urlencode, urlsplit

HERE = os.path.dirname(os.path.abspath(__file__))
SCOPES = {'GET /me/tracks': 'user-library-read', 'GET /me/following': 'user-follow-read', 'POST /me/playlists': 'playlist-modify-private'}


class Spec:
    """Checks requests against Spotify's OpenAPI description, when a copy is at hand."""

    def __init__(self, path):
        import yaml
        doc = yaml.safe_load(open(path, encoding='utf-8'))
        self.doc = doc
        self.paths = [(re.compile('^' + re.sub(r'\{[^}]+\}', '[^/]+', p) + '$'), p, m) for p, m in doc['paths'].items()]

    def param(self, p):
        while '$ref' in p:
            node = self.doc
            for part in p['$ref'].lstrip('#/').split('/'):
                node = node[part]
            p = node
        return p

    def problems(self, method, path, query):
        for rx, name, methods in sorted(self.paths, key=lambda x: '{' in x[1]):
            if rx.match(path):
                op = methods.get(method.lower())
                if not op:
                    return [f'{method} {name} is not in the API']
                known = {x['name']: x for x in map(self.param, op.get('parameters', []) + methods.get('parameters', []))}
                out = [f'{method} {name} has no parameter "{k}"' for k in query if k not in known]
                for k, v in query.items():
                    top = known.get(k, {}).get('schema', {}).get('maximum')
                    if top is not None and int(v) > top:
                        out.append(f'{method} {name}: {k}={v} is over the maximum of {top}')
                return out
        return [f'{path} is not in the API']


class Spotify:
    def __init__(self, songs, me='alex', name='Alex'):
        """songs: [[track id, name, album id, album, [artist ids], [artist names]], ...]"""
        self.me = {'id': me, 'display_name': name, 'type': 'user'}
        self.tracks = {s[0]: s for s in songs}
        self.liked = []       # [(track id, added_at)], newest first
        self.playlists = {}   # id -> dict(id, name, owner, public, description, items=[(track id, added_at)])
        self.library = []     # playlist ids in this person's library, newest first
        self.following = []   # [(artist id, name)]
        self.codes, self.refresh, self.access = {}, {}, {}
        self.faults = []      # [(regex on "METHOD /path", dict(status=, body=, headers=, drop=, after=))], used up one by one
        self.log = []
        self.problems = []
        self.deny = False     # the person presses Cancel on the sign-in page
        self.ask = False      # the sign-in page waits for a password instead of letting the person straight through
        self.seen = []        # the questions the sign-in page was opened with
        self.not_invited = False
        self.delay = 0.0
        self.token_life = 3600
        self.lock = threading.RLock()
        spec = os.environ.get('SPOTIFY_SPEC')
        self.spec = Spec(spec) if spec else None

    # --- building a library

    def like(self, ids, start='2026-12-20T12:00:00Z', step=3600):
        t = datetime.datetime.fromisoformat(start.replace('Z', '+00:00'))
        self.liked = [(i, (t - datetime.timedelta(seconds=step * k)).strftime('%Y-%m-%dT%H:%M:%SZ')) for k, i in enumerate(ids)] + self.liked
        self.liked.sort(key=lambda x: x[1], reverse=True)

    def playlist(self, name, ids, owner=None, public=True, mine=True, description=''):
        pid = secrets.token_hex(11)
        now = '2026-11-01T10:00:00Z'
        self.playlists[pid] = {'id': pid, 'name': name, 'owner': owner or self.me, 'public': public, 'description': description, 'items': [(i, now) for i in ids]}
        if mine:
            self.library.insert(0, pid)
        return pid

    # --- shapes, trimmed to what the Personal tier returns

    @staticmethod
    def explicit(tid):
        return hashlib.md5(tid.encode()).digest()[0] < 40   # about one song in six

    def track(self, tid):
        t = self.tracks[tid]
        year = 1965 + int(hashlib.md5(t[2].encode()).hexdigest()[:4], 16) % 60
        img = [{'url': f'https://i.scdn.co/image/{t[2]}-{w}', 'width': w, 'height': w} for w in (640, 300, 64)]
        artists = [{'id': a, 'name': n, 'type': 'artist', 'uri': f'spotify:artist:{a}'} for a, n in zip(t[4], t[5])]
        return {'type': 'track', 'id': tid, 'uri': f'spotify:track:{tid}', 'name': t[1], 'duration_ms': 200000, 'is_local': False, 'explicit': self.explicit(tid), 'artists': artists,
                'album': {'id': t[2], 'name': t[3], 'release_date': f'{year}-05-01', 'images': img}}

    def summary(self, p):
        first = p['items'][0][0] if p['items'] else None
        images = [{'url': f'https://i.scdn.co/image/{self.tracks[first][2]}-300', 'width': 300, 'height': 300}] if first in self.tracks else []
        return {'id': p['id'], 'name': p['name'], 'owner': p['owner'], 'public': p['public'], 'description': p['description'], 'images': images, 'items': {'total': len(p['items'])}}

    def item(self, tid, added):
        if tid == 'local':
            return {'added_at': added, 'is_local': True, 'item': {'type': 'track', 'id': None, 'uri': 'spotify:local:x', 'name': 'My recording', 'duration_ms': 1000, 'is_local': True, 'artists': [], 'album': {'id': None, 'name': ''}}}
        if tid == 'episode':
            return {'added_at': added, 'is_local': False, 'item': {'type': 'episode', 'id': 'e1', 'uri': 'spotify:episode:e1', 'name': 'A podcast', 'duration_ms': 1000, 'artists': []}}
        if tid == 'gone':
            return {'added_at': added, 'is_local': False, 'item': None}
        return {'added_at': added, 'is_local': False, 'item': self.track(tid)}

    # --- the API

    def handle(self, method, path, q, body, token):
        with self.lock:
            key = f'{method} {path}'
            self.log.append((method, path, dict(q), body, time.time()))
            if self.spec:
                self.problems += self.spec.problems(method, path, q)
            for i, (rx, f) in enumerate(self.faults):
                if re.search(rx, key):
                    if f.get('after', 0) > 0:
                        f['after'] -= 1
                        break
                    self.faults.pop(i)
                    if f.get('happen'):   # the write goes through, its answer gets lost
                        self.answer(method, path, q, body)
                    return f
            who = self.access.get(token)
            if not who or who['until'] < time.time():
                return {'status': 401, 'body': {'error': {'status': 401, 'message': 'The access token expired'}}}
            if self.not_invited:
                return {'status': 403, 'body': {'error': {'status': 403, 'message': 'Check settings on developer.spotify.com/dashboard, the user may not be registered.'}}}
            need = SCOPES.get(key)
            if need and need not in who['scope'].split():
                return {'status': 403, 'body': {'error': {'status': 403, 'message': 'Insufficient client scope'}}}
            return self.answer(method, path, q, body)

    def answer(self, method, path, q, body):
        limit, offset = int(q.get('limit', 20)), int(q.get('offset', 0))

        def page(rows, total):
            more = f'https://api.spotify.com/v1{path}?' + urlencode({**q, 'limit': limit, 'offset': offset + limit})
            return {'status': 200, 'body': {'items': rows, 'total': total, 'limit': limit, 'offset': offset, 'next': more if offset + limit < total else None}}
        if (method, path) == ('GET', '/me'):
            return {'status': 200, 'body': self.me}
        if (method, path) == ('GET', '/me/tracks'):
            return page([{'added_at': a, 'track': self.track(t)} for t, a in self.liked[offset:offset + limit]], len(self.liked))
        if (method, path) == ('GET', '/me/playlists'):
            return page([self.summary(self.playlists[p]) for p in self.library[offset:offset + limit]], len(self.library))
        if (method, path) == ('POST', '/me/playlists'):
            pid = self.playlist(body['name'], [], public=body.get('public', True), description=body.get('description', ''))
            return {'status': 201, 'body': self.summary(self.playlists[pid])}
        if (method, path) == ('GET', '/me/following'):
            ids = [a for a, _ in self.following]
            at = ids.index(q['after']) + 1 if q.get('after') else 0
            rows = self.following[at:at + limit]
            after = rows[-1][0] if at + limit < len(self.following) else None
            return {'status': 200, 'body': {'artists': {'items': [{'id': a, 'name': n, 'images': [{'url': f'https://i.scdn.co/image/{a}-160', 'width': 160}]} for a, n in rows], 'total': len(self.following), 'cursors': {'after': after}}}}
        if path.startswith('/me/library'):
            uris = q['uris'].split(',')
            if len(uris) > 40:
                return {'status': 400, 'body': {'error': {'status': 400, 'message': 'Too many uris requested'}}}
            kinds = [u.split(':')[1:] for u in uris]
            if method == 'GET':
                return {'status': 200, 'body': [i in self.library if k == 'playlist' else any(i == a for a, _ in self.following) for k, i in kinds]}
            if method == 'DELETE':
                for k, i in kinds:
                    if k == 'playlist' and i in self.library:
                        self.library.remove(i)
                    if k == 'artist':
                        self.following = [x for x in self.following if x[0] != i]
                return {'status': 200, 'body': None}
        m = re.match(r'^/playlists/([^/]+)(/items)?$', path)
        p = self.playlists.get(m.group(1)) if m else None
        if m and not p:
            return {'status': 404, 'body': {'error': {'status': 404, 'message': 'Resource not found'}}}
        if m and method == 'GET' and not m.group(2):
            return {'status': 200, 'body': self.summary(p)}
        if m and method == 'GET':
            return page([self.item(t, a) for t, a in p['items'][offset:offset + limit]], len(p['items']))
        if m and method == 'DELETE':
            gone = {x['uri'].split(':')[2] for x in body['items']}
            p['items'] = [x for x in p['items'] if x[0] not in gone]
            return {'status': 200, 'body': {'snapshot_id': secrets.token_hex(8)}}
        if m and method in ('POST', 'PUT'):
            uris = body['uris']
            if len(uris) > 100:
                return {'status': 400, 'body': {'error': {'status': 400, 'message': 'You can add a maximum of 100 tracks per request.'}}}
            if p['owner']['id'] != self.me['id']:
                return {'status': 403, 'body': {'error': {'status': 403, 'message': 'You cannot add tracks to a playlist you don\'t own.'}}}
            now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
            if method == 'PUT':
                p['items'] = []
            at = body.get('position', len(p['items']))
            p['items'][at:at] = [(u.split(':')[2], now) for u in uris]
            return {'status': 201, 'body': {'snapshot_id': secrets.token_hex(8)}}
        return {'status': 404, 'body': {'error': {'status': 404, 'message': 'Not found'}}}

    # --- sign-in

    def authorize(self, q):
        self.seen.append(q)
        back = {'state': q['state']}
        if self.deny:
            return q['redirect_uri'] + '?' + urlencode({'error': 'access_denied', **back})
        code = secrets.token_hex(12)
        self.codes[code] = q
        return q['redirect_uri'] + '?' + urlencode({'code': code, **back})

    def token(self, form):
        if form['grant_type'] == 'authorization_code':
            q = self.codes.pop(form['code'], None)
            want = base64.urlsafe_b64encode(hashlib.sha256(form['code_verifier'].encode()).digest()).rstrip(b'=').decode()
            if not q or q['code_challenge'] != want or q['redirect_uri'] != form['redirect_uri'] or q['client_id'] != form['client_id']:
                return 400, {'error': 'invalid_grant'}
            scope = q['scope']
        else:
            scope = self.refresh.pop(form['refresh_token'], None)   # used once, like the real one
            if scope is None:
                return 400, {'error': 'invalid_grant'}
        access, refresh = secrets.token_hex(16), secrets.token_hex(16)
        self.access[access] = {'scope': scope, 'until': time.time() + self.token_life}
        self.refresh[refresh] = scope
        return 200, {'access_token': access, 'token_type': 'Bearer', 'expires_in': self.token_life, 'refresh_token': refresh, 'scope': scope}

    def count(self, pattern):
        return sum(1 for m, p, *_ in self.log if re.search(pattern, f'{m} {p}'))


def cover(name):
    """A plain made-up cover, so tests and store pictures never show real artwork."""
    h = hashlib.md5(name.split('-')[0].encode()).digest()
    hues = [(h[0] * 360) // 256, (h[1] * 360) // 256]
    a, b = f'hsl({hues[0]} {25 + h[2] % 40}% {28 + h[3] % 40}%)', f'hsl({hues[1]} {25 + h[4] % 45}% {45 + h[5] % 35}%)'
    x, y, r = 10 + h[6] % 80, 10 + h[7] % 80, 15 + h[8] % 35
    shape = [f'<circle cx="{x}" cy="{y}" r="{r}" fill="{b}"/>', f'<path d="M0 {y}L100 {x}V100H0z" fill="{b}"/>', f'<rect x="{x // 2}" y="{y // 2}" width="{r * 1.4}" height="{r * 1.4}" fill="{b}"/>',
             f'<path d="M{x} 0H{x + 12}V100H{x}zM{(x + 30) % 100} 0h7v100h-7z" fill="{b}"/>'][h[9] % 4]
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="300" height="300"><rect width="100" height="100" fill="{a}"/>{shape}</svg>'.encode()


def serve(sp, extra=None):
    """Starts the server on a free port. Returns (port, stop). `extra` maps other hosts to a function (path, query) -> JSON."""
    class H(BaseHTTPRequestHandler):
        protocol_version = 'HTTP/1.1'

        def log_message(self, *a):
            pass

        def send(self, status, body=b'', ctype='application/json', headers=None):
            self.send_response(status)
            self.send_header('Content-Type', ctype)
            self.send_header('Content-Length', str(len(body)))
            for k, v in (headers or {}).items():
                self.send_header(k, v)
            try:
                self.end_headers()
                if self.command != 'HEAD':
                    self.wfile.write(body)
            except (BrokenPipeError, ConnectionResetError):
                pass   # the browser hung up first

        def go(self):
            host, u = self.headers.get('Host', '').split(':')[0], urlsplit(self.path)
            q = dict(parse_qsl(u.query))
            raw = self.rfile.read(int(self.headers.get('Content-Length') or 0))
            if host == 'accounts.spotify.com' and u.path == '/authorize':
                # Firefox first looks, with HEAD, whether the page would let the person straight through.
                if sp.ask or self.command == 'HEAD':
                    return self.send(200, b'<title>Spotify</title><h1>Log in to Spotify</h1>', 'text/html')
                return self.send(302, headers={'Location': sp.authorize(q)})
            if host == 'accounts.spotify.com' and u.path == '/api/token':
                status, body = sp.token({k: v[0] for k, v in parse_qs(raw.decode()).items()})
                return self.send(status, json.dumps(body).encode(), headers={'Access-Control-Allow-Origin': '*'})
            if host == 'i.scdn.co':
                return self.send(200, cover(u.path.rsplit('/', 1)[1]), 'image/svg+xml', {'Cache-Control': 'max-age=3600'})
            if host == 'open.spotify.com':
                return self.send(200, f'<title>Spotify</title><p>{u.path}</p>'.encode(), 'text/html')
            if extra and host in extra:
                return self.send(200, json.dumps(extra[host](u.path, q)).encode(), headers={'Access-Control-Allow-Origin': '*'})
            if host != 'api.spotify.com' or not u.path.startswith('/v1/'):
                return self.send(404)
            if sp.delay:
                time.sleep(sp.delay)
            r = sp.handle(self.command, u.path[3:], q, json.loads(raw) if raw else None, self.headers.get('Authorization', '')[7:])
            if r.get('drop'):
                self.close_connection = True
                return self.connection.close()
            self.send(r['status'], b'' if r.get('body') is None else json.dumps(r['body']).encode(), headers=r.get('headers'))

        do_GET = do_HEAD = do_POST = do_PUT = do_DELETE = go

    d = tempfile.mkdtemp()
    subprocess.run(['openssl', 'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', f'{d}/k', '-out', f'{d}/c', '-days', '2', '-subj', '/CN=spotify.test'], check=True, capture_output=True)
    server = ThreadingHTTPServer(('127.0.0.1', 0), H)
    server.daemon_threads = True
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.load_cert_chain(f'{d}/c', f'{d}/k')
    server.socket = ctx.wrap_socket(server.socket, server_side=True)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server.server_address[1], server.shutdown


def library(n=1200, seed=5):
    """A made-up library: songs that many ListenBrainz listeners share (CC0), a few artists more than others."""
    import random
    songs = json.load(open(os.path.join(HERE, 'songs.json'), encoding='utf-8'))
    rnd = random.Random(seed)
    sp = Spotify(songs)
    sp.like([s[0] for s in rnd.sample(songs, min(n, len(songs)))])
    artists = collections.OrderedDict((s[4][0], s[5][0]) for s in rnd.sample(songs, 260))
    sp.following = list(artists.items())
    return sp, songs

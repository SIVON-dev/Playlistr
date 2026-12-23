// src/config.ts
/**
* Playlistr's Spotify app. A Client ID is public by design (sign-in uses PKCE, there is no secret), and Spotify's
* rules ask for exactly one per product, so there is no "bring your own" setting.
*/
var CLIENT_ID = "a86c755fdd484924870a4087ac822c93";
/** What sorting needs. Clean-up asks for the two follow scopes only when someone opens it. */
var SORT_SCOPES = [
	"user-library-read",
	"playlist-read-private",
	"playlist-read-collaborative",
	"playlist-modify-private",
	"playlist-modify-public"
];
var CLEANUP_SCOPES = ["user-follow-read", "user-follow-modify"];
/**
* 'invite' while Spotify limits the app to a handful of listed people, 'open' once Spotify approves Business access.
* It only changes what the start screen says and which way in it offers first.
*/
var ACCESS = "invite";
var REPO = "https://github.com/SIVON-dev/Playlistr";
var LINKS = {
	privacy: `${REPO}/blob/main/PRIVACY.md`,
	terms: `${REPO}/blob/main/TERMS.md`,
	source: REPO,
	support: "mailto:contact@sivoninc.com?subject=Playlistr",
	spotifyApps: "https://www.spotify.com/account/apps/",
	dataExport: "https://www.spotify.com/account/privacy/"
};
// src/atlas/keys.ts
/**
* Name matching and hashing for the genre atlas. atlas/keys.py is the same code in Python: change both together
* (tests/keys.test.ts compares them on tests/fixtures/keys.json, which the Python side writes).
*/
var LETTERS = {
	ß: "ss",
	æ: "ae",
	œ: "oe",
	ø: "o",
	đ: "d",
	ð: "d",
	þ: "th",
	ł: "l",
	ı: "i",
	$: "s",
	"&": " and ",
	"+": " and "
};
var LETTER_RE = /[ßæœøđðþłı$&+]/g;
var ACCENTS = /[\u0300-\u036f]/g;
var NOT_WORD = /[^\p{L}\p{N}\p{M}]+/gu;
function fold(s) {
	return s.normalize("NFKD").toLowerCase().replace(ACCENTS, "").replace(LETTER_RE, (c) => LETTERS[c]);
}
/** "The Beatles" -> "beatles", "A$AP Rocky" -> "asaprocky", "blink-182" -> "blink182". Keeps every script. */
function nameKey(name) {
	const spaced = fold(name).replace(NOT_WORD, " ").trim();
	return (spaced.startsWith("the ") && spaced.length > 6 ? spaced.slice(4) : spaced).replace(/ /g, "");
}
var BRACKETS = /\s*[([{][^)\]}]*[)\]}]/g;
var TAIL = /\s+[-–—:]\s+(?=[^-–—:]*\b(?:remaster(?:ed)?|edition|version|deluxe|expanded|anniversary|single|ep|live|mix|remix|edit|bonus|mono|stereo|acoustic|soundtrack|from)\b).*$/i;
/** Album or song title without "(Deluxe Edition)", "[feat. X]", "- 2011 Remaster" and the like. */
function titleKey(title) {
	return nameKey(title.replace(BRACKETS, "").replace(TAIL, "").trim() || title) || nameKey(title);
}
var utf8 = new TextEncoder();
function fnv(bytes, seed) {
	let h = seed;
	for (let i = 0; i < bytes.length; i++) {
		h ^= bytes[i];
		h = Math.imul(h, 16777619);
	}
	h ^= h >>> 16;
	h = Math.imul(h, 0x85ebca6b);
	h ^= h >>> 13;
	h = Math.imul(h, 0xc2b2ae35);
	h ^= h >>> 16;
	return h >>> 0;
}
function hashKey(text) {
	const b = utf8.encode(text);
	return {
		hi: fnv(b, 0x811c9dc5) >>> 16,
		lo: fnv(b, 0x9e3779b9) >>> 8
	};
}
var tables_default = {
	version: 1,
	families: [
		{
			"id": "pop",
			"name": "Pop",
			"emoji": "✨",
			"clan": "pop"
		},
		{
			"id": "hip",
			"name": "Hip-Hop",
			"emoji": "🎤",
			"clan": "hip"
		},
		{
			"id": "rnb",
			"name": "R&B",
			"emoji": "🌙",
			"clan": "rnb"
		},
		{
			"id": "soul",
			"name": "Soul & Funk",
			"emoji": "🕺",
			"clan": "rnb"
		},
		{
			"id": "rock",
			"name": "Rock",
			"emoji": "🎸",
			"clan": "rock"
		},
		{
			"id": "alt",
			"name": "Alternative",
			"emoji": "🎧",
			"clan": "rock"
		},
		{
			"id": "metal",
			"name": "Metal",
			"emoji": "🤘",
			"clan": "rock"
		},
		{
			"id": "punk",
			"name": "Punk",
			"emoji": "🧷",
			"clan": "rock"
		},
		{
			"id": "elec",
			"name": "Electronic",
			"emoji": "🎛️",
			"clan": "elec"
		},
		{
			"id": "amb",
			"name": "Chill & Ambient",
			"emoji": "🌊",
			"clan": "elec"
		},
		{
			"id": "cty",
			"name": "Country",
			"emoji": "🤠",
			"clan": "folk"
		},
		{
			"id": "folk",
			"name": "Folk & Acoustic",
			"emoji": "🌿",
			"clan": "folk"
		},
		{
			"id": "jazz",
			"name": "Jazz",
			"emoji": "🎷",
			"clan": "jazz"
		},
		{
			"id": "blue",
			"name": "Blues",
			"emoji": "🎺",
			"clan": "jazz"
		},
		{
			"id": "clas",
			"name": "Classical",
			"emoji": "🎻",
			"clan": "clas"
		},
		{
			"id": "ost",
			"name": "Soundtracks",
			"emoji": "🎬",
			"clan": "clas"
		},
		{
			"id": "lat",
			"name": "Latin",
			"emoji": "💃",
			"clan": "lat"
		},
		{
			"id": "bra",
			"name": "Brazilian",
			"emoji": "🌴",
			"clan": "lat"
		},
		{
			"id": "reg",
			"name": "Reggae",
			"emoji": "🌅",
			"clan": "reg"
		},
		{
			"id": "afr",
			"name": "Afrobeats & African",
			"emoji": "🥁",
			"clan": "afr"
		},
		{
			"id": "kpop",
			"name": "K-Pop",
			"emoji": "💖",
			"clan": "asia"
		},
		{
			"id": "jpop",
			"name": "J-Pop",
			"emoji": "🌸",
			"clan": "asia"
		},
		{
			"id": "cpop",
			"name": "C-Pop",
			"emoji": "🏮",
			"clan": "asia"
		},
		{
			"id": "desi",
			"name": "Bollywood & Desi",
			"emoji": "🪔",
			"clan": "desi"
		},
		{
			"id": "mena",
			"name": "Middle Eastern",
			"emoji": "🌙",
			"clan": "mena"
		},
		{
			"id": "world",
			"name": "World",
			"emoji": "🌍",
			"clan": "world"
		},
		{
			"id": "gosp",
			"name": "Christian & Gospel",
			"emoji": "🙏",
			"clan": "gosp"
		},
		{
			"id": "kids",
			"name": "Kids",
			"emoji": "🧸",
			"clan": "kids"
		},
		{
			"id": "talk",
			"name": "Comedy & Spoken",
			"emoji": "🎙️",
			"clan": "talk"
		},
		{
			"id": "xmas",
			"name": "Christmas",
			"emoji": "🎄",
			"clan": "xmas"
		}
	],
	styles: [
		"Hip-Hop",
		"Trap",
		"Drill",
		"Boom Bap",
		"Gangsta Rap",
		"Southern Hip-Hop",
		"Alternative Hip-Hop",
		"Cloud Rap",
		"Emo Rap",
		"Trap Metal",
		"Pop Rap",
		"Grime",
		"Horrorcore",
		"Comedy Hip-Hop",
		"Turntablism",
		"Phonk",
		"Christian Hip-Hop",
		"Latin Hip-Hop",
		"Afroswing",
		"R&B",
		"Alternative R&B",
		"New Jack Swing",
		"Neo Soul",
		"Rhythm & Blues",
		"Classic R&B",
		"Soul",
		"Funk",
		"Disco",
		"Boogie",
		"Doo-Wop",
		"Blue-Eyed Soul",
		"Soul Blues",
		"Rock",
		"Classic Rock",
		"Rock & Roll",
		"Hard Rock",
		"Glam Rock",
		"Glam Metal",
		"Soft Rock",
		"Pop Rock",
		"Power Pop",
		"Folk Rock",
		"Country Rock",
		"Southern Rock",
		"Blues Rock",
		"Psychedelic Rock",
		"Progressive Rock",
		"Krautrock",
		"Art Rock",
		"Garage Rock",
		"Funk Rock",
		"Latin Rock",
		"Stoner Rock",
		"Rap Rock",
		"Christian Rock",
		"Reggae Rock",
		"Alternative Rock",
		"Indie Rock",
		"Indie Pop",
		"Art Pop",
		"Grunge",
		"Post-Grunge",
		"Britpop",
		"Shoegaze",
		"Post-Punk",
		"Goth & Darkwave",
		"New Wave",
		"Neo-Psychedelia",
		"Post-Rock",
		"Slowcore",
		"Noise Rock",
		"Lo-Fi Indie",
		"Indietronica",
		"Chillwave",
		"Punk",
		"Pop Punk",
		"Hardcore Punk",
		"Post-Hardcore",
		"Emo",
		"Ska Punk",
		"Heavy Metal",
		"Thrash Metal",
		"Death Metal",
		"Black Metal",
		"Doom & Sludge",
		"Power & Symphonic Metal",
		"Progressive Metal",
		"Metalcore",
		"Nu Metal",
		"Industrial Metal",
		"Electronic",
		"House",
		"Deep House",
		"Tech House",
		"Progressive House",
		"Tropical House",
		"Afro House",
		"Techno",
		"Trance",
		"Drum & Bass",
		"Dubstep & Bass",
		"UK Garage",
		"Breakbeat",
		"Hardstyle & Hardcore",
		"Eurodance",
		"Hip House",
		"Italo-Disco",
		"Nu-Disco",
		"Electropop",
		"Synth-Pop",
		"Electroclash",
		"Hyperpop",
		"Synthwave",
		"IDM & Experimental",
		"Industrial & EBM",
		"Chiptune",
		"Electro Swing",
		"Moombahton",
		"Freestyle",
		"Folktronica",
		"Ambient",
		"Downtempo",
		"Trip Hop",
		"New Age",
		"Lo-Fi Beats",
		"Lounge",
		"Country",
		"Country Pop",
		"Americana",
		"Folk",
		"Singer-Songwriter",
		"Indie Folk",
		"Folk Pop",
		"Celtic",
		"Jazz",
		"Swing & Big Band",
		"Bebop & Hard Bop",
		"Vocal Jazz",
		"Fusion",
		"Smooth Jazz",
		"Soul Jazz",
		"Acid & Nu Jazz",
		"Latin Jazz",
		"Easy Listening",
		"Blues",
		"Classical",
		"Baroque & Early",
		"Romantic & Orchestral",
		"Opera & Choral",
		"Modern Classical",
		"Classical Crossover",
		"Soundtrack",
		"Video Game Music",
		"Musicals",
		"Latin",
		"Latin Pop",
		"Reggaeton",
		"Latin Trap",
		"Salsa",
		"Bachata & Merengue",
		"Cumbia & Vallenato",
		"Regional Mexican",
		"Bolero & Trova",
		"Tango",
		"Flamenco",
		"Brazilian",
		"Bossa Nova",
		"Funk Carioca",
		"Reggae",
		"Dancehall",
		"Dub",
		"Reggae Pop",
		"Caribbean",
		"Afrobeats",
		"Amapiano",
		"African",
		"K-Pop",
		"K-Rock",
		"J-Pop",
		"J-Rock",
		"Visual Kei",
		"C-Pop",
		"Bollywood",
		"Indian & Sufi",
		"Arabic",
		"Persian",
		"Turkish",
		"Turkish Pop",
		"Mizrahi & Israeli",
		"World",
		"Greek",
		"Balkan",
		"Romani & Klezmer",
		"Schlager",
		"Chanson",
		"Italian Folk",
		"Fado & Iberian",
		"Slavic",
		"Nordic Folk",
		"Southeast Asian",
		"Gospel",
		"Worship & Christian",
		"Kids",
		"Comedy",
		"Spoken Word",
		"Christmas",
		"Pop",
		"Unclear"
	],
	languages: [
		"",
		"en",
		"es",
		"pt",
		"fr",
		"de",
		"it",
		"el",
		"tr",
		"ru",
		"uk",
		"pl",
		"cs",
		"sk",
		"hu",
		"ro",
		"bg",
		"sr",
		"hr",
		"bs",
		"sl",
		"mk",
		"sq",
		"nl",
		"sv",
		"da",
		"no",
		"fi",
		"is",
		"et",
		"lv",
		"lt",
		"ja",
		"ko",
		"zh",
		"vi",
		"th",
		"id",
		"ms",
		"tl",
		"hi",
		"pa",
		"ta",
		"te",
		"ml",
		"kn",
		"mr",
		"gu",
		"bn",
		"ur",
		"ne",
		"si",
		"ar",
		"fa",
		"he",
		"ku",
		"az",
		"hy",
		"ka",
		"ca",
		"gl",
		"eu",
		"ga",
		"cy",
		"gd",
		"br",
		"la",
		"yi",
		"af",
		"zu",
		"xh",
		"sw",
		"yo",
		"ha",
		"ig",
		"am",
		"so",
		"mn",
		"kk",
		"uz",
		"be",
		"mt",
		"lb",
		"ht",
		"km",
		"lo",
		"my",
		"jv",
		"su",
		"fo",
		"mi",
		"haw"
	]
};
// src/atlas/atlas.ts
/**
* The genre atlas: a read-only table shipped with the extension (public/atlas.bin, built by atlas/pack.py).
* Looking a song up never touches the network.
*
* Layout, little endian: header of six u32 (magic, version, then the entry counts of the three sections, then 0), then per
* section 65,537 u32 bucket starts, n × 3 bytes of key, and n bytes for each column.
*/
var MAGIC = 0x54414c50;
var NONE5 = 31;
var NONE8 = 255;
var Atlas = class Atlas {
	sizes;
	artists;
	names;
	albums;
	constructor(buf) {
		const head = new Uint32Array(buf, 0, 6);
		if (head[0] !== MAGIC || head[1] !== tables_default.version) throw new Error("The genre data does not match this version of Playlistr.");
		let at = 24;
		const section = (n, columns) => {
			const starts = new Uint32Array(buf, at, 65537);
			at += starts.byteLength;
			const keys = new Uint8Array(buf, at, n * 3);
			at += n * 3;
			const cols = [];
			for (let i = 0; i < columns; i++) {
				cols.push(new Uint8Array(buf, at, n));
				at += n;
			}
			at = at + 3 & -4;
			return {
				starts,
				keys,
				cols
			};
		};
		this.artists = section(head[2], 4);
		this.names = section(head[3], 4);
		this.albums = section(head[4], 2);
		this.sizes = {
			artists: head[2],
			names: head[3],
			albums: head[4]
		};
	}
	static async load(url) {
		return new Atlas(await (await fetch(url)).arrayBuffer());
	}
	find(s, text) {
		const { hi, lo } = hashKey(text);
		let a = s.starts[hi];
		let b = s.starts[hi + 1] - 1;
		while (a <= b) {
			const m = a + b >> 1;
			const v = s.keys[m * 3] | s.keys[m * 3 + 1] << 8 | s.keys[m * 3 + 2] << 16;
			if (v === lo) return m;
			if (v < lo) a = m + 1;
			else b = m - 1;
		}
		return -1;
	}
	entry(s, i) {
		if (i < 0) return null;
		const c0 = s.cols[0][i];
		const c1 = s.cols[1][i];
		const style = s.cols[2][i];
		const fam = c0 & 31;
		const taken = c0 > 127;
		if (fam === NONE5) return {
			fam: -1,
			fam2: -1,
			share: 0,
			style: -1,
			lang: tables_default.languages[s.cols[3][i]] ?? "",
			sure: 1,
			taken
		};
		const fam2 = c1 & 31;
		return {
			fam,
			fam2: fam2 === NONE5 ? -1 : fam2,
			share: .5 + (c1 >> 5) / 14,
			style: style === NONE8 ? -1 : style,
			lang: tables_default.languages[s.cols[3][i]] ?? "",
			sure: Math.max(1, c0 >> 5 & 3),
			taken
		};
	}
	/** By Spotify artist ID. fam -1 means only the language is known. */
	artist(id) {
		return id ? this.entry(this.artists, this.find(this.artists, id)) : null;
	}
	/** By nameKey(artist name), for artists Spotify IDs don't reach and for songs from files. */
	name(key) {
		return key ? this.entry(this.names, this.find(this.names, key)) : null;
	}
	/** Albums and singles in another genre than their artist's usual one. */
	album(artistKey, title) {
		if (!artistKey || !title) return null;
		const i = this.find(this.albums, `${artistKey}\n${title}`);
		if (i < 0) return null;
		const style = this.albums.cols[1][i];
		return {
			fam: this.albums.cols[0][i],
			style: style === NONE8 ? -1 : style
		};
	}
};
// src/core/errors.ts
var AppError = class extends Error {
	code;
	retryAt;
	constructor(code, message, retryAt) {
		super(message);
		this.code = code;
		this.retryAt = retryAt;
		this.name = "AppError";
	}
};
function toAppError(e) {
	if (e instanceof AppError) return e;
	if (e instanceof DOMException && e.name === "AbortError") return new AppError("CANCELLED", "Stopped.");
	return new AppError("UNKNOWN", e instanceof Error ? e.message : String(e));
}
function waitText(ms) {
	const min = Math.ceil(ms / 6e4);
	if (min <= 1) return "about a minute";
	if (min < 90) return `about ${min} minutes`;
	const h = Math.round(min / 60);
	return h < 36 ? `about ${h} hours` : `about ${Math.round(h / 24)} days`;
}
// src/core/storage.ts
async function load(key) {
	return (await chrome.storage.local.get(key))[key];
}
async function save(key, value) {
	await chrome.storage.local.set({ [key]: value });
}
async function remove(...keys) {
	await chrome.storage.local.remove(keys);
}
/** Disconnecting erases everything Playlistr knows about the account, straight away. */
async function eraseAll() {
	await chrome.storage.local.clear();
	await chrome.storage.session?.clear?.();
}
function onChange(key, fn) {
	const listener = (changes, area) => {
		if (area === "local" && key in changes) fn(changes[key].newValue);
	};
	chrome.storage.onChanged.addListener(listener);
	return () => chrome.storage.onChanged.removeListener(listener);
}
// src/core/auth.ts
/** Spotify sign-in with PKCE through the browser's own sign-in window. No server and no secret are involved. */
var AUTHORIZE = "https://accounts.spotify.com/authorize";
var TOKEN = "https://accounts.spotify.com/api/token";
var b64url = (b) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
var random = (n) => b64url(crypto.getRandomValues(new Uint8Array(n)));
/** The access token lives in memory-only session storage; only the refresh token is written to disk. */
async function readAccess() {
	return (await chrome.storage.session.get("access")).access;
}
async function keep(t, previous) {
	await chrome.storage.session.set({ access: {
		token: t.access_token,
		expiresAt: Date.now() + t.expires_in * 1e3
	} });
	const refresh = t.refresh_token ?? previous?.token;
	if (!refresh) throw new AppError("SIGN_IN_FAILED", "Spotify did not finish the sign-in. Try connecting again.");
	await save("auth.refresh", {
		token: refresh,
		scopes: t.scope ? t.scope.split(" ") : previous?.scopes ?? [],
		since: previous?.since ?? Date.now()
	});
	return t.access_token;
}
async function tokenRequest(params) {
	let res;
	try {
		res = await fetch(TOKEN, {
			method: "POST",
			body: new URLSearchParams({
				client_id: CLIENT_ID,
				...params
			})
		});
	} catch {
		throw new AppError("OFFLINE", "Couldn't reach Spotify. Check your internet connection.");
	}
	if (res.ok) return await res.json();
	if ((await res.json().catch(() => ({}))).error === "invalid_grant") throw new AppError("SIGNED_OUT", "Your Spotify sign-in ran out. Connect again to carry on.");
	if (res.status >= 500 || res.status === 429) throw new AppError("SPOTIFY_DOWN", "Spotify is not answering right now. Try again in a minute.");
	throw new AppError("SIGN_IN_FAILED", "Spotify turned the sign-in down. Try connecting again.");
}
async function signIn(scopes) {
	const verifier = random(64);
	const challenge = b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
	const state = random(16);
	const redirect = chrome.identity.getRedirectURL();
	const url = `${AUTHORIZE}?${new URLSearchParams({
		client_id: CLIENT_ID,
		response_type: "code",
		redirect_uri: redirect,
		code_challenge_method: "S256",
		code_challenge: challenge,
		state,
		scope: scopes.join(" ")
	})}`;
	let back;
	try {
		back = await chrome.identity.launchWebAuthFlow({
			url,
			interactive: true
		});
	} catch (e) {
		const m = e instanceof Error ? e.message : String(e);
		if (/did not approve|cancel|closed/i.test(m)) throw new AppError("SIGN_IN_CANCELLED", "The Spotify window closed before you finished.");
		throw new AppError("SIGN_IN_FAILED", "The Spotify sign-in page couldn't open. Try again.");
	}
	const q = new URL(back ?? redirect).searchParams;
	if (q.get("error") === "access_denied") throw new AppError("SIGN_IN_CANCELLED", "You pressed Cancel on the Spotify page.");
	const code = q.get("code");
	if (!code || q.get("state") !== state) throw new AppError("SIGN_IN_FAILED", "Spotify sent back something unexpected. Try connecting again.");
	await keep(await tokenRequest({
		grant_type: "authorization_code",
		code,
		redirect_uri: redirect,
		code_verifier: verifier
	}));
}
/**
* A valid access token. Spotify replaces the refresh token on every use, so the page and the background worker must
* never refresh at the same time: a lock makes the second one wait and pick up what the first one stored.
*/
async function accessToken(rejected) {
	const usable = (a) => a && a.token !== rejected && a.expiresAt - Date.now() > 6e4 ? a.token : void 0;
	const now = usable(await readAccess());
	if (now) return now;
	return navigator.locks.request("playlistr-token", async () => {
		const other = usable(await readAccess());
		if (other) return other;
		const stored = await load("auth.refresh");
		if (!stored) throw new AppError("SIGNED_OUT", "Connect Spotify to carry on.");
		try {
			return await keep(await tokenRequest({
				grant_type: "refresh_token",
				refresh_token: stored.token
			}), stored);
		} catch (e) {
			if (e instanceof AppError && e.code === "SIGNED_OUT") {
				await remove("auth.refresh");
				await chrome.storage.session.remove("access");
			}
			throw e;
		}
	});
}
async function isSignedIn() {
	return !!await load("auth.refresh");
}
async function hasScopes(scopes) {
	const got = (await load("auth.refresh"))?.scopes ?? [];
	return scopes.every((s) => got.includes(s));
}
// src/core/limiter.ts
var sleep = (ms, signal) => new Promise((resolve, reject) => {
	if (signal?.aborted) return reject(new AppError("CANCELLED", "Stopped."));
	const t = setTimeout(() => {
		signal?.removeEventListener("abort", stop);
		resolve();
	}, ms);
	const stop = () => {
		clearTimeout(t);
		reject(new AppError("CANCELLED", "Stopped."));
	};
	signal?.addEventListener("abort", stop, { once: true });
});
/** At most `slots` requests at once, spaced out, and everyone waits together when Spotify asks for a pause. */
var Limiter = class {
	slots;
	gapMs;
	active = 0;
	queue = [];
	nextAt = 0;
	pausedUntil = 0;
	constructor(slots, gapMs) {
		this.slots = slots;
		this.gapMs = gapMs;
	}
	pause(ms) {
		this.pausedUntil = Math.max(this.pausedUntil, Date.now() + ms);
	}
	async run(fn, signal) {
		if (this.active >= this.slots) await new Promise((r) => this.queue.push(r));
		this.active++;
		try {
			for (;;) {
				const now = Date.now();
				const wait = Math.max(this.nextAt, this.pausedUntil) - now;
				if (wait <= 0) break;
				await sleep(wait, signal);
			}
			if (signal?.aborted) throw new AppError("CANCELLED", "Stopped.");
			this.nextAt = Date.now() + this.gapMs;
			return await fn();
		} finally {
			this.active--;
			this.queue.shift()?.();
		}
	}
};
// src/core/spotify.ts
/**
* The Spotify Web API client. Follows Spotify's guidance for both limits: a rate limit (429) waits for Retry-After and
* tries again a few times; a quota limit (429 with reason QUOTA_EXCEEDED) stops everything and says when to come back.
*/
var API = "https://api.spotify.com/v1";
var MAX_WAIT = 12e4;
var SpotifyClient = class {
	limiter;
	getToken;
	constructor(limiter = new Limiter(5, 60), getToken = accessToken) {
		this.limiter = limiter;
		this.getToken = getToken;
	}
	async call(path, o = {}) {
		const url = new URL(API + path);
		for (const [k, v] of Object.entries(o.query ?? {})) if (v !== void 0) url.searchParams.set(k, String(v));
		await this.checkQuota();
		let rejected;
		for (let attempt = 0;; attempt++) {
			const token = await this.getToken(rejected);
			let res;
			try {
				res = await this.limiter.run(() => fetch(url, {
					method: o.method ?? "GET",
					headers: {
						Authorization: `Bearer ${token}`,
						...o.body !== void 0 ? { "Content-Type": "application/json" } : {}
					},
					...o.body !== void 0 ? { body: JSON.stringify(o.body) } : {},
					...o.signal ? { signal: o.signal } : {}
				}), o.signal);
			} catch (e) {
				if (e instanceof AppError) throw e;
				if (o.signal?.aborted) throw new AppError("CANCELLED", "Stopped.");
				if (attempt >= 3 || o.once) throw new AppError("OFFLINE", "Couldn't reach Spotify. Check your internet connection.");
				await sleep(600 * 2 ** attempt, o.signal);
				continue;
			}
			if (res.ok) {
				const text = await res.text();
				return text ? JSON.parse(text) : void 0;
			}
			const body = await res.json().catch(() => ({}));
			const reason = body.error?.reason ?? "";
			const message = body.error?.message ?? "";
			if (res.status === 401 && !rejected) {
				rejected = token;
				continue;
			}
			if (res.status === 429) {
				const wait = Math.max(1, Number(res.headers.get("Retry-After")) || 2 ** attempt) * 1e3;
				if (reason === "QUOTA_EXCEEDED") throw await this.quota(wait);
				if (wait > MAX_WAIT || attempt >= 5) throw new AppError("RATE_LIMITED", `Spotify asked Playlistr to slow down. Try again in ${waitText(wait)}.`, Date.now() + wait);
				this.limiter.pause(wait);
				continue;
			}
			if (res.status >= 500) {
				if (attempt >= 3 || o.once) throw new AppError("SPOTIFY_DOWN", "Spotify is not answering right now. Try again in a minute.");
				await sleep(800 * 2 ** attempt, o.signal);
				continue;
			}
			throw failure(res.status, message);
		}
	}
	/** Every page of a list, fetched side by side once the first page says how long it is. */
	async all(path, o) {
		const pick = o.pick ?? ((b) => b);
		const get = async (offset) => pick(await this.call(path, {
			...o,
			query: {
				...o.query,
				limit: o.limit,
				offset
			}
		}));
		const first = await get(0);
		const pages = [first.items];
		let done = first.items.length;
		o.onProgress?.(done, first.total);
		const offsets = [];
		for (let at = o.limit; at < first.total; at += o.limit) offsets.push(at);
		await Promise.all(offsets.map(async (offset, i) => {
			const page = await get(offset);
			pages[i + 1] = page.items;
			done += page.items.length;
			o.onProgress?.(Math.min(done, first.total), first.total);
		}));
		return pages.flat();
	}
	async checkQuota() {
		const until = await load("api.blockedUntil");
		if (!until) return;
		if (until > Date.now()) throw new AppError("QUOTA", `Spotify has paused Playlistr for a while. Try again in ${waitText(until - Date.now())}.`, until);
		await remove("api.blockedUntil");
	}
	async quota(wait) {
		const until = Date.now() + wait;
		await save("api.blockedUntil", until);
		return new AppError("QUOTA", `Spotify has paused Playlistr for a while. Try again in ${waitText(wait)}.`, until);
	}
};
function failure(status, message) {
	if (status === 401) return new AppError("SIGNED_OUT", "Your Spotify sign-in ran out. Connect again to carry on.");
	if (status === 403) {
		if (/scope/i.test(message)) return new AppError("MISSING_SCOPE", "Playlistr needs one more permission from Spotify for this.");
		if (/registered|allowlist|developer dashboard|not have access to this app/i.test(message)) return new AppError("NOT_INVITED", "Spotify hasn't opened Playlistr to your account yet.");
		return new AppError("FORBIDDEN", message || "Spotify does not allow that.");
	}
	if (status === 404) return new AppError("NOT_FOUND", "Spotify can't find that.");
	return new AppError("UNKNOWN", message || `Spotify answered with an error (${status}).`);
}
// src/engine/kin.ts
/** How close two broad genres are, 0-1. Used to merge playlists that are too small and to place songs with no home. */
var FAMILIES = tables_default.families;
var STYLES = tables_default.styles;
var FAM = Object.fromEntries(FAMILIES.map((f, i) => [f.id, i]));
var TABLE = {
	pop: {
		kpop: .4,
		jpop: .4,
		cpop: .4,
		elec: .35,
		rnb: .35,
		alt: .3,
		rock: .3,
		desi: .3,
		mena: .3,
		world: .3,
		soul: .25,
		lat: .25,
		folk: .25,
		cty: .25,
		afr: .25,
		reg: .2,
		gosp: .2,
		xmas: .2,
		bra: .2,
		hip: .2,
		jazz: .15,
		ost: .15,
		kids: .15
	},
	hip: {
		rnb: .45,
		afr: .3,
		reg: .25,
		soul: .25,
		elec: .2,
		lat: .2,
		amb: .15
	},
	rnb: {
		soul: .6,
		afr: .25,
		jazz: .2,
		gosp: .2,
		amb: .1
	},
	soul: {
		jazz: .35,
		blue: .3,
		gosp: .25,
		elec: .15,
		reg: .15
	},
	rock: {
		alt: .7,
		metal: .55,
		punk: .55,
		blue: .35,
		cty: .25,
		folk: .25,
		jpop: .15
	},
	alt: {
		punk: .55,
		metal: .4,
		folk: .35,
		elec: .25,
		amb: .2
	},
	metal: {
		punk: .5,
		elec: .1
	},
	punk: { reg: .1 },
	elec: {
		amb: .5,
		afr: .15
	},
	amb: {
		clas: .4,
		ost: .35,
		jazz: .25,
		folk: .15
	},
	cty: {
		folk: .6,
		blue: .25,
		gosp: .15
	},
	folk: {
		world: .35,
		blue: .2,
		gosp: .15
	},
	jazz: {
		blue: .5,
		clas: .3,
		bra: .25,
		lat: .2,
		ost: .15,
		xmas: .1
	},
	blue: { gosp: .15 },
	clas: {
		ost: .55,
		world: .1,
		xmas: .1
	},
	ost: {
		kids: .2,
		jpop: .15
	},
	lat: {
		bra: .4,
		reg: .25,
		world: .2,
		afr: .15
	},
	bra: { world: .2 },
	reg: { afr: .3 },
	afr: { world: .25 },
	kpop: {
		jpop: .5,
		cpop: .5
	},
	jpop: { cpop: .5 },
	desi: {
		mena: .35,
		world: .3
	},
	mena: { world: .4 },
	kids: { talk: .15 }
};
var KIN = FAMILIES.map((a, i) => FAMILIES.map((b, j) => i === j ? 1 : TABLE[a.id]?.[b.id] ?? TABLE[b.id]?.[a.id] ?? .05));
var kin = (a, b) => a < 0 || b < 0 ? 0 : KIN[a][b];
/** Close enough to share a playlist when one of them is too small to stand alone. */
var SIBLINGS = .5;
// src/engine/language.ts
/** The language a song is sung in. The atlas knows it for listed artists; writing systems settle most of the rest. */
var NAMES = {
	en: "English",
	es: "Spanish",
	pt: "Portuguese",
	fr: "French",
	de: "German",
	it: "Italian",
	el: "Greek",
	tr: "Turkish",
	ru: "Russian",
	uk: "Ukrainian",
	pl: "Polish",
	cs: "Czech",
	sk: "Slovak",
	hu: "Hungarian",
	ro: "Romanian",
	bg: "Bulgarian",
	sr: "Serbian",
	hr: "Croatian",
	bs: "Bosnian",
	sl: "Slovenian",
	mk: "Macedonian",
	sq: "Albanian",
	nl: "Dutch",
	sv: "Swedish",
	da: "Danish",
	no: "Norwegian",
	nb: "Norwegian",
	nn: "Norwegian",
	fi: "Finnish",
	is: "Icelandic",
	et: "Estonian",
	lv: "Latvian",
	lt: "Lithuanian",
	ja: "Japanese",
	ko: "Korean",
	zh: "Chinese",
	vi: "Vietnamese",
	th: "Thai",
	id: "Indonesian",
	ms: "Malay",
	tl: "Filipino",
	hi: "Hindi",
	pa: "Punjabi",
	ta: "Tamil",
	te: "Telugu",
	ml: "Malayalam",
	kn: "Kannada",
	mr: "Marathi",
	gu: "Gujarati",
	bn: "Bengali",
	ur: "Urdu",
	ne: "Nepali",
	si: "Sinhala",
	ar: "Arabic",
	fa: "Persian",
	he: "Hebrew",
	ku: "Kurdish",
	az: "Azerbaijani",
	hy: "Armenian",
	ka: "Georgian",
	ca: "Catalan",
	gl: "Galician",
	eu: "Basque",
	ga: "Irish",
	cy: "Welsh",
	gd: "Gaelic",
	br: "Breton",
	la: "Latin",
	yi: "Yiddish",
	af: "Afrikaans",
	zu: "Zulu",
	xh: "Xhosa",
	sw: "Swahili",
	yo: "Yoruba",
	ha: "Hausa",
	ig: "Igbo",
	am: "Amharic",
	so: "Somali",
	mn: "Mongolian",
	kk: "Kazakh",
	uz: "Uzbek",
	be: "Belarusian",
	mt: "Maltese",
	lb: "Luxembourgish",
	ht: "Haitian",
	km: "Khmer",
	lo: "Lao",
	my: "Burmese",
	jv: "Javanese",
	su: "Sundanese",
	fo: "Faroese",
	mi: "Maori",
	haw: "Hawaiian"
};
var languageName = (code) => NAMES[code] ?? "";
/** Genres never split by language: mostly no words, or the language says nothing about where a song belongs. */
var WORDLESS = /* @__PURE__ */ new Set([
	"clas",
	"ost",
	"amb",
	"jazz",
	"elec",
	"talk",
	"kids",
	"xmas",
	"afr"
]);
/** Genres named after their language once most of it is one: "Greek", "French", "Turkish" instead of World or Middle Eastern. */
var NAMED_BY_LANGUAGE = /* @__PURE__ */ new Set(["world", "mena"]);
/** A genre that already means a language: Latin is never split into "Spanish Latin". */
var HOME = {
	lat: ["es"],
	bra: ["pt"],
	kpop: ["ko"],
	jpop: ["ja"],
	cpop: ["zh"],
	desi: [
		"hi",
		"pa",
		"ur",
		"ta",
		"te",
		"bn",
		"ml",
		"kn",
		"mr",
		"gu"
	]
};
var SCRIPTS = [
	[/\p{Script=Hiragana}|\p{Script=Katakana}/u, "ja"],
	[/\p{Script=Hangul}/u, "ko"],
	[/\p{Script=Greek}/u, "el"],
	[/\p{Script=Hebrew}/u, "he"],
	[/\p{Script=Thai}/u, "th"],
	[/\p{Script=Gurmukhi}/u, "pa"],
	[/\p{Script=Tamil}/u, "ta"],
	[/\p{Script=Telugu}/u, "te"],
	[/\p{Script=Bengali}/u, "bn"],
	[/\p{Script=Malayalam}/u, "ml"],
	[/\p{Script=Kannada}/u, "kn"],
	[/\p{Script=Gujarati}/u, "gu"],
	[/\p{Script=Devanagari}/u, "hi"],
	[/\p{Script=Armenian}/u, "hy"],
	[/\p{Script=Georgian}/u, "ka"],
	[/\p{Script=Ethiopic}/u, "am"],
	[/\p{Script=Khmer}/u, "km"],
	[/\p{Script=Lao}/u, "lo"],
	[/\p{Script=Myanmar}/u, "my"],
	[/\p{Script=Sinhala}/u, "si"]
];
/** The language a piece of text is written in, when its alphabet gives it away. */
function scriptLanguage(text) {
	for (const [re, code] of SCRIPTS) {
		const m = text.match(new RegExp(re.source, "gu"));
		if (m && m.length >= 2) return code;
	}
	const cyr = text.match(/\p{Script=Cyrillic}/gu);
	if (cyr && cyr.length >= 2) {
		if (/[іїєґ]/i.test(text)) return "uk";
		if (/[ђћљњџј]/i.test(text)) return /[ѓќѕ]/i.test(text) ? "mk" : "sr";
		if (/ў/i.test(text)) return "be";
		if (/ъ(?![еёюя])/i.test(text) && !/[ыэё]/i.test(text)) return "bg";
		return "ru";
	}
	const ar = text.match(/\p{Script=Arabic}/gu);
	if (ar && ar.length >= 2) return /[ٹڈڑےں]/.test(text) ? "ur" : /[پچژگ]/.test(text) ? "fa" : "ar";
	const han = text.match(/\p{Script=Han}/gu);
	return han && han.length >= 1 ? "zh" : "";
}
// src/engine/classify.ts
var GUEST = .35;
var CHRISTMAS = /\b(?:christmas\w*|x-?mas|santa claus|santa baby|santa's|santa tell me|(?:hey|dear|cool|secret|little|here comes|run,? run) santa|jingle bells?|sleigh ride|silent night|stille nacht|let it snow|winter wonderland|white christmas|carol of the bells|a-?caroling|o holy night|joy to the world|hark!? the herald|o come,? all ye|god rest ye|away in a manger|we three kings|good king wenceslas|ding dong merrily|(?:the )?twelve days of|auld lang syne|baby,? it's cold outside|most wonderful time of the year|look a lot like|(?:feliz )?navidad|(?:first|papa|joyeux|petit papa) no[eë]l|noël|deck the halls?|red-?nosed reindeer|frosty the snowman|little drummer boy|holly jolly|mistletoe|weihnacht\w*|o tannenbaum|jul(?:en|tid|sång\w*)|buon natale|bianco natale)\b|χριστο[υύ]γενν|κ[αά]λαντα|рождеств|новогод|новый год|クリスマス|크리스마스|圣诞|聖誕/iu;
var CLASSICAL = /\b(?:op\.? ?\d+|bwv ?\d+|k(?:v|\.) ?\d{2,}|hwv ?\d+|rv ?\d+|(?:symphony|concerto|sonata|quartet|prelude|étude|etude|nocturne|suite|partita|fugue|requiem|mazurka|impromptu)\b.*\b(?:no\.? ?\d+|in [a-g](?:[- ](?:sharp|flat))? (?:major|minor))|(?:allegro|adagio|andante|presto|larghetto|allegretto)\b)/i;
var SCREEN = /\b(?:original (?:motion picture|game|television|series|broadway|score)|soundtrack|film score|o\.?s\.?t\.?|music from the)\b/i;
var CHILL = /\b(?:lo-?fi|chillhop|sleep sounds|rain sounds|white noise|meditation|binaural)\b/i;
var CLUB = /\b(?:techno|house|trance|dnb|drum ?(?:&|and|n) ?bass|dubstep|hardstyle|phonk|rave|club|extended|festival) (?:mix|remix|edit|version)\b/i;
var UNKNOWN = {
	fam: -1,
	fam2: -1,
	share: 0,
	style: -1,
	lang: "",
	sure: 0,
	why: "none"
};
function lookUp(atlas, id, name) {
	const own = atlas.artist(id);
	if (own && own.fam >= 0) return {
		e: own,
		byId: true
	};
	const named = atlas.name(nameKey(name));
	if (named && named.fam >= 0) {
		const e = id && named.taken ? {
			...named,
			sure: 1
		} : named;
		return {
			e: own?.lang && !e.lang ? {
				...e,
				lang: own.lang
			} : e,
			byId: false
		};
	}
	return own ? {
		e: own,
		byId: true
	} : null;
}
function classifyTrack(atlas, t) {
	const hits = t.artists.slice(0, 5).map((a) => lookUp(atlas, a.id, a.name));
	const lead = hits[0] ?? null;
	const lang = languageOf(t, hits);
	const album = titleKey(t.album.name);
	const artist = nameKey(t.artists[0]?.name ?? "");
	const short = t.album.name.includes(":") ? titleKey(t.album.name.split(":")[0]) : "";
	const special = atlas.album(artist, album) ?? atlas.album(artist, short) ?? atlas.album(artist, titleKey(t.name));
	const christmas = CHRISTMAS.test(t.name) || CHRISTMAS.test(t.album.name);
	if (special && !(christmas && special.fam !== FAM["xmas"])) return {
		fam: special.fam,
		fam2: lead && lead.e.fam !== special.fam ? lead.e.fam : -1,
		share: .75,
		style: special.style,
		lang,
		sure: 3,
		why: "album"
	};
	const g = fromArtists(hits);
	if (christmas) return {
		fam: FAM["xmas"],
		fam2: g?.fam ?? FAM["pop"],
		share: .6,
		style: -1,
		lang,
		sure: 3,
		why: "title"
	};
	if (g) return {
		...g,
		lang
	};
	const text = `${t.name} ${t.album.name}`;
	const byTitle = (id, sure) => ({
		fam: FAM[id],
		fam2: -1,
		share: .6,
		style: -1,
		lang,
		sure,
		why: "title"
	});
	if (CLASSICAL.test(t.name)) return byTitle("clas", 2);
	if (SCREEN.test(t.album.name)) return byTitle("ost", 2);
	if (CHILL.test(text)) return byTitle("amb", 1);
	if (CLUB.test(text)) return byTitle("elec", 1);
	return {
		...UNKNOWN,
		lang
	};
}
function fromArtists(hits) {
	const score = /* @__PURE__ */ new Map();
	const add = (f, v) => f >= 0 && score.set(f, (score.get(f) ?? 0) + v);
	hits.forEach((h, i) => {
		if (!h || h.e.fam < 0) return;
		const w = (i === 0 ? 1 : GUEST / Math.sqrt(i)) * (h.e.sure === 1 ? .6 : 1);
		add(h.e.fam, w * h.e.share);
		if (h.e.fam2 >= 0) add(h.e.fam2, w * (1 - h.e.share) * .8);
	});
	if (!score.size) return null;
	const total = [...score.values()].reduce((a, b) => a + b, 0);
	const [first, second] = [...score].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
	const lead = hits[0]?.e.fam !== void 0 && hits[0].e.fam >= 0 ? hits[0] : null;
	const from = lead?.e.fam === first[0] ? lead : hits.find((h) => h?.e.fam === first[0]) ?? null;
	const agreeing = hits.filter((h) => h?.e.fam === first[0]).length;
	const share = Math.min(1, first[1] / total);
	let sure;
	if (lead) sure = lead.e.fam === first[0] ? lead.e.sure : 2;
	else sure = agreeing > 1 ? 2 : 1;
	return {
		fam: first[0],
		fam2: second?.[0] ?? -1,
		share,
		style: from?.e.style ?? -1,
		sure,
		why: !lead ? "guest" : !lead.byId ? "name" : lead.e.sure === 1 ? "heard" : "artist"
	};
}
function languageOf(t, hits) {
	const leadLang = hits[0]?.e.lang ?? "";
	const written = scriptLanguage(t.name) || scriptLanguage(t.album.name);
	if (written) {
		if (written === "zh" && (leadLang === "ja" || leadLang === "ko")) return leadLang;
		return written;
	}
	return leadLang || scriptLanguage(t.artists[0]?.name ?? "") || (hits.slice(1).find((h) => h?.e.lang && h.e.lang !== "en")?.e.lang ?? "");
}
/**
* Artists no source knows: borrow the genre of what surrounds them in the person's own library, when most of an
* unknown artist's album-mates and song partners agree.
*/
function classify(atlas, tracks) {
	const songs = tracks.map((track) => ({
		track,
		genre: classifyTrack(atlas, track)
	}));
	const partners = /* @__PURE__ */ new Map();
	const note = (who, fam, v) => {
		const m = partners.get(who) ?? partners.set(who, /* @__PURE__ */ new Map()).get(who);
		m.set(fam, (m.get(fam) ?? 0) + v);
	};
	for (const s of songs) {
		if (s.genre.fam < 0 || s.genre.why === "title") continue;
		for (const a of s.track.artists) note(a.id || a.name, s.genre.fam, 1);
	}
	for (const s of songs) {
		if (s.genre.fam >= 0) continue;
		const votes = /* @__PURE__ */ new Map();
		for (const a of s.track.artists) for (const [f, v] of partners.get(a.id || a.name) ?? []) votes.set(f, (votes.get(f) ?? 0) + v);
		const top = [...votes].sort((a, b) => b[1] - a[1])[0];
		if (top) s.genre = {
			...s.genre,
			fam: top[0],
			share: .5,
			sure: 1,
			why: "library"
		};
	}
	return songs;
}
// src/engine/plan.ts
/** Fewest songs worth a playlist: about 2.5% of the library, between 8 and 30, less for short lists. */
function minSize(n) {
	if (n < 80) return Math.max(3, Math.round(n * .1));
	return Math.min(30, Math.max(8, Math.round(n * .025)));
}
/** Most playlists to make without being asked: 10, plus one per 500 songs, at most 16. */
function maxPlaylists(n) {
	return Math.min(16, 10 + Math.floor(n / 500));
}
/** A song that suits a playlist less than this is there as a guess, and gets marked. */
var GUESS = .5;
/** Siblings need more songs to stand apart than strangers do: 1.5 playlists' worth for Metal and Punk, 2 for Rock and Alternative. */
var standApart = (kinship) => 1.5 + (kinship - SIBLINGS) * 2.5;
var famOf = (s) => s.genre.fam;
function parts(n) {
	const c = counts(n);
	const total = c.reduce((t, [, v]) => t + v, 0);
	return total ? c.map(([f, v]) => [f, Math.min(1, 2 * v / total)]) : [...n.fams].map((f) => [f, 1]);
}
/** How well a song suits a playlist, from its lead genre and its runner-up. */
function affinity(g, of) {
	let best = 0;
	for (const [f, weight] of of) {
		const lead = kin(g.fam, f);
		const second = g.fam2 >= 0 ? kin(g.fam2, f) * (.35 + .6 * Math.min(1, (1 - g.share) * 1.6)) : 0;
		best = Math.max(best, weight * Math.max(lead, second));
	}
	return best;
}
/** The playlist that suits these songs best and how well it does, 0 to 1. Songs of one artist are asked about together. */
function bestHome(group, nodes, of) {
	let node = nodes[0];
	let score = -1;
	let fit = 0;
	const known = group.some((s) => s.genre.fam >= 0);
	for (const n of nodes) {
		if (n.lang && group.some((s) => s.genre.lang !== n.lang)) continue;
		const suits = group.reduce((sum, s) => sum + affinity(s.genre, of.get(n)), 0) / group.length + (n.lang ? .25 : 0);
		const v = suits + n.songs.length / 1e6 * (known ? 1 : 1e3);
		if (v > score) {
			score = v;
			node = n;
			fit = suits;
		}
	}
	return {
		node,
		fit
	};
}
function byArtist(songs) {
	const m = /* @__PURE__ */ new Map();
	for (const s of songs) {
		const who = s.track.artists[0]?.id || s.track.artists[0]?.name || s.track.id;
		(m.get(who) ?? m.set(who, []).get(who)).push(s);
	}
	return [...m.values()];
}
function byGenre(songs) {
	const nodes = /* @__PURE__ */ new Map();
	for (const s of songs) {
		const f = famOf(s);
		if (f < 0) continue;
		(nodes.get(f) ?? nodes.set(f, {
			fams: /* @__PURE__ */ new Set([f]),
			songs: []
		}).get(f)).songs.push(s);
	}
	return [...nodes.values()].sort(bySize);
}
var bySize = (a, b) => b.songs.length - a.songs.length || Math.min(...a.fams) - Math.min(...b.fams);
/** Closeness of two playlists: how near their biggest genres are, so a merged Rock & Metal still counts as rock. */
function nodeKin(a, b) {
	return kin(lead(a), lead(b));
}
function lead(n) {
	return counts(n)[0]?.[0] ?? [...n.fams][0];
}
function counts(n) {
	const m = /* @__PURE__ */ new Map();
	for (const s of n.songs) if (n.fams.has(famOf(s))) m.set(famOf(s), (m.get(famOf(s)) ?? 0) + 1);
	return [...m].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
}
function merge(into, from) {
	into.songs.push(...from.songs);
	for (const f of from.fams) into.fams.add(f);
}
function drop(nodes, n) {
	nodes.splice(nodes.indexOf(n), 1);
}
function makePlan(songs, opts) {
	if (!songs.length) return {
		playlists: [],
		leftOut: [],
		unsure: []
	};
	const n = songs.length;
	const exact = opts.count;
	const min = exact ? Math.max(2, Math.round(minSize(n) / 3)) : minSize(n);
	const cap = exact ?? maxPlaylists(n);
	const nodes = byGenre(songs);
	const homeless = songs.filter((s) => famOf(s) < 0);
	for (;;) {
		let found = null;
		for (const x of [...nodes].reverse()) {
			if (x.odd) continue;
			const sibling = nodes.filter((y) => y !== x && nodeKin(y, x) >= .5).sort((a, b) => nodeKin(b, x) - nodeKin(a, x) || bySize(a, b))[0];
			const bar = !sibling || exact || bySize(sibling, x) > 0 ? min : min * standApart(nodeKin(sibling, x));
			if (x.songs.length < bar) {
				found = {
					node: x,
					into: sibling ?? null
				};
				break;
			}
		}
		if (!found || nodes.length === 1) break;
		if (!found.into && !exact && found.node.songs.length >= Math.max(4, min / 3) && isStranger(found.node, nodes)) {
			found.node.odd = true;
			continue;
		}
		drop(nodes, found.node);
		if (found.into) merge(found.into, found.node);
		else homeless.push(...found.node.songs);
		nodes.sort(bySize);
	}
	while (nodes.length > cap) {
		const pair = closestPair(nodes, exact ? 0 : SIBLINGS);
		const small = pair?.[1] ?? nodes[nodes.length - 1];
		drop(nodes, small);
		if (pair && (nodeKin(pair[0], small) >= .5 || small.songs.length >= minSize(n))) merge(pair[0], small);
		else homeless.push(...small.songs);
		nodes.sort(bySize);
	}
	if (!nodes.length) nodes.push({
		fams: /* @__PURE__ */ new Set(),
		songs: []
	});
	const unsure = /* @__PURE__ */ new Set();
	if (opts.languages) splitLanguages(nodes, min, cap);
	if (exact) splitToCount(nodes, exact);
	const open = nodes.filter((x) => x.style === void 0);
	const made = new Map(open.map((x) => [x, parts(x)]));
	for (const group of byArtist(homeless)) {
		const { node, fit } = bestHome(group, open, made);
		node.songs.push(...group);
		if (fit < GUESS) for (const s of group) unsure.add(s.track.id);
	}
	for (const s of songs) if (s.genre.sure <= 1) unsure.add(s.track.id);
	return {
		playlists: finish(nodes, songs),
		leftOut: [],
		unsure: [...unsure]
	};
}
/** Whether these songs would only be guesses in every other playlist. */
function isStranger(n, nodes) {
	const others = nodes.filter((x) => x !== n);
	const of = new Map(others.map((x) => [x, parts(x)]));
	return n.songs.reduce((sum, s) => sum + bestHome([s], others, of).fit, 0) / n.songs.length < GUESS;
}
/** The two playlists that lose least by sharing: few songs in the smaller one, and close genres. */
function closestPair(nodes, floor) {
	let best = null;
	let least = 1e400;
	for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
		const a = nodes[i];
		const b = nodes[j];
		const k = nodeKin(a, b);
		const loss = (1 - k) * b.songs.length;
		if (k >= floor && loss < least) {
			least = loss;
			best = [a, b];
		}
	}
	return best;
}
function languageGroups(n) {
	const groups = /* @__PURE__ */ new Map();
	for (const s of n.songs) {
		const l = s.genre.lang;
		if (!l || l === "en" || !languageName(l)) continue;
		const fam = FAMILIES[famOf(s)]?.id ?? "";
		if (WORDLESS.has(fam) || HOME[fam]?.includes(l)) continue;
		(groups.get(l) ?? groups.set(l, []).get(l)).push(s);
	}
	return [...groups].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
}
/** World music is really many languages, so there the split needs nothing left behind. */
var wholeAllowed = (n) => n.fams.size === 1 && NAMED_BY_LANGUAGE.has(FAMILIES[lead(n)]?.id ?? "");
function splitLanguages(nodes, min, cap) {
	const options = [];
	for (const node of nodes) for (const [lang, songs] of languageGroups(node)) if (songs.length >= min) options.push({
		node,
		lang,
		songs
	});
	options.sort((a, b) => b.songs.length - a.songs.length);
	for (const o of options) {
		if (o.node.songs.length - o.songs.length < min) {
			if (o.songs.length >= .85 * o.node.songs.length || wholeAllowed(o.node)) o.node.lang = o.lang;
			continue;
		}
		if (nodes.length >= cap) break;
		take(nodes, o.node, o.songs, { lang: o.lang });
	}
	nodes.sort(bySize);
}
function take(nodes, from, songs, extra) {
	const gone = new Set(songs);
	from.songs = from.songs.filter((s) => !gone.has(s));
	const fams = new Set(songs.map(famOf).filter((f) => f >= 0));
	nodes.push({
		fams,
		songs,
		...from.lang ? { lang: from.lang } : {},
		...extra
	});
}
/** More playlists than genres: undo a merge, else pull out the biggest clear sub-genre or language. */
function splitToCount(nodes, k) {
	while (nodes.length < k) {
		let best = null;
		const offer = (node, songs, extra, bonus) => {
			const small = Math.min(songs.length, node.songs.length - songs.length);
			if (small < 3) return;
			const score = small * bonus;
			if (!best || score > best.score) best = {
				node,
				songs,
				extra,
				score
			};
		};
		for (const node of nodes) {
			const c = counts(node);
			if (c.length > 1) for (const [f] of c.slice(1)) offer(node, node.songs.filter((s) => famOf(s) === f), {}, 2.5);
			if (!node.lang) for (const [lang, songs] of languageGroups(node)) offer(node, songs, { lang }, 1.6);
			if (node.style === void 0) for (const [style, songs] of styleGroups(node)) offer(node, songs, { style }, 1);
		}
		if (!best) break;
		const b = best;
		take(nodes, b.node, b.songs, b.extra);
		for (const f of [...b.node.fams]) if (!b.node.songs.some((s) => famOf(s) === f)) b.node.fams.delete(f);
		nodes.sort(bySize);
	}
}
function styleGroups(n) {
	const m = /* @__PURE__ */ new Map();
	for (const s of n.songs) if (s.genre.style >= 0) (m.get(s.genre.style) ?? m.set(s.genre.style, []).get(s.genre.style)).push(s);
	return [...m].sort((a, b) => b[1].length - a[1].length || a[0] - b[0]);
}
/** Its broad genres with the biggest first, and the language or sub-genre it was made for. */
var ruleOf = (n) => ({
	...n.fams.size ? { fams: [.../* @__PURE__ */ new Set([...counts(n).map(([f]) => f), ...n.fams])] } : {},
	...n.lang ? { langs: [n.lang] } : {},
	...n.style !== void 0 ? { styles: [n.style] } : {}
});
/** Genres that make up at least a sixth of a playlist are in its name, two at most. */
function nameFor(genres, rule) {
	const c = /* @__PURE__ */ new Map();
	for (const g of genres) if (g.fam >= 0 && (!rule.fams || rule.fams.includes(g.fam))) c.set(g.fam, (c.get(g.fam) ?? 0) + 1);
	const total = [...c.values()].reduce((a, b) => a + b, 0) || 1;
	const main = [...c].sort((a, b) => b[1] - a[1] || a[0] - b[0]).filter(([, v]) => v / total >= 1 / 6).map(([f]) => f);
	if (!main.length && rule.fams?.length) main.push(rule.fams[0]);
	const first = FAMILIES[main[0] ?? -1];
	const lang = rule.langs?.length === 1 ? languageName(rule.langs[0]) : "";
	if (rule.styles?.length === 1) {
		const style = STYLES[rule.styles[0]];
		return {
			name: lang ? `${lang} ${style}` : style,
			emoji: first?.emoji ?? "🎵"
		};
	}
	if (!first) return {
		name: lang || "Everything",
		emoji: "🎵"
	};
	if (NAMED_BY_LANGUAGE.has(first.id) && lang) return {
		name: lang,
		emoji: first.emoji
	};
	const second = FAMILIES[main[1] ?? -1];
	const short = (f) => f.name.replace(/ & .*$/, (m) => f.id === "rnb" ? m : "");
	const base = second && main.length <= 3 ? `${short(first)} & ${short(second)}` : first.name;
	return {
		name: lang ? `${lang} ${base}` : base,
		emoji: first.emoji
	};
}
function uniqueName(name, taken) {
	const used = new Set([...taken].map((t) => t.toLowerCase()));
	if (!used.has(name.toLowerCase())) return name;
	for (let i = 2;; i++) if (!used.has(`${name} ${i}`.toLowerCase())) return `${name} ${i}`;
}
function finish(nodes, songs) {
	const order = new Map(songs.map((s, i) => [s.track.id, i]));
	const names = [];
	return nodes.filter((n) => n.songs.length).sort(bySize).map((n, i) => {
		const rule = ruleOf(n);
		const { name, emoji } = nameFor(n.songs.map((s) => s.genre), rule);
		const unique = uniqueName(name, names);
		names.push(unique);
		return {
			key: `p${i + 1}`,
			name: unique,
			emoji,
			rules: [rule],
			songs: n.songs.map((s) => s.track.id).sort((a, b) => order.get(a) - order.get(b))
		};
	});
}
function fits(g, year, r) {
	return (!r.fams || r.fams.includes(g.fam)) && (!r.langs || r.langs.includes(g.lang)) && (!r.styles || r.styles.includes(g.style)) && (r.from === void 0 || year !== void 0 && year >= r.from) && (r.to === void 0 || year !== void 0 && year <= r.to);
}
var strictness = (r) => (r.styles ? 4 : 0) + (r.langs ? 2 : 0) + (r.from !== void 0 || r.to !== void 0 ? 2 : 0) + (r.fams ? 1 / (r.fams.length + 1) : 0);
/** Where one new song goes among existing playlists: your own rules, then the closest matching rule, then the best guess. */
function placeSong(s, playlists, artistRules) {
	for (const a of s.track.artists) {
		const key = artistRules[a.id || a.name];
		if (key && playlists.some((p) => p.key === key)) return {
			key,
			sure: true
		};
	}
	let best = null;
	let score = 0;
	for (const p of playlists) for (const r of p.rules) if ((r.fams || r.langs || r.styles) && fits(s.genre, s.track.album.year, r) && strictness(r) > score) {
		score = strictness(r);
		best = p.key;
	}
	if (best) return {
		key: best,
		sure: s.genre.sure >= 2
	};
	if (s.genre.fam < 0) return null;
	let near = null;
	let fit = .3;
	for (const p of playlists) for (const r of p.rules) {
		if (!r.fams || r.langs && !r.langs.includes(s.genre.lang) || r.styles) continue;
		const v = affinity(s.genre, r.fams.map((f, i) => [f, i ? .5 : 1]));
		if (v > fit) {
			fit = v;
			near = p.key;
		}
	}
	return near ? {
		key: near,
		sure: false
	} : null;
}
// src/library/collect.ts
/** Reading songs from Spotify. */
var smallImage = (images) => images?.length ? [...images].sort((a, b) => (a.width ?? 999) - (b.width ?? 999))[0].url : void 0;
function toTrack(row) {
	const t = row.item ?? row.track;
	if (!t?.id || t.is_local || row.is_local || t.type && t.type !== "track") return null;
	const year = Number(t.album?.release_date?.slice(0, 4));
	const img = smallImage(t.album?.images);
	return {
		id: t.id,
		uri: t.uri,
		name: t.name,
		artists: t.artists.filter((a) => a.name).map((a) => ({
			id: a.id ?? "",
			name: a.name
		})),
		album: {
			id: t.album?.id ?? "",
			name: t.album?.name ?? "",
			...year > 1e3 ? { year } : {},
			...img ? { img } : {}
		},
		ms: t.duration_ms,
		...row.added_at ? { added: row.added_at } : {},
		...t.explicit ? { explicit: true } : {}
	};
}
function gather(rows) {
	const seen = /* @__PURE__ */ new Set();
	const tracks = [];
	let skipped = 0;
	for (const row of rows) {
		const t = toTrack(row);
		if (!t) skipped++;
		else if (!seen.has(t.id)) {
			seen.add(t.id);
			tracks.push(t);
		}
	}
	return {
		tracks,
		skipped
	};
}
async function likedSongs(api, onProgress, signal) {
	return gather(await api.all("/me/tracks", {
		limit: 50,
		...onProgress ? { onProgress } : {},
		...signal ? { signal } : {}
	}));
}
/** Songs liked after `since`, newest first, reading only as many pages as needed. */
async function likedSince(api, since, known, signal) {
	const out = [];
	const skip = new Set(known);
	for (let offset = 0;; offset += 50) {
		const page = await api.call("/me/tracks", {
			query: {
				limit: 50,
				offset
			},
			...signal ? { signal } : {}
		});
		for (const row of page.items) {
			if ((row.added_at ?? "") < since) return out;
			const t = toTrack(row);
			if (t && !skip.has(t.id)) out.push(t);
		}
		if (!page.next || !page.items.length) return out;
	}
}
var ITEM_FIELDS = "total,next,items(added_at,is_local,item(type,id,uri,name,duration_ms,is_local,artists(id,name),album(id,name,release_date,images(url,width))))";
async function playlistSongs(api, id, onProgress, signal) {
	return gather(await api.all(`/playlists/${encodeURIComponent(id)}/items`, {
		limit: 100,
		query: { fields: ITEM_FIELDS },
		...onProgress ? { onProgress } : {},
		...signal ? { signal } : {}
	}));
}
async function myPlaylists(api, me) {
	return (await api.all("/me/playlists", { limit: 50 })).filter((p) => !!p).map((p) => toInfo(p, me));
}
async function playlistInfo(api, id, me) {
	try {
		return toInfo(await api.call(`/playlists/${encodeURIComponent(id)}`, { query: { fields: "id,name,owner(id,display_name),images(url,width),items(total)" } }), me);
	} catch (e) {
		if (e instanceof AppError && e.code === "NOT_FOUND") throw new AppError("NOT_FOUND", "Playlistr can't open that playlist. It may be private, or one Spotify made itself, which apps aren't allowed to read. Add its songs to a playlist of your own and sort that.");
		throw e;
	}
}
function toInfo(p, me) {
	const img = smallImage(p.images);
	return {
		id: p.id,
		name: p.name || "Untitled playlist",
		owner: p.owner?.display_name || p.owner?.id || "",
		mine: p.owner?.id === me,
		total: p.items?.total ?? p.tracks?.total ?? 0,
		...img ? { img } : {}
	};
}
/** Accepts a share link, a spotify: address or a bare ID. */
function parsePlaylistLink(text) {
	return (/(?:playlist[/:])([0-9A-Za-z]{22})/.exec(text.trim()) ?? /^([0-9A-Za-z]{22})$/.exec(text.trim()))?.[1] ?? null;
}
// src/sync/create.ts
/** Writing playlists to Spotify. Progress is saved after every step, so an interrupted run carries on where it stopped. */
var CHUNK = 100;
var spotifyName = (p, emoji) => (emoji && p.emoji ? `${p.emoji} ${p.name}` : p.name).slice(0, 100);
var urisOf = (ids, tracks) => ids.map((id) => tracks.get(id)?.uri).filter((u) => !!u);
/** The answer never arrived, so nobody knows whether Spotify did it. */
var isLost = (e) => e instanceof AppError && (e.code === "OFFLINE" || e.code === "SPOTIFY_DOWN");
async function createPlaylists(api, job) {
	const created = structuredClone(job.created);
	const lists = job.playlists.map((p) => ({
		p,
		uris: urisOf(p.songs, job.tracks)
	})).filter((x) => x.uris.length);
	const total = lists.reduce((n, x) => n + x.uris.length, 0);
	const resuming = Object.keys(job.created).length > 0;
	let before = 0;
	for (const { p, uris } of lists) {
		const name = spotifyName(p, job.emoji);
		let at = created[p.key];
		let from = 0;
		if (at) {
			const there = await playlistTotal(api, at.id, job.signal);
			from = there === at.added ? there : 0;
		} else {
			const id = (resuming ? await findEmpty(api, name, job) : null) ?? await create(api, name, job);
			at = created[p.key] = {
				id,
				added: 0
			};
		}
		const mine = at;
		await job.onStep(created, before + from, total, p.name);
		await fill(api, mine.id, uris, from, job.signal, async (added) => {
			mine.added = added;
			await job.onStep(created, before + added, total, p.name);
		});
		before += uris.length;
	}
	await dropEmptyTwins(api, job, created);
	return created;
}
/**
* Fills a playlist with exactly these songs. A write whose answer gets lost may still have happened, and browsers even
* send such a write again by themselves, so Spotify's own count has the last word. If it is off, the playlist is filled
* again from the start: the first write replaces whatever is there, so repeating it does no harm.
*/
async function fill(api, id, uris, from, signal, onAdded) {
	const s = signal ? { signal } : {};
	for (let round = 0; round < 3; round++) {
		let at = round ? 0 : from;
		let retries = 0;
		while (at < uris.length) {
			const chunk = uris.slice(at, at + CHUNK);
			try {
				await api.call(`/playlists/${id}/items`, {
					method: at ? "POST" : "PUT",
					body: { uris: chunk },
					once: at > 0,
					...s
				});
			} catch (e) {
				if (!isLost(e) || retries++ >= 3) throw e;
				const there = await playlistTotal(api, id, signal);
				if (there === at) continue;
				if (there !== at + chunk.length) break;
			}
			at += chunk.length;
			await onAdded(at);
		}
		if (at >= uris.length && await playlistTotal(api, id, signal) === uris.length) return;
	}
	throw new AppError("SPOTIFY_DOWN", "Spotify keeps losing part of what Playlistr sends. Wait a minute, then finish creating.");
}
async function create(api, name, job) {
	return (await api.call("/me/playlists", {
		method: "POST",
		body: {
			name,
			public: job.public,
			description: job.description
		},
		once: true,
		...job.signal ? { signal: job.signal } : {}
	})).id;
}
/** After an interruption only: an empty playlist of this name is the one whose confirmation got lost. */
async function findEmpty(api, name, job) {
	return (await api.call("/me/playlists", {
		query: { limit: 20 },
		...job.signal ? { signal: job.signal } : {}
	})).items.find((x) => x.name === name && x.description === job.description && x.items?.total === 0)?.id ?? null;
}
/** A "create" the browser sent twice leaves an empty copy right next to the real playlist. Take it out again. */
async function dropEmptyTwins(api, job, created) {
	const { items } = await api.call("/me/playlists", {
		query: { limit: 50 },
		...job.signal ? { signal: job.signal } : {}
	});
	const ours = new Set(Object.values(created).map((c) => c.id));
	const twins = items.filter((x, i) => !ours.has(x.id) && x.items?.total === 0 && x.description === job.description && [items[i - 1], items[i + 1]].some((y) => y && ours.has(y.id) && y.name === x.name));
	if (twins.length) await removePlaylists(api, twins.map((x) => x.id));
}
async function playlistTotal(api, id, signal) {
	return (await api.call(`/playlists/${id}/items`, {
		query: {
			limit: 1,
			fields: "total"
		},
		...signal ? { signal } : {}
	})).total;
}
/** Puts new songs at the top of a playlist of `had` songs, once each, even when an answer gets lost on the way. */
async function addOnTop(api, id, uris, had, signal) {
	const s = signal ? { signal } : {};
	const path = `/playlists/${id}/items`;
	for (let i = 0; i < uris.length; i += CHUNK) {
		const chunk = uris.slice(i, i + CHUNK);
		for (let attempt = 0;; attempt++) {
			try {
				await api.call(path, {
					method: "POST",
					body: {
						uris: chunk,
						position: i
					},
					once: true,
					...s
				});
			} catch (e) {
				if (!isLost(e)) throw e;
			}
			const there = await playlistTotal(api, id, signal);
			if (there === had + i + chunk.length) break;
			if (attempt >= 2) throw new AppError("SPOTIFY_DOWN", "Spotify is not answering right now. Try again in a minute.");
			if (there > had + i) await api.call(path, {
				method: "DELETE",
				body: { items: chunk.map((uri) => ({ uri })) },
				...s
			});
		}
	}
}
/** What a playlist holds, so nothing is added a second time. */
async function playlistIds(api, id, signal) {
	const rows = await api.all(`/playlists/${id}/items`, {
		limit: 100,
		query: { fields: "total,items(item(id))" },
		...signal ? { signal } : {}
	});
	return {
		ids: new Set(rows.map((r) => r.item?.id).filter((x) => !!x)),
		total: rows.length
	};
}
/** Which of these playlists are still in the person's library. Deleting one on Spotify takes it out. */
async function stillThere(api, ids, signal) {
	const out = /* @__PURE__ */ new Set();
	for (let i = 0; i < ids.length; i += 40) {
		const part = ids.slice(i, i + 40);
		const has = await api.call("/me/library/contains", {
			query: { uris: part.map((x) => `spotify:playlist:${x}`).join(",") },
			...signal ? { signal } : {}
		});
		part.forEach((id2, k) => has[k] && out.add(id2));
	}
	return out;
}
async function removePlaylists(api, ids) {
	for (let i = 0; i < ids.length; i += 40) await api.call("/me/library", {
		method: "DELETE",
		query: { uris: ids.slice(i, i + 40).map((x) => `spotify:playlist:${x}`).join(",") }
	});
}
// src/sync/update.ts
async function findNew(api, atlas, setup, signal) {
	const there = await stillThere(api, setup.playlists.map((p) => p.spotifyId), signal);
	const live = setup.playlists.filter((p) => there.has(p.spotifyId));
	const tracks = await freshTracks(api, setup, signal);
	const newest = tracks.reduce((m, t) => (t.added ?? "") > m ? t.added : m, setup.syncedTo);
	const newestIds = tracks.filter((t) => t.added === newest).map((t) => t.id);
	const placed = /* @__PURE__ */ new Map();
	const homeless = [];
	for (const s of classify(atlas, tracks)) {
		const to = placeSong(s, live, setup.artistRules);
		if (!to) {
			homeless.push(s);
			continue;
		}
		const p = live.find((x) => x.key === to.key);
		const row = placed.get(p.key) ?? placed.set(p.key, {
			key: p.key,
			name: p.name,
			emoji: p.emoji,
			songs: [],
			unsure: []
		}).get(p.key);
		row.songs.push(s);
		if (!to.sure) row.unsure.push(s.track.id);
	}
	return {
		setup,
		placed: live.map((p) => placed.get(p.key)).filter((x) => !!x),
		homeless,
		gone: setup.playlists.filter((p) => !there.has(p.spotifyId)).map((p) => p.name),
		newest,
		newestIds: newest === setup.syncedTo ? [.../* @__PURE__ */ new Set([...setup.syncedIds, ...newestIds])] : newestIds
	};
}
async function freshTracks(api, setup, signal) {
	if (setup.source.kind === "liked") return likedSince(api, setup.syncedTo, setup.syncedIds, signal);
	const known = new Set(setup.syncedIds);
	const { tracks } = await playlistSongs(api, setup.source.id, void 0, signal);
	return tracks.filter((t) => (t.added ?? "") >= setup.syncedTo && !known.has(t.id));
}
/** Adds the placed songs to Spotify and returns the setup with its new starting point. */
async function addNew(api, found, signal) {
	let added = 0;
	const playlists = structuredClone(found.setup.playlists);
	for (const row of found.placed) {
		const target = playlists.find((p) => p.key === row.key);
		const have = await playlistIds(api, target.spotifyId, signal);
		const uris = row.songs.filter((s) => s.track.uri && !have.ids.has(s.track.id)).map((s) => s.track.uri);
		await addOnTop(api, target.spotifyId, uris, have.total, signal);
		added += uris.length;
		target.count = have.total + uris.length;
	}
	return {
		added,
		setup: {
			...found.setup,
			playlists,
			syncedTo: found.newest,
			syncedIds: found.newestIds,
			lastRun: {
				at: Date.now(),
				added
			}
		}
	};
}
export { nameKey as A, load as C, AppError as D, save as E, CLEANUP_SCOPES as M, LINKS as N, toAppError as O, SORT_SCOPES as P, eraseAll as S, remove as T, STYLES as _, stillThere as a, isSignedIn as b, parsePlaylistLink as c, makePlan as d, uniqueName as f, FAMILIES as g, languageName as h, removePlaylists as i, ACCESS as j, Atlas as k, playlistInfo as l, HOME as m, findNew as n, likedSongs as o, classify as p, createPlaylists as r, myPlaylists as s, addNew as t, playlistSongs as u, SpotifyClient as v, onChange as w, signIn as x, hasScopes as y };

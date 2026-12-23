import { C as load, E as save, O as toAppError, b as isSignedIn, k as Atlas, n as findNew, t as addNew, v as SpotifyClient } from "./assets/update.js";
// src/background.ts
/** The background worker: opens Playlistr when its icon is clicked, and keeps chosen playlists up to date. */
var ALARM = "update-playlists";
var PAGE = "app.html";
async function openApp() {
	const url = chrome.runtime.getURL(PAGE);
	const mine = (await chrome.runtime.getContexts?.({ contextTypes: ["TAB"] }) ?? []).find((c) => c.documentUrl?.startsWith(url));
	if (mine) {
		await chrome.tabs.update(mine.tabId, { active: true });
		await chrome.windows.update(mine.windowId, { focused: true });
	} else await chrome.tabs.create({ url });
}
async function updateAll() {
	const due = (await load("setups") ?? []).filter((s) => s.auto && s.source.kind !== "file");
	if (!due.length || !await isSignedIn()) return;
	const api = new SpotifyClient();
	const atlas = await Atlas.load(chrome.runtime.getURL("atlas.bin"));
	for (const setup of due) {
		let next = setup;
		try {
			const found = await findNew(api, atlas, setup);
			next = found.placed.length ? (await addNew(api, found)).setup : {
				...setup,
				syncedTo: found.newest,
				syncedIds: found.newestIds,
				lastRun: {
					at: Date.now(),
					added: 0
				}
			};
		} catch (e) {
			next = {
				...setup,
				lastRun: {
					at: Date.now(),
					added: 0,
					error: toAppError(e).message
				}
			};
		}
		const now = await load("setups") ?? [];
		await save("setups", now.map((s) => s.id === next.id ? {
			...next,
			auto: s.auto
		} : s));
	}
}
/**
* Browsers put the background to sleep after 30 seconds without a call to them, and Spotify can ask for a longer pause.
* An update that falls asleep isn't lost, the next one picks it up, but that is six hours later.
*/
async function stayAwake(work) {
	const beat = setInterval(() => void chrome.runtime.getPlatformInfo(), 2e4);
	try {
		await work;
	} finally {
		clearInterval(beat);
	}
}
chrome.action.onClicked.addListener(() => void openApp());
chrome.runtime.onInstalled.addListener(({ reason }) => {
	chrome.alarms.create(ALARM, {
		delayInMinutes: 5,
		periodInMinutes: 360
	});
	if (reason === "install") openApp();
	if (reason === "update") forgetOldVersions();
});
chrome.runtime.onStartup.addListener(() => void chrome.alarms.create(ALARM, {
	delayInMinutes: 5,
	periodInMinutes: 360
}));
chrome.alarms.onAlarm.addListener((a) => a.name === ALARM ? stayAwake(updateAll()) : void 0);
/** 0.x kept song caches, jobs and sign-ins under other names. None of it is used any more, so none of it is kept. */
async function forgetOldVersions() {
	const known = /* @__PURE__ */ new Set([
		"auth.refresh",
		"auth.user",
		"settings",
		"draft",
		"setups",
		"api.blockedUntil"
	]);
	const all = await chrome.storage.local.get(null);
	const old = Object.keys(all).filter((k) => !known.has(k));
	if (old.length) await chrome.storage.local.remove(old);
	const s = all["settings"];
	if (s && !("publicPlaylists" in s)) await chrome.storage.local.remove("settings");
}

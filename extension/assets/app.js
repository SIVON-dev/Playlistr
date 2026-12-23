import { A as nameKey, C as load, D as AppError, E as save, M as CLEANUP_SCOPES, N as LINKS, O as toAppError, P as SORT_SCOPES, S as eraseAll, T as remove, _ as STYLES, a as stillThere, b as isSignedIn, c as parsePlaylistLink, d as makePlan, f as uniqueName, g as FAMILIES, h as languageName, i as removePlaylists, k as Atlas, l as playlistInfo, m as HOME, n as findNew, o as likedSongs, p as classify, r as createPlaylists, s as myPlaylists, t as addNew, u as playlistSongs, v as SpotifyClient, w as onChange, x as signIn, y as hasScopes } from "./update.js";
// node_modules/preact/dist/preact.mjs
var n;
var t$1;
var i$1;
var f$2;
var u$1;
var o$2;
var e$1;
var l$1;
var c$1;
var a$2;
var h$1 = Symbol.for("pv");
var p$1 = {};
var y$1 = [];
var v$1 = /^m(i|n|o|s|text|space)$/;
var w = Array.isArray;
var d$1 = y$1.slice;
var _$1 = Object.assign;
function g$1(n) {
	n && n.parentNode && n.remove();
}
function m$1(r, i, f, u, o) {
	var e = {
		type: r,
		props: i,
		key: f,
		ref: u,
		__k: null,
		__: null,
		__b: 0,
		__e: null,
		__c: null,
		constructor: h$1,
		__v: o || ++t$1,
		__i: -1,
		__u: 0
	};
	return !o && n.vnode && n.vnode(e), e;
}
function $(n) {
	return n.children;
}
function x$1(n, t) {
	this.props = n, this.context = t, this.__g = 0;
}
function S(n, t) {
	if (null != t) {
		for (var r; t < n.__k.length; t++) if ((r = n.__k[t]) && r.__e) return r.__e;
		if ("function" != typeof n.type || n.props.__P) return null;
	}
	return n.__ && S(n.__, n.__i + 1);
}
function C$1(t) {
	(8 & t.__g || (t.__g |= 8, i$1.push(t), u$1++)) && f$2 == n.debounceRendering || ((f$2 = n.debounceRendering) || queueMicrotask)(j);
}
function j() {
	try {
		for (var t, r, e, l, c, a, s, p = 1; i$1.length;) if (n.__k && n.__k(), i$1.length > p && i$1.sort(o$2), t = i$1.shift(), p = i$1.length, t && 8 & t.__g && (c = t.__P) && (l = (r = t.__v).__e, a = [], s = [], (e = _$1({ constructor: h$1 }, r)).__v = r.__v + 1, n.vnode && n.vnode(e), N(c, e, r, t.__n, c.namespaceURI, 32 & r.__u ? [l] : null, a, l || S(r), 32 & r.__u, s), e.__v = r.__v, e.__.__k[e.__i] = e, B$1(a, e, s), r.__ = r.__e = null, e.__e != l)) for (; (e = e.__) && e.__c && !e.props.__P;) e.__e = null, e.__k.some(function(n) {
			return n && (e.__e = n.__e);
		});
	} finally {
		(u$1 = i$1.length) && (f$2 || queueMicrotask)(j);
	}
}
function L(n, t, r, i, f, u, o, e, l, c, a) {
	var s, h, v, d, _, g, k, b = i.__k || y$1;
	for (w(t) || (t = [t]), l = H(r, t, b, l, g = t.length), s = 0; s < g; s++) null != (v = r.__k[s]) && (h = ~v.__i && b[v.__i] || p$1, v.__i = s, k = N(n, v, h, f, u, o, e, l, c, a), d = v.__e, (h.ref != v.ref || 8 & h.__u) && (h.ref && E(h.ref, null, v, h), v.ref && a.push(v.ref, v.__c || d, v)), _ = _ || d, !(4 & v.__u) || v.__v && l && l == h.__e && "function" == typeof v.type ? "function" == typeof v.type && void 0 !== k ? l = k : d && (l = d.nextSibling) : l = I(v, l, n, !h.__v), h.__ && (h.__ = h.__e = null), v.__u &= -21);
	return r.__e = _, l;
}
function H(n, t, r, i, f) {
	var u, o, e, l, c, a, s, p, y, v = r.length, d = v, _ = 0, g = 0, k = n.__k = Array(f);
	for (u = 0; u < f; u++) null != (o = t[u]) && "boolean" != typeof o && "function" != typeof o ? ("object" != typeof o || o.constructor === String ? o = k[u] = m$1(null, o) : w(o) ? o = k[u] = m$1($, { children: o }) : o.constructor === h$1 && o.__b ? o = k[u] = m$1(o.type, o.props, o.key, o.ref, o.__v) : k[u] = o, l = u + _, o.__ = n, o.__b = n.__b + 1, e = null, ~(c = o.__i = A$1(o, r, l, d)) && (d--, (e = r[c]) && (e.__u |= 2)), e && e.__v ? (o.__u |= 16, c == l - 1 ? _-- : c == l + 1 ? _++ : c != l && (c > l ? _-- : _++, g = 1)) : (~c || (f > v ? _-- : f < v && _++), "function" != typeof o.type && (o.__u |= 4))) : k[u] = null;
	if (g) {
		for (a = [], s = [], u = 0; u < f; u++) if ((o = k[u]) && 16 & o.__u) {
			for (_ = 0, p = a.length; _ < p;) a[y = _ + p >> 1] < o.__i ? _ = y + 1 : p = y;
			a[_] = o.__i, s[u] = _ + 1;
		}
		for (_ = a.length; u--;) s[u] && (s[u] == _ ? _-- : k[u].__u |= 4);
	}
	if (d) for (u = 0; u < v; u++) !(e = r[u]) || 2 & e.__u || (e.__e == i && (i = S(e)), F(e, e));
	return i;
}
function I(n, t, r, i) {
	var f, u, o, e, l;
	if ("function" == typeof n.type) {
		if (n.props.__P) return t;
		if (f = n.__k) for (u = 0; u < f.length; u++) (o = f[u]) && (o.__ = n, t = I(o, t, r, !1));
		return t;
	}
	for (t && !t.parentNode && (t = S(n)) && !t.parentNode && (t = null), e = n.__e, l = t; l && 8 == l.nodeType;) l = l.nextSibling;
	for (e != l && (!i && r.moveBefore && e.parentNode ? r.moveBefore(e, t) : r.insertBefore(e, t || null)), t = e; (t = t && t.nextSibling) && 8 == t.nodeType && !t.data.startsWith("$s"););
	return t;
}
function A$1(n, t, r, i) {
	var f, u = n.key, o = n.type, e = t[r], l = e && !(2 & e.__u);
	if (null === e && null == u || l && u == e.key && o == e.type) return r;
	if (i > (l ? 1 : 0)) {
		for (f = r - 1; f >= 0; f--) if ((e = t[f]) && !(2 & e.__u) && u == e.key && o == e.type) return f;
		for (f = r + 1; f < t.length; f++) if ((e = t[f]) && !(2 & e.__u) && u == e.key && o == e.type) return f;
	}
	return -1;
}
function O$1(n, t, r) {
	r ??= "", "-" == t[0] ? n.setProperty(t, r) : n[t] = r;
}
function P$1(n, t, r, i, f) {
	var u, o;
	if ("style" == t) if ("string" == typeof r) n.style.cssText = r;
	else {
		if ("string" == typeof i && (n.style.cssText = i = ""), i) for (t in i) r && t in r || O$1(n.style, t);
		if (r) for (t in r) i && r[t] === i[t] || O$1(n.style, t, r[t]);
	}
	else if ("o" == t[0] && "n" == t[1]) "function" != typeof r && (r = null), (n.__e || (n.__e = {}))[t] = r, r && "function" == typeof i || (o = a$2[t] || (a$2[t] = T(t)), (n.__a || (n.__a = {}))[t] = c$1, u = t != (t = t.replace(l$1, "$1")), (t = t.slice(2))[0] < "a" && (t = t.toLowerCase()), r ? n.addEventListener(t, o, u) : n.removeEventListener(t, o, u));
	else {
		if ("http://www.w3.org/2000/svg" == f) t = t.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
		else if ("width" != t && "height" != t && "href" != t && "list" != t && "form" != t && "tabIndex" != t && "download" != t && "rowSpan" != t && "colSpan" != t && "role" != t && "popover" != t && t in n) try {
			n[t] = null == r ? "" : r;
			return;
		} catch (n) {}
		if ("function" == typeof r) return;
		null == r || !1 === r && "-" != t[4] ? n.removeAttribute(t) : n.setAttribute(t, "popover" == t && 1 == r ? "" : r);
	}
}
function T(t) {
	return function(r) {
		var i = this.__e;
		if (i) {
			if (i = i[t], null == r[e$1]) r[e$1] = c$1++;
			else if (r[e$1] < this.__a[t]) return;
			return i(n.event ? n.event(r) : r);
		}
	};
}
function N(t, r, i, f, u, o, e, l, c, a) {
	var s, p, v, w, d, k, b, m, M, C, j, H, I, q, A, O, P, T, N = r.type;
	if (r.constructor !== h$1) return null;
	128 & i.__u && (c = 32 & i.__u, s = i.__c.__z) && (r.__u |= c, p = o = [], 8 == s.nodeType ? l = V(s, o) : o.push(s), l = o[0] || l), (s = n.__b) && s(r);
	n: if ("function" == typeof N) {
		v = e.length;
		try {
			if (m = r.props, M = (s = N.prototype) && s.render, C = (s = N.contextType) && f[s.__c], j = s ? C ? C.props.value : s.__ : f, (w = i.__c) ? (r.__c = w, 2 & w.__g && (w.__g |= 1)) : (M ? r.__c = w = new N(m, j) : (r.__c = w = new x$1(m, j), w.constructor = N, w.render = G), C && C.sub(w), w.state || (w.state = {}), w.__n = f, w.__g |= 8, w.__h = [], w.__k = []), M && (w.__s || (w.__s = w.state), N.getDerivedStateFromProps && (w.__s == w.state && (w.__s = _$1({}, w.__s)), _$1(w.__s, N.getDerivedStateFromProps(m, w.__s)))), d = w.props, k = w.state, w.__v = r, i.__c) {
				if (m !== d && M && !N.getDerivedStateFromProps && w.componentWillReceiveProps && w.componentWillReceiveProps(m, j), r.__v == i.__v && !(8 & w.__g) || !(4 & w.__g) && w.shouldComponentUpdate && !1 === w.shouldComponentUpdate(m, w.__s, j)) {
					r.__v != i.__v && (w.props = m, w.state = w.__s, w.__g &= -9), r.__e = i.__e, r.__k = i.__k, r.__k.some(function(n) {
						n && (n.__ = r);
					}), y$1.push.apply(w.__h, w.__k), w.__k = [], w.__h.length && e.push(w), l = S(i);
					break n;
				}
				w.componentWillUpdate && w.componentWillUpdate(m, w.__s, j), M && w.componentDidUpdate && w.__h.push(function() {
					w.componentDidUpdate(d, k, b);
				});
			} else M && !N.getDerivedStateFromProps && w.componentWillMount && w.componentWillMount(), M && w.componentDidMount && w.__h.push(w.componentDidMount);
			w.context = j, w.props = m, w.__P = t, w.__g &= -5, H = n.__r, I = M ? 1 : 25;
			do
				w.__g &= -9, H && H(r), s = w.render(w.props, w.state = w.__s, w.context);
			while (8 & w.__g && --I);
			M && (y$1.push.apply(w.__h, w.__k), w.__k = []), w.state = w.__s, w.getChildContext && (f = _$1({}, f, w.getChildContext())), M && i.__c && w.getSnapshotBeforeUpdate && (b = w.getSnapshotBeforeUpdate(d, k)), q = s && s.type === $ && null == s.key ? s.props.children : s, m.__P && (s = l, u = (t = m.__P).namespaceURI, c = o = null, i.props && i.props.__P != t && (i.__k.some(function(n) {
				n && F(n, n);
			}), i.__k = null), l = i.__k && S(i, 0)), l = L(t, q, r, i, f, u, o, e, l, c, a), m.__P && (r.__e = null, l = s), r.__u &= -161, p && p.some(g$1), w.__h.length && e.push(w), 1 & w.__g && (w.__g &= -4);
		} catch (t) {
			if (e.length = v, r.__v = null, c || o) if (t && t.then) {
				if (r.__u |= 128 | c, o) {
					for (~(P = o.indexOf(l || void 0)) || (P = o.length); (T = o[P - 1]) && 8 == T.nodeType;) P--;
					for (; P < o.length; P++) if (T = o[P]) if (o[P] = null, A) {
						if (T == O) break;
					} else {
						if (8 != T.nodeType) break;
						T.data.startsWith("$s") && (O = V(A = T));
					}
				}
				if (!A) {
					for (; l && 8 == l.nodeType && l.nextSibling;) l = l.nextSibling;
					A = l;
				}
				(s = V(A = r.__c.__z || (r.__c.__z = A))) ? (r.__e = A, l = s) : r.__e = l, l = l && l.nextSibling;
			} else o && o.some(g$1);
			else r.__e = i.__e;
			r.__k || (r.__k = i.__k || []), r.__k.some(function(n) {
				n && (n.__ = r);
			}), t && t.then || z$1(r), (s = i.__c) && s.__v != r && ((r.__c = s).__v = r), n.__e(t, r, i);
		}
	} else l = r.__e = D$1(i.__e, r, i, f, u, o, e, c, a, t);
	return (s = n.diffed) && s(r), l;
}
function V(n, t) {
	if (n && 8 == n.nodeType && n.data.startsWith("$s")) for (var r = 1; n = n.nextSibling;) {
		if (8 == n.nodeType) {
			if (n.data.startsWith("$s")) r++;
			else if (n.data.startsWith("/$s") && !--r) return n;
		}
		t && t.push(n);
	}
}
function z$1(n) {
	n && (n.__c && (n.__c.__g |= 4), n.__k && n.__k.some(z$1));
}
function B$1(t, r, i) {
	for (var f = 0; f < i.length;) E(i[f++], i[f++], i[f++]);
	n.__c && n.__c(r, t), t.some(function(r) {
		try {
			t = r.__h, r.__h = [], t.some(function(n) {
				n.call(r);
			});
		} catch (t) {
			n.__e(t, r.__v);
		}
	});
}
function D$1(t, r, i, f, u, o, e, l, c, a) {
	var s, h, y, w, _, k, b, m, M = i.props || p$1, $ = r.props, x = r.type;
	if ("svg" == x ? u = "http://www.w3.org/2000/svg" : "math" == x ? u = "http://www.w3.org/1998/Math/MathML" : u || (u = "http://www.w3.org/1999/xhtml"), o) {
		for (s = 0; s < o.length; s++) if ((_ = o[s]) && (x ? _.localName == x : 3 == _.nodeType)) {
			t = _, o[s] = null;
			break;
		}
	}
	if (!t) {
		if (m = a.ownerDocument || document, !x) return m.createTextNode($);
		t = m.createElementNS(u, x, $.is ? $ : a), l && (n.__m && n.__m(r, o), l = !1), o = null;
	}
	if (x) {
		if (a = "template" == x && t.content || t, o = "textarea" == x && null != $.defaultValue ? null : o && d$1.call(a.childNodes), !l && o) for (M = {}, s = 0; s < t.attributes.length; s++) M[(_ = t.attributes[s]).name] = _.value;
		for (s in M) _ = M[s], "dangerouslySetInnerHTML" == s ? y = _ : "children" == s || s in $ || "value" == s && "defaultValue" in $ || "checked" == s && "defaultChecked" in $ || P$1(t, s, null, _, u);
		for (s in $) _ = $[s], "children" == s ? w = _ : "dangerouslySetInnerHTML" == s ? h = _ : "value" == s ? k = _ : "checked" == s ? b = _ : l && "function" != typeof _ || M[s] === _ || P$1(t, s, _, M[s], u);
		h ? (l || y && (h.__html == y.__html || h.__html == t.innerHTML) || (t.innerHTML = h.__html), r.__k = []) : (y && (t.textContent = ""), ("foreignObject" == x || "http://www.w3.org/1998/Math/MathML" == u && v$1.test(x)) && (u = "http://www.w3.org/1999/xhtml"), L(a, w, r, i, f, u, o, e, o ? o[0] : i.__k && S(i, 0), l, c), o && o.some(g$1)), l && "textarea" != x || (s = "value", "progress" == x && null == k ? t.removeAttribute(s) : null == k || k === t[s] && ("progress" != x || k) || P$1(t, s, k, M[s], u), s = "checked", null != b && b != t[s] && P$1(t, s, b, M[s], u));
	} else M === $ || l && t.data == $ || (t.data = $);
	return t;
}
function E(t, r, i, f) {
	try {
		"function" == typeof t ? r ? r.__x = t(r) || 1 : f && (f = f.__c || f.__e) && (r = f.__x) && (f.__x = null, "function" == typeof r ? r() : t(null)) : t.current = r;
	} catch (t) {
		n.__e(t, i);
	}
}
function F(t, r, i) {
	var f, u, o, e;
	if (n.unmount && n.unmount(t), !(f = t.ref) || f.current && f.current != t.__e || E(f, null, r, t), f = t.__c) {
		if (f.componentWillUnmount) try {
			f.componentWillUnmount();
		} catch (t) {
			n.__e(t, r);
		}
		f.__P = f.__n = null;
	}
	if (f = t.__k) for (e = 0; e < f.length; e++) f[e] && F(f[e], r, "function" != typeof t.type || i && !t.props.__P);
	i || ((f = t.__c) && (f = f.__z) && (u = V(f, o = [])) && (f == t.__e && o.some(g$1), g$1(u), g$1(f)), g$1(t.__e)), t.__e = t.__c = t.__ = null;
}
function G(n, t, r) {
	return this.constructor(n, r);
}
function J(t, r) {
	var i, f, u, o;
	n.__ && n.__(t, r), 9 == r.nodeType && (r = r.documentElement), f = (i = t && 32 & t.__u) ? null : r.__k, r.__k = m$1($, { children: [t] }), u = [], o = [], N(r, r.__k, f || p$1, p$1, r.namespaceURI, f ? null : r.firstChild ? d$1.call(r.childNodes) : null, u, f ? f.__e : r.firstChild, i, o), B$1(u, r.__k, o), r.__k.props.children = null;
}
n = { __e: function(n, t, r, i) {
	for (var f, o, e; t = t.__;) if ((f = t.__c) && (t = f.__v) && !(1 & f.__g)) {
		f.__g |= 4;
		try {
			if ((e = (o = f.constructor) && o.getDerivedStateFromError) && f.setState(o.getDerivedStateFromError(n)), f.componentDidCatch && (f.componentDidCatch(n, i || {}), e = 1), e && 8 & f.__g) return void (f.__g |= 2);
		} catch (t) {
			n = t;
		}
	}
	throw u$1 = 0, n;
} }, t$1 = 0, x$1.prototype.setState = function(n, t) {
	var r = this.__s;
	r && r != this.state || (r = this.__s = _$1({}, this.state)), "function" == typeof n && (n = n(_$1({}, r), this.props)), n && (_$1(r, n), this.__v && (t && this.__k.push(t), C$1(this)));
}, x$1.prototype.forceUpdate = function(n) {
	this.__v && (this.__g |= 4, n && this.__h.push(n), C$1(this));
}, x$1.prototype.render = $, i$1 = [], u$1 = 0, o$2 = function(n, t) {
	return n.__v.__b - t.__v.__b;
}, e$1 = Symbol(), l$1 = /(PointerCapture)$|Capture$/i, c$1 = 0, a$2 = {};
// node_modules/preact/hooks/dist/hooks.mjs
var t;
var r;
var u;
var o$1 = Object.is;
var i = 0;
var f$1 = [];
var c = [];
var e = n;
var a$1 = e.__r;
var v = e.diffed;
var l = e.__c;
var h = e.unmount;
function m(n) {
	var u = t++;
	e.__h && e.__h(r, u, i || n), i = 0;
	var o = r.__H || (r.__H = {
		__: [],
		__h: []
	});
	return o.__[u] || (o.__[u] = {});
}
function s(n) {
	return i = 1, p(D, n);
}
function p(n, t, u) {
	var i, f = m(2);
	return f.t = n, f.__c || (f.__ = [u ? u(t) : D(void 0, t), function(n) {
		var t = (f.__N || f.__)[0], r = f.t(t, n);
		o$1(t, r) || (f.__N = [r, f.__[1]], f.__c.setState({}));
	}], f.__c = r, r.__f || (r.__f = !0, r.shouldComponentUpdate = (i = r.shouldComponentUpdate, function(n, t, r) {
		var u = this.__H;
		if (!u) return !0;
		var f = !1, c = this.props != n;
		if (u.__.some(function(n) {
			n.__N && (f = !0, o$1(n.__[0], n.__N[0]) || (c = !0));
		}), i) {
			var e = i.call(this, n, t, r);
			return f ? e || c : e;
		}
		return !f || c;
	}))), f.__;
}
function y(n, t) {
	var u = m(3);
	!e.__s && C(u.__H, t) && (u.__P = !0, u.__ = n, u.u = t, r.__H.__h.push(u));
}
function d(n, t) {
	var u = m(4);
	!e.__s && C(u.__H, t) && (u.__P = !1, u.__ = n, u.u = t, r.__h.push(u));
}
function _(n) {
	return i = 5, A(function() {
		return { current: n };
	}, []);
}
function A(n, t) {
	var r = m(7);
	return C(r.__H, t) && (r.__ = n(), r.__H = t), r.__;
}
function x(n) {
	for (var t, r = [], u = function() {
		try {
			z(t);
		} catch (u) {
			n ? e.__e(u, { __: (t = t.__P) && t.__v }) : (t.__c = function() {
				throw u;
			}, r.push(t));
		}
	}; t = c.shift();) u();
	c = r;
}
function O() {
	var n;
	do
		for (x(1); n = f$1.shift();) {
			var t = n.__H;
			if (n.__P && t) try {
				t.__h.some(z), t.__h.some(B), t.__h = [];
			} catch (r) {
				t.__h = [], e.__e(r, n.__v);
			}
		}
	while (c.length);
}
e.__k = x, e.__r = function(n) {
	a$1 && a$1(n);
	var u = n.__c, o = u.__H;
	o && (r == u ? u.__h = [] : (o.__h.some(z), o.__h.some(B)), o.__h = [], o.__.some(function(n) {
		n.__N && (n.__ = n.__N), n.u = n.__N = void 0;
	})), r = u, t = 0;
}, e.diffed = function(n) {
	v && v(n);
	var t = n.__c;
	t && t.__H && (t.__H.__h.length && k(f$1.push(t)), t.__H.__.some(function(n) {
		n.u && (n.__H = n.u);
	})), r = null;
}, e.__c = function(n, t) {
	t.some(function(n) {
		try {
			n.__h.some(z), n.__h = n.__h.filter(function(n) {
				return !n.__ || B(n);
			});
		} catch (t) {
			n.__h = [function() {
				throw t;
			}];
		}
	}), l && l(n, t);
}, e.unmount = function(n) {
	h && h(n);
	var t, r, u = n.__c;
	u && u.__H && (u.__H.__.some(function(u) {
		try {
			if (u.__P && u.__c) {
				if (void 0 === r) {
					for (r = n.__; r && (!r.__c || !r.__c.__P);) r = r.__;
					r = r && r.__c;
				}
				u.__P = r, k(c.push(u));
			} else z(u);
		} catch (n) {
			t = n;
		}
	}), u.__H = void 0, t && e.__e(t, u.__v));
};
var P = "function" == typeof requestAnimationFrame;
function g(n) {
	var t = function() {
		clearTimeout(r), P && cancelAnimationFrame(u), setTimeout(n);
	}, r = setTimeout(t, 35), u = P && requestAnimationFrame(t);
}
function k(n) {
	1 != n && u == e.requestAnimationFrame || ((u = e.requestAnimationFrame) || g)(O);
}
function z(n) {
	var t = n.__c;
	"function" == typeof t && (n.__c = void 0, t());
}
function B(n) {
	n.__c = n.__();
}
function C(n, t) {
	return !n || n.length != t.length || t.some(function(t, r) {
		return !o$1(t, n[r]);
	});
}
function D(n, t) {
	return "function" == typeof t ? t(n) : t;
}
// src/engine/edit.ts
var nextKey = (plan) => `p${Math.max(0, ...plan.playlists.map((p) => Number(p.key.slice(1)) || 0)) + 1}`;
function findSong(plan, id) {
	return plan.playlists.find((p) => p.songs.includes(id));
}
/** Songs you place yourself are no longer guesses. */
function settle(plan, ids) {
	return plan.unsure.filter((id) => !ids.has(id));
}
function moveSongs(plan, ids, toKey) {
	const set = new Set(ids);
	const target = plan.playlists.find((p) => p.key === toKey);
	if (!target || !ids.length) return plan;
	const already = new Set(target.songs);
	return {
		playlists: plan.playlists.map((p) => p.key === toKey ? {
			...p,
			songs: [...ids.filter((id) => !already.has(id)), ...p.songs]
		} : p.songs.some((id) => set.has(id)) ? {
			...p,
			songs: p.songs.filter((id) => !set.has(id))
		} : p),
		leftOut: plan.leftOut.filter((id) => !set.has(id)),
		unsure: settle(plan, set)
	};
}
function leaveOut$1(plan, ids) {
	const set = new Set(ids);
	return {
		playlists: plan.playlists.map((p) => p.songs.some((id) => set.has(id)) ? {
			...p,
			songs: p.songs.filter((id) => !set.has(id))
		} : p),
		leftOut: [...ids.filter((id) => !plan.leftOut.includes(id)), ...plan.leftOut],
		unsure: settle(plan, set)
	};
}
/** "These are fine where they are." */
function confirm(plan, ids) {
	return {
		...plan,
		unsure: settle(plan, new Set(ids))
	};
}
function rename$1(plan, key, name) {
	const clean = name.replace(/\s+/g, " ").trim().slice(0, 100);
	if (!clean) return plan;
	return {
		...plan,
		playlists: plan.playlists.map((p) => p.key === key ? {
			...p,
			name: clean,
			named: true
		} : p)
	};
}
function addPlaylist(plan, name, ids = [], rules = [], emoji = "🎵") {
	const key = nextKey(plan);
	const made = {
		key,
		name: uniqueName(name.trim() || "New playlist", plan.playlists.map((p) => p.name)),
		emoji,
		rules,
		songs: []
	};
	const withNew = {
		...plan,
		playlists: [...plan.playlists, made]
	};
	return {
		plan: ids.length ? moveSongs(withNew, ids, key) : withNew,
		key
	};
}
function mergeInto(plan, fromKey, intoKey) {
	const from = plan.playlists.find((p) => p.key === fromKey);
	if (!from || fromKey === intoKey || !plan.playlists.some((p) => p.key === intoKey)) return plan;
	return {
		...plan,
		playlists: plan.playlists.filter((p) => p.key !== fromKey).map((p) => p.key === intoKey ? {
			...p,
			rules: [...p.rules, ...from.rules],
			songs: [...p.songs, ...from.songs]
		} : p)
	};
}
/** Delete a playlist. Its songs are left out, and can be put back. */
function deletePlaylist(plan, key) {
	const gone = plan.playlists.find((p) => p.key === key);
	if (!gone) return plan;
	return {
		playlists: plan.playlists.filter((p) => p.key !== key),
		leftOut: [...gone.songs, ...plan.leftOut],
		unsure: settle(plan, new Set(gone.songs))
	};
}
/** Songs of a playlist matching a rule move to a playlist of their own, which keeps that rule for later songs. */
function pullOut(plan, o, emoji) {
	const unsure = new Set(plan.unsure);
	const r = addPlaylist(plan, o.name, o.ids, [o.rule], emoji);
	return {
		key: r.key,
		plan: {
			...r.plan,
			unsure: plan.unsure.filter((id) => unsure.has(id))
		}
	};
}
// src/library/files.ts
/**
* Songs from a file or pasted text, so Playlistr works without connecting Spotify and with any other music service.
* Understands Spotify's own "Download your data" files, CSV exports (Exportify, TuneMyMusic, Soundiiz, Apple Music,
* YouTube Music and friends) and plain lines like "Artist - Title". Everything is read on this computer.
*/
var made = 0;
var ID = /(?:track[/:])([0-9A-Za-z]{22})/;
function song(title, artists, album = "", link = "", extra = {}) {
	const name = title.trim();
	const who = artists.map((a) => a.trim()).filter(Boolean);
	if (!name || !who.length) return null;
	const id = ID.exec(link)?.[1];
	return {
		id: id ?? `file-${++made}`,
		...id ? { uri: `spotify:track:${id}` } : {},
		name,
		artists: who.map((n) => ({
			id: "",
			name: n
		})),
		album: {
			id: "",
			name: album.trim()
		},
		ms: 0,
		...extra
	};
}
function unique(tracks) {
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const t of tracks) {
		if (!t) continue;
		const key = t.uri ?? `${t.artists[0].name}\n${t.name}`.toLowerCase();
		if (seen.has(key)) continue;
		seen.add(key);
		out.push(t);
	}
	return out;
}
/** CSV with quotes, any of , ; or tab, and a byte-order mark. */
function parseCsv(text) {
	const s = text.replace(/^\uFEFF/, "");
	const head = s.slice(0, s.indexOf("\n") + 1 || void 0);
	const sep = [
		",",
		";",
		"	"
	].map((c) => [c, head.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
	const rows = [];
	let row = [];
	let cell = "";
	let quoted = false;
	for (let i = 0; i < s.length; i++) {
		const c = s[i];
		if (quoted) {
			if (c === "\"" && s[i + 1] === "\"") {
				cell += "\"";
				i++;
			} else if (c === "\"") quoted = false;
			else cell += c;
		} else if (c === "\"" && !cell) quoted = true;
		else if (c === sep) {
			row.push(cell);
			cell = "";
		} else if (c === "\n" || c === "\r") {
			if (c === "\r" && s[i + 1] === "\n") i++;
			row.push(cell);
			if (row.some((x) => x.trim())) rows.push(row);
			row = [];
			cell = "";
		} else cell += c;
	}
	row.push(cell);
	if (row.some((x) => x.trim())) rows.push(row);
	return rows;
}
var COLUMNS = {
	title: [
		"track name",
		"title",
		"track",
		"song",
		"name",
		"song name",
		"track title"
	],
	artist: [
		"artist name(s)",
		"artist name",
		"artist",
		"artists",
		"artist name(s) ",
		"track artist",
		"artist names"
	],
	album: [
		"album name",
		"album",
		"release",
		"album title"
	],
	link: [
		"track uri",
		"spotify uri",
		"uri",
		"spotify - id",
		"spotify id",
		"track url",
		"url",
		"link",
		"spotify url",
		"track id",
		"id"
	],
	list: ["playlist name", "playlist"],
	added: [
		"added at",
		"added date",
		"date added",
		"added"
	],
	year: [
		"release date",
		"year",
		"album release date"
	]
};
function fromCsv(rows, fallback) {
	const head = rows[0].map((h) => h.trim().toLowerCase());
	const col = (names) => names.map((n) => head.indexOf(n)).find((i) => i >= 0) ?? -1;
	const c = {
		title: col(COLUMNS.title),
		artist: col(COLUMNS.artist),
		album: col(COLUMNS.album),
		link: col(COLUMNS.link),
		list: col(COLUMNS.list),
		added: col(COLUMNS.added),
		year: col(COLUMNS.year)
	};
	if (c.title < 0 || c.artist < 0) return [];
	const lists = /* @__PURE__ */ new Map();
	for (const r of rows.slice(1)) {
		const at = (i) => i >= 0 ? r[i] ?? "" : "";
		const rawLink = at(c.link).trim();
		const link = /^[0-9A-Za-z]{22}$/.test(rawLink) ? `track:${rawLink}` : rawLink;
		const year = Number(/\d{4}/.exec(at(c.year))?.[0]);
		const added = Date.parse(at(c.added));
		const t = song(at(c.title), splitArtists(at(c.artist)), at(c.album), link, Number.isFinite(added) ? { added: new Date(added).toISOString() } : {});
		if (t && year > 1e3) t.album.year = year;
		const name = at(c.list).trim() || fallback;
		(lists.get(name) ?? lists.set(name, []).get(name)).push(t);
	}
	return [...lists].map(([name, t]) => ({
		name,
		tracks: unique(t)
	}));
}
/** "Drake;21 Savage" and "Drake, 21 Savage" are two artists; "Tyler, The Creator" and "Earth, Wind & Fire" are one. */
function splitArtists(text) {
	if (/[;|]/.test(text)) return text.split(/\s*[;|]\s*/);
	if (/\\,/.test(text)) return text.split(/(?<!\\),\s*/).map((s) => s.replace(/\\,/g, ","));
	if (/^(?:tyler, the creator|earth, wind|crosby, stills|emerson, lake|peter, paul|blood, sweat|love, victor)/i.test(text)) return [text];
	return text.split(/,\s+(?!the\b|jr\b|sr\b|wind\b)/i);
}
function fromSpotifyExport(data) {
	const d = data;
	if (Array.isArray(d.tracks)) return [{
		name: "Liked Songs",
		tracks: unique(d.tracks.map((t) => song(t.track ?? "", [t.artist ?? ""], t.album, t.uri)))
	}];
	if (Array.isArray(d.playlists)) return d.playlists.map((p) => ({
		name: p.name || "Untitled playlist",
		tracks: unique((p.items ?? []).map((i) => i.track ? song(i.track.trackName ?? "", [i.track.artistName ?? ""], i.track.albumName, i.track.trackUri, i.addedDate ? { added: `${i.addedDate}T00:00:00Z` } : {}) : null))
	}));
	return [];
}
/** One song per line: "Artist - Title" or "Title by Artist". */
function fromLines(text, name) {
	return [{
		name,
		tracks: unique(text.split(/\r?\n/).map((raw) => {
			const line = raw.replace(/^\s*\d+[.)]\s+/, "").trim();
			if (!line) return null;
			const dash = /^(.+?)\s+[-–—]\s+(.+)$/.exec(line);
			if (dash) return song(dash[2], splitArtists(dash[1]));
			const by = /^(.+?)\s+by\s+(.+)$/i.exec(line);
			return by ? song(by[1], splitArtists(by[2])) : null;
		}))
	}];
}
function readText(text, fileName) {
	const base = fileName.replace(/\.[^.]+$/, "") || "Pasted songs";
	let lists = [];
	const trimmed = text.replace(/^\uFEFF/, "").trimStart();
	if (trimmed.startsWith("{") || trimmed.startsWith("[")) try {
		lists = fromSpotifyExport(JSON.parse(trimmed));
	} catch {
		throw new AppError("BAD_FILE", `${fileName} looks damaged: it isn't valid JSON.`);
	}
	else {
		const rows = parseCsv(text);
		if (rows.length > 1 && rows[0].length > 1) lists = fromCsv(rows, base);
		if (!lists.length) lists = fromLines(text, base);
	}
	lists = lists.filter((l) => l.tracks.length);
	if (!lists.length) throw new AppError("BAD_FILE", "Playlistr couldn't find songs in that. It reads YourLibrary.json and Playlist1.json from Spotify's data download, CSV exports with title and artist columns, or lines like Artist - Title.");
	return lists;
}
var state = {
	ready: false,
	user: null,
	settings: {
		publicPlaylists: false,
		theme: "system",
		emoji: true
	},
	tab: "sort",
	stage: "start",
	draft: null,
	playlists: null,
	imported: null,
	progress: null,
	problem: null,
	source: null,
	skipped: 0,
	songs: /* @__PURE__ */ new Map(),
	plan: null,
	past: [],
	future: [],
	artistRules: {},
	count: null,
	languages: true,
	touched: false,
	open: "",
	selected: /* @__PURE__ */ new Set(),
	query: "",
	created: void 0,
	setups: [],
	found: {},
	dialog: null,
	toast: null
};
var listeners = /* @__PURE__ */ new Set();
var get = () => state;
function set(patch) {
	state = {
		...state,
		...typeof patch === "function" ? patch(state) : patch
	};
	for (const l of [...listeners]) l();
}
function useApp(pick) {
	const [value, update] = s(() => pick(state));
	d(() => {
		const check = () => update(() => pick(state));
		check();
		listeners.add(check);
		return () => void listeners.delete(check);
	}, []);
	return value;
}
// src/app/actions.ts
/** What the buttons do. Screens call these; nothing here knows about markup. */
var api = new SpotifyClient();
var atlasPromise = null;
var atlas = () => atlasPromise ??= Atlas.load(chrome.runtime.getURL("atlas.bin"));
var running = null;
function problem(e) {
	const err = toAppError(e);
	if (err.code === "CANCELLED") return;
	if (err.code === "SIGNED_OUT") set({ user: null });
	set({ problem: {
		code: err.code,
		message: err.message
	} });
}
async function start() {
	const [user, settings, draft, setups] = await Promise.all([
		load("auth.user"),
		load("settings"),
		load("draft"),
		load("setups")
	]);
	const signedIn = await isSignedIn();
	set({
		ready: true,
		user: signedIn && user ? user : null,
		settings: {
			...get().settings,
			...settings
		},
		draft: draft ?? null,
		setups: setups ?? []
	});
	onChange("setups", (setups) => set({ setups: setups ?? [] }));
	onChange("settings", (settings) => settings && set({ settings: {
		...get().settings,
		...settings
	} }));
	onChange("auth.user", (user) => set({ user: user ?? null }));
	atlas();
	if (signedIn) refreshPlaylists();
}
async function connect(extra = []) {
	set({ problem: null });
	try {
		await signIn([...SORT_SCOPES, ...extra]);
		const me = await api.call("/me");
		const user = {
			id: me.id,
			name: me.display_name || me.id
		};
		await save("auth.user", user);
		set({ user });
		refreshPlaylists();
		return true;
	} catch (e) {
		const err = toAppError(e);
		if (err.code === "NOT_INVITED") await remove("auth.refresh", "auth.user");
		problem(err);
		return false;
	}
}
async function refreshPlaylists() {
	const me = get().user;
	if (!me) return;
	try {
		set({ playlists: await myPlaylists(api, me.id) });
	} catch (e) {
		set({ playlists: [] });
		problem(e);
	}
}
/** Disconnects and deletes everything stored on this computer. */
async function disconnect() {
	running?.abort();
	await eraseAll();
	set({
		user: null,
		playlists: null,
		draft: null,
		setups: [],
		found: {},
		songs: /* @__PURE__ */ new Map(),
		plan: null,
		past: [],
		future: [],
		stage: "start",
		tab: "sort",
		dialog: null,
		problem: null,
		source: null,
		artistRules: {},
		created: void 0
	});
	toast("Disconnected. Everything Playlistr had stored is deleted.");
}
async function saveSettings(patch) {
	const settings = {
		...get().settings,
		...patch
	};
	set({ settings });
	await save("settings", settings);
}
var go = (tab) => set({
	tab,
	problem: null,
	selected: /* @__PURE__ */ new Set()
});
function toast(text, action) {
	const t = {
		text,
		...action ? { action } : {}
	};
	set({ toast: t });
	setTimeout(() => get().toast === t && set({ toast: null }), action ? 9e3 : 5e3);
}
async function read(source, fetchSongs) {
	running?.abort();
	const job = running = new AbortController();
	const label = `Reading ${source.name}`;
	set({
		stage: "reading",
		source,
		problem: null,
		imported: null,
		progress: {
			label,
			done: 0,
			total: 0
		},
		plan: null,
		songs: /* @__PURE__ */ new Map()
	});
	try {
		const { tracks, skipped } = await fetchSongs((done, total) => set({ progress: {
			label,
			done,
			total
		} }), job.signal);
		if (job.signal.aborted) return;
		if (!tracks.length) {
			set({
				stage: "start",
				progress: null
			});
			return problem(new AppError("NOT_FOUND", `${source.name} has no songs to sort.`));
		}
		await sortNew(source, tracks, skipped);
	} catch (e) {
		if (running === job) set({
			stage: "start",
			progress: null
		});
		problem(e);
	}
}
async function sortNew(source, tracks, skipped) {
	const list = classify(await atlas(), tracks);
	const songs = new Map(list.map((s) => [s.track.id, s]));
	const plan = makePlan(list, {
		count: null,
		languages: get().languages
	});
	set({
		source,
		songs,
		plan,
		skipped,
		past: [],
		future: [],
		artistRules: {},
		count: null,
		touched: false,
		created: void 0,
		stage: "board",
		progress: null,
		open: plan.playlists[0]?.key ?? "",
		selected: /* @__PURE__ */ new Set(),
		query: ""
	});
	keepDraft();
}
var sortLiked = () => read({
	kind: "liked",
	name: "your Liked Songs"
}, (p, s) => likedSongs(api, p, s));
var sortPlaylist = (p) => read({
	kind: "playlist",
	id: p.id,
	name: p.name
}, (prog, s) => playlistSongs(api, p.id, prog, s));
async function sortLink(text) {
	const id = parsePlaylistLink(text);
	if (!id) return problem(new AppError("NOT_FOUND", "That isn't a Spotify playlist link. On Spotify, open the playlist, choose Share, then Copy link."));
	try {
		set({ problem: null });
		await sortPlaylist(await playlistInfo(api, id, get().user?.id ?? ""));
	} catch (e) {
		problem(e);
	}
}
function sortList(list) {
	return read({
		kind: "file",
		name: list.name
	}, async () => ({
		tracks: list.tracks,
		skipped: 0
	}));
}
function openText(text, fileName) {
	try {
		const lists = readText(text, fileName);
		set({ problem: null });
		if (lists.length === 1) sortList(lists[0]);
		else set({ imported: lists });
	} catch (e) {
		problem(e);
	}
}
async function openFiles(files) {
	const lists = [];
	try {
		for (const f of files) lists.push(...readText(await f.text(), f.name));
		set({ problem: null });
		if (lists.length === 1) await sortList(lists[0]);
		else set({ imported: lists });
	} catch (e) {
		problem(e);
	}
}
async function openSample() {
	await sortList({
		...readText(await (await fetch(chrome.runtime.getURL("sample.csv"))).text(), "sample.csv")[0],
		name: "the sample songs"
	});
}
function stop() {
	running?.abort();
	set({
		stage: get().plan ? "board" : "start",
		progress: null
	});
}
var startOver = () => {
	running?.abort();
	remove("draft");
	set({
		stage: "start",
		plan: null,
		songs: /* @__PURE__ */ new Map(),
		past: [],
		future: [],
		draft: null,
		source: null,
		problem: null,
		dialog: null,
		created: void 0,
		selected: /* @__PURE__ */ new Set()
	});
};
var draftTimer;
function keepDraft() {
	clearTimeout(draftTimer);
	return new Promise((done) => {
		draftTimer = setTimeout(async () => {
			const s = get();
			if (s.plan && s.source) {
				const draft = {
					source: s.source,
					tracks: [...s.songs.values()].map((x) => x.track),
					plan: s.plan,
					artistRules: s.artistRules,
					count: s.count,
					languages: s.languages,
					savedAt: Date.now(),
					...s.created ? { created: s.created } : {}
				};
				await save("draft", draft);
			}
			done();
		}, 250);
	});
}
async function resumeDraft() {
	const d = get().draft;
	if (!d) return;
	const songs = new Map(classify(await atlas(), d.tracks).map((s) => [s.track.id, s]));
	set({
		source: d.source,
		songs,
		plan: d.plan,
		artistRules: d.artistRules,
		count: d.count,
		languages: d.languages,
		created: d.created,
		past: [],
		future: [],
		touched: true,
		stage: "board",
		draft: null,
		open: d.plan.playlists[0]?.key ?? "",
		problem: null
	});
}
function apply(plan, patch = {}) {
	const s = get();
	if (!s.plan || plan === s.plan) return;
	const open = plan.playlists.some((p) => p.key === (patch.open ?? s.open)) || (patch.open ?? s.open) === "left-out" ? patch.open ?? s.open : plan.playlists[0]?.key ?? "";
	set({
		touched: true,
		selected: /* @__PURE__ */ new Set(),
		...patch,
		plan,
		open,
		past: [...s.past, s.plan].slice(-60),
		future: []
	});
	keepDraft();
}
function undo() {
	const s = get();
	const back = s.past[s.past.length - 1];
	if (!back || !s.plan) return;
	set({
		plan: back,
		past: s.past.slice(0, -1),
		future: [s.plan, ...s.future],
		selected: /* @__PURE__ */ new Set(),
		open: back.playlists.some((p) => p.key === s.open) ? s.open : back.playlists[0]?.key ?? ""
	});
	keepDraft();
}
function redo() {
	const s = get();
	const next = s.future[0];
	if (!next || !s.plan) return;
	set({
		plan: next,
		past: [...s.past, s.plan],
		future: s.future.slice(1),
		selected: /* @__PURE__ */ new Set(),
		open: next.playlists.some((p) => p.key === s.open) ? s.open : next.playlists[0]?.key ?? ""
	});
	keepDraft();
}
var artistKey = (s) => s.track.artists[0]?.id || s.track.artists[0]?.name || "";
function move(ids, key) {
	const s = get();
	if (!s.plan || !ids.length) return;
	if (key === "new") return newPlaylist(ids);
	if (key === "left-out") return leaveOut(ids);
	const target = s.plan.playlists.find((p) => p.key === key);
	if (!target) return;
	const from = new Set(ids.map((id) => findSong(s.plan, id)?.key));
	const artists = new Set(ids.map((id) => artistKey(s.songs.get(id))));
	apply(moveSongs(s.plan, ids, key));
	const what = ids.length === 1 ? `“${s.songs.get(ids[0]).track.name}”` : `${ids.length} songs`;
	if (artists.size === 1 && from.size === 1) {
		const who = [...artists][0];
		const rest = get().plan.playlists.filter((p) => p.key !== key).flatMap((p) => p.songs).filter((id) => artistKey(s.songs.get(id)) === who);
		const name = s.songs.get(ids[0]).track.artists[0].name;
		if (rest.length) return toast(`Moved ${what} to ${target.name}.`, {
			label: `Move ${name}'s other ${rest.length === 1 ? "song" : `${rest.length} songs`} too`,
			run: () => {
				apply(moveSongs(get().plan, rest, key), { artistRules: {
					...get().artistRules,
					[who]: key
				} });
				toast(`All of ${name} is in ${target.name} now.`, {
					label: "Undo",
					run: undo
				});
			}
		});
	}
	toast(`Moved ${what} to ${target.name}.`, {
		label: "Undo",
		run: undo
	});
}
/** From the check screen: an artist's songs go here, now and in later updates. */
function placeArtist(ids, who, key) {
	const s = get();
	if (!s.plan) return;
	apply(ids.every((id) => findSong(s.plan, id)?.key === key) ? confirm(s.plan, ids) : moveSongs(s.plan, ids, key), { artistRules: {
		...s.artistRules,
		[who]: key
	} });
}
/** From the check screen: a genre that was too small gets a playlist after all, with every song that was waiting for it. */
function giveOwnPlaylist(fam) {
	const s = get();
	if (!s.plan) return;
	const waiting = s.plan.unsure.filter((id) => s.songs.get(id).genre.fam === fam);
	const { name, emoji } = FAMILIES[fam];
	apply(confirm(pullOut(s.plan, {
		label: name,
		name,
		rule: { fams: [fam] },
		ids: waiting
	}, emoji).plan, waiting.filter((id) => s.songs.get(id).genre.sure >= 2)));
}
function leaveOut(ids) {
	const s = get();
	if (!s.plan) return;
	apply(leaveOut$1(s.plan, ids));
	toast(ids.length === 1 ? "Left out 1 song." : `Left out ${ids.length} songs.`, {
		label: "Undo",
		run: undo
	});
}
var looksRight = (ids) => get().plan && apply(confirm(get().plan, ids));
function rename(key, name) {
	if (get().plan) apply(rename$1(get().plan, key, name));
}
function newPlaylist(ids = []) {
	const s = get();
	if (!s.plan) return;
	const r = addPlaylist(s.plan, "New playlist", ids);
	apply(r.plan, { open: r.key });
}
function merge(from, into) {
	const s = get();
	if (!s.plan) return;
	const a = s.plan.playlists.find((p) => p.key === from);
	const b = s.plan.playlists.find((p) => p.key === into);
	if (!a || !b) return;
	const rules = Object.fromEntries(Object.entries(s.artistRules).map(([k, v]) => [k, v === from ? into : v]));
	apply(mergeInto(s.plan, from, into), {
		open: into,
		artistRules: rules
	});
	toast(`${a.name} is now part of ${b.name}.`, {
		label: "Undo",
		run: undo
	});
}
function removePlaylist(key) {
	const s = get();
	const p = s.plan?.playlists.find((x) => x.key === key);
	if (!s.plan || !p) return;
	apply(deletePlaylist(s.plan, key));
	toast(p.songs.length ? `Removed ${p.name}. Its ${p.songs.length} songs are under Left out.` : `Removed ${p.name}.`, {
		label: "Undo",
		run: undo
	});
}
function splitOff(o) {
	const s = get();
	if (!s.plan) return;
	const from = s.plan.playlists.find((p) => p.key === s.open);
	const fam = o.rule.fams?.[0];
	const r = pullOut(s.plan, o, fam !== void 0 ? FAMILIES[fam].emoji : from?.emoji ?? "🎵");
	const made = r.plan.playlists.find((p) => p.key === r.key);
	apply(r.plan);
	toast(`${made.name} has its own playlist now.`, {
		label: "Undo",
		run: undo
	});
}
/** Sort again with another number of playlists or another language setting. Undo brings hand edits back. */
function resort(patch) {
	const s = get();
	if (!s.plan) return;
	const count = patch.count === void 0 ? s.count : patch.count;
	const languages = patch.languages ?? s.languages;
	const edited = s.touched;
	const plan = makePlan([...s.songs.values()], {
		count,
		languages
	});
	apply(plan, {
		count,
		languages,
		touched: false,
		open: plan.playlists[0]?.key ?? ""
	});
	if (edited) toast("Sorted again from scratch, without your changes.", {
		label: "Bring my changes back",
		run: undo
	});
}
var describe = (source) => `Sorted from ${source.kind === "liked" ? "Liked Songs" : source.name} with Playlistr.`.slice(0, 280);
async function create() {
	const s = get();
	if (!s.plan || !s.source) return;
	if (!s.user && !await connect()) return;
	const job = running = new AbortController();
	const lists = s.plan.playlists.filter((p) => p.songs.length);
	const tracks = new Map([...s.songs].map(([id, x]) => [id, x.track]));
	set({
		stage: "creating",
		problem: null,
		progress: {
			label: lists[0]?.name ?? "",
			done: 0,
			total: lists.reduce((n, p) => n + p.songs.length, 0)
		}
	});
	try {
		const created = await createPlaylists(api, {
			playlists: lists,
			tracks,
			public: s.settings.publicPlaylists,
			emoji: s.settings.emoji,
			description: describe(s.source),
			created: s.created ?? {},
			signal: job.signal,
			onStep: async (c, done, total, name) => {
				set({
					created: c,
					progress: {
						label: name,
						done,
						total
					}
				});
				await saveCreated(c);
			}
		});
		await remember(created);
		set({
			stage: "done",
			progress: null,
			created
		});
		refreshPlaylists();
	} catch (e) {
		set({
			stage: "board",
			progress: null
		});
		problem(e);
	}
}
async function saveCreated(created) {
	const d = await load("draft");
	if (d) await save("draft", {
		...d,
		created
	});
}
/** Turns the finished sort into something that can be kept up to date. */
async function remember(created) {
	const s = get();
	const all = [...s.songs.values()].map((x) => x.track);
	const newest = all.reduce((m, t) => (t.added ?? "") > m ? t.added : m, "");
	const setups = [{
		id: crypto.randomUUID(),
		source: s.source,
		createdAt: Date.now(),
		playlists: s.plan.playlists.filter((p) => created[p.key]).map((p) => ({
			key: p.key,
			name: p.name,
			emoji: p.emoji,
			rules: p.rules,
			spotifyId: created[p.key].id,
			count: created[p.key].added
		})),
		artistRules: s.artistRules,
		syncedTo: newest || (/* @__PURE__ */ new Date()).toISOString(),
		syncedIds: all.filter((t) => (t.added ?? "") === newest).map((t) => t.id),
		auto: false
	}, ...s.setups];
	set({ setups });
	await save("setups", setups);
	await remove("draft");
}
async function putSetup(next) {
	const setups = get().setups.map((x) => x.id === next.id ? next : x);
	set({ setups });
	await save("setups", setups);
}
async function setAuto(id, auto) {
	const s = get().setups.find((x) => x.id === id);
	if (s) await putSetup({
		...s,
		auto
	});
}
async function lookForNew(id) {
	const setup = get().setups.find((x) => x.id === id);
	if (!setup) return;
	set((s) => ({
		found: {
			...s.found,
			[id]: "looking"
		},
		problem: null
	}));
	try {
		const found = await findNew(api, await atlas(), setup);
		set((s) => ({ found: {
			...s.found,
			[id]: found
		} }));
	} catch (e) {
		const err = toAppError(e);
		set((s) => ({ found: {
			...s.found,
			[id]: {
				code: err.code,
				message: err.message
			}
		} }));
	}
}
async function addFound(id) {
	const found = get().found[id];
	if (!found || found === "looking" || "code" in found) return;
	set((s) => ({ found: {
		...s.found,
		[id]: "looking"
	} }));
	try {
		const { setup, added } = await addNew(api, found);
		await putSetup(setup);
		set((s) => {
			const rest = { ...s.found };
			delete rest[id];
			return { found: rest };
		});
		toast(added === 1 ? "Added 1 song." : `Added ${added} songs.`);
	} catch (e) {
		const err = toAppError(e);
		set((s) => ({ found: {
			...s.found,
			[id]: {
				code: err.code,
				message: err.message
			}
		} }));
	}
}
/** Takes the playlists Playlistr made out of the person's Spotify library. */
async function deleteSetup(id, fromSpotify) {
	const setup = get().setups.find((x) => x.id === id);
	if (!setup) return;
	try {
		if (fromSpotify) {
			const ids = setup.playlists.map((p) => p.spotifyId);
			const there = await stillThere(api, ids);
			if (there.size) await removePlaylists(api, [...there]);
		}
		const setups = get().setups.filter((x) => x.id !== id);
		set({ setups });
		await save("setups", setups);
		toast(fromSpotify ? `Removed ${setup.playlists.length} playlists from Spotify.` : "Playlistr will leave those playlists alone.");
		if (get().stage === "done") startOver();
	} catch (e) {
		problem(e);
	}
}
async function canCleanUp() {
	return hasScopes(CLEANUP_SCOPES);
}
var allowCleanUp = () => connect(CLEANUP_SCOPES);
// node_modules/preact/jsx-runtime/dist/jsxRuntime.mjs
var f = Symbol.for("pv");
var o = 0;
function a(t, e, n$1, u, a, i) {
	e || (e = {});
	var c, l, p = e;
	if ("ref" in p && "function" != typeof t) for (l in p = {}, e) "ref" == l ? c = e[l] : p[l] = e[l];
	var s = {
		type: t,
		props: p,
		key: n$1,
		ref: c,
		__k: null,
		__: null,
		__b: 0,
		__e: null,
		__c: null,
		constructor: f,
		__v: --o,
		__i: -1,
		__u: 0
	};
	return (a || i) && (s.__source = a, s.__self = i), n.vnode && n.vnode(s), s;
}
// src/app/parts/bits.tsx
var count = (n, one, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;
/** Playlistr's mark: one pile of songs sorted into three. */
function Mark() {
	const col = (x, n, cls) => Array.from({ length: n }, (_, i) => /* @__PURE__ */ a("rect", {
		class: cls,
		x,
		y: 23 - i * 4.4,
		width: "7.4",
		height: "3",
		rx: ".7"
	}, i));
	return /* @__PURE__ */ a("svg", {
		class: "mark",
		viewBox: "0 0 28 28",
		width: "28",
		height: "28",
		"aria-hidden": "true",
		children: [
			col(1, 3, "m1"),
			col(10.3, 6, "m2"),
			col(19.6, 4, "m3")
		]
	});
}
/** A song's name: links back to Spotify and shows in full on hover, for when it's cut off. */
var SongLink = ({ track: t }) => t.uri ? /* @__PURE__ */ a("a", {
	href: `https://open.spotify.com/track/${t.id}`,
	target: "_blank",
	rel: "noreferrer",
	title: `${t.name}\nListen on Spotify`,
	draggable: false,
	children: t.name
}) : /* @__PURE__ */ a("span", {
	title: t.name,
	children: t.name
});
var Explicit = ({ track }) => track.explicit ? /* @__PURE__ */ a("span", {
	class: "explicit",
	role: "img",
	"aria-label": "explicit",
	children: "E"
}) : null;
/**
* Spotify's guidelines ask for its own logo next to what it supplies: black on light, white on dark, at least 70 pixels
* wide, never inside a sentence. Both files come from the "Full Logo" download on its design page. Until they are in
* src/app/brand/, the credit is plain text.
*/
var logos = /* #__PURE__ */ Object.assign({});
var onLight = logos["../brand/Full_Logo_Black_RGB.svg"];
var onDark = logos["../brand/Full_Logo_White_RGB.svg"];
var hasLogo = !!onLight && !!onDark;
var SpotifyCredit = ({ text }) => /* @__PURE__ */ a("a", {
	class: hasLogo ? "credit logo" : "credit",
	href: "https://open.spotify.com",
	target: "_blank",
	rel: "noreferrer",
	title: "Open Spotify",
	children: hasLogo ? /* @__PURE__ */ a($, { children: [/* @__PURE__ */ a("img", {
		class: "onlight",
		src: onLight,
		alt: "Spotify",
		width: "80",
		height: "22"
	}), /* @__PURE__ */ a("img", {
		class: "ondark",
		src: onDark,
		alt: "Spotify",
		width: "80",
		height: "22"
	})] }) : text
});
/** Spotify's rules: people accept the terms and see the privacy policy before they connect. Goes under every first Connect button. */
var Agreement = () => /* @__PURE__ */ a("p", {
	class: "hint",
	children: [
		"By connecting you agree to the",
		" ",
		/* @__PURE__ */ a("a", {
			href: LINKS.terms,
			target: "_blank",
			rel: "noreferrer",
			children: "terms of use"
		}),
		" ",
		"and",
		" ",
		/* @__PURE__ */ a("a", {
			href: LINKS.privacy,
			target: "_blank",
			rel: "noreferrer",
			children: "privacy policy"
		}),
		"."
	]
});
/** A modal that uses the browser's own dialog element, so Escape, focus and screen readers work by themselves. */
function Modal({ title, onClose, children, wide }) {
	const ref = _(null);
	y(() => {
		ref.current?.showModal();
	}, []);
	return /* @__PURE__ */ a("dialog", {
		ref,
		class: wide ? "modal wide" : "modal",
		"aria-labelledby": "modal-title",
		onClose,
		onClick: (e) => e.target === ref.current && ref.current?.close(),
		children: /* @__PURE__ */ a("div", {
			class: "modal-in",
			children: [/* @__PURE__ */ a("div", {
				class: "modal-head",
				children: [/* @__PURE__ */ a("h2", {
					id: "modal-title",
					children: title
				}), /* @__PURE__ */ a("button", {
					type: "button",
					class: "btn small",
					onClick: () => ref.current?.close(),
					children: "Close"
				})]
			}), children]
		})
	});
}
function Switch({ label, hint, on, onChange }) {
	return /* @__PURE__ */ a("label", {
		class: "switch",
		children: [/* @__PURE__ */ a("span", { children: [/* @__PURE__ */ a("span", {
			class: "switch-label",
			children: label
		}), hint && /* @__PURE__ */ a("span", {
			class: "hint",
			children: hint
		})] }), /* @__PURE__ */ a("input", {
			type: "checkbox",
			role: "switch",
			checked: on,
			onChange: (e) => onChange(e.currentTarget.checked)
		})]
	});
}
/** Row window for long lists that scroll with the page: only what can be seen is in the document. */
function useRows(total, height) {
	const ref = _(null);
	const [range, setRange] = s({
		from: 0,
		to: 30
	});
	y(() => {
		const look = () => {
			const el = ref.current;
			if (!el) return;
			const top = -el.getBoundingClientRect().top;
			const from = Math.max(0, Math.floor(top / height) - 6);
			const to = Math.min(total, Math.ceil((top + innerHeight) / height) + 6);
			setRange((r) => r.from === from && r.to === to ? r : {
				from,
				to: Math.max(to, from)
			});
		};
		look();
		addEventListener("scroll", look, { passive: true });
		addEventListener("resize", look);
		return () => {
			removeEventListener("scroll", look);
			removeEventListener("resize", look);
		};
	}, [total, height]);
	return {
		ref,
		...range
	};
}
// src/engine/split.ts
function splitOptions(songs, playlist) {
	const n = songs.length;
	const least = Math.max(4, Math.ceil(n * .03));
	const most = n * .85;
	const groups = (key) => {
		const m = /* @__PURE__ */ new Map();
		for (const s of songs) {
			const k = key(s);
			if (k !== null) (m.get(k) ?? m.set(k, []).get(k)).push(s);
		}
		return [...m].filter(([, v]) => v.length >= least && v.length <= most).sort((a, b) => b[1].length - a[1].length);
	};
	const base = playlist.rules.length === 1 ? playlist.rules[0] : {};
	const ids = (v) => v.map((s) => s.track.id);
	const mainFam = (v) => {
		const c = /* @__PURE__ */ new Map();
		for (const s of v) if (s.genre.fam >= 0) c.set(s.genre.fam, (c.get(s.genre.fam) ?? 0) + 1);
		return [...c].sort((a, b) => b[1] - a[1])[0]?.[0];
	};
	const plain = playlist.name.toLowerCase();
	const style = groups((s) => s.genre.style >= 0 ? s.genre.style : null).filter(([k]) => STYLES[k].toLowerCase() !== plain && !base.styles?.includes(k)).map(([k, v]) => {
		const fam = mainFam(v);
		return {
			label: STYLES[k],
			name: STYLES[k],
			rule: {
				...base,
				...fam !== void 0 ? { fams: [fam] } : {},
				styles: [k]
			},
			ids: ids(v)
		};
	});
	const language = groups((s) => {
		const l = s.genre.lang;
		const fam = FAMILIES[s.genre.fam]?.id ?? "";
		return l && l !== "en" && languageName(l) && !HOME[fam]?.includes(l) && !base.langs?.includes(l) ? l : null;
	}).map(([k, v]) => ({
		label: languageName(k),
		name: `${languageName(k)} ${playlist.name}`,
		rule: {
			...base,
			langs: [k]
		},
		ids: ids(v)
	}));
	const decade = groups((s) => s.track.album.year ? Math.floor(s.track.album.year / 10) * 10 : null).sort((a, b) => a[0] - b[0]).map(([k, v]) => ({
		label: `${k}s`,
		name: `${k}s ${playlist.name}`,
		rule: {
			...base,
			from: k,
			to: k + 9
		},
		ids: ids(v)
	}));
	return [
		{
			kind: "style",
			options: style
		},
		{
			kind: "language",
			options: language
		},
		{
			kind: "decade",
			options: decade
		}
	].filter((g) => g.options.length);
}
/** The few most useful splits: the two biggest sub-genres, the biggest language, the biggest decade. */
function bestSplits(groups) {
	const of = (k) => groups.find((g) => g.kind === k)?.options ?? [];
	const biggest = (o, n) => [...o].sort((a, b) => b.ids.length - a.ids.length).slice(0, n);
	return [
		...biggest(of("style"), 2),
		...biggest(of("language"), 1),
		...biggest(of("decade"), 1)
	];
}
// src/app/parts/Shelf.tsx
/**
* The library as a record shelf. Every song is a spine, every playlist a section behind its divider tab, and songs
* Playlistr only guessed at stick out until you've looked at them. Sections are buttons and drop targets; the spines are
* one canvas behind them, so when songs change place you see them slide there.
*/
var PITCH = 4;
var WIDTH = 3;
var PAD = 5;
var MOVE_MS = 620;
function hash(id) {
	let h = 0x811c9dc5;
	for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
	return (h ^ h >>> 13) >>> 0;
}
/** Which songs get a spine when there isn't room for all: an even sample, with guesses in their true proportion (at least one). */
function visible(songs, unsure, room) {
	if (songs.length <= room) return songs;
	const even = (from, n) => Array.from({ length: n }, (_, i) => from[Math.floor(i * from.length / n)]);
	const guesses = songs.filter((id) => unsure.has(id));
	const amber = guesses.length ? Math.max(1, Math.round(room * guesses.length / songs.length)) : 0;
	const pick = /* @__PURE__ */ new Set([...even(guesses, amber), ...even(songs.filter((id) => !unsure.has(id)), room - amber)]);
	return songs.filter((id) => pick.has(id));
}
/** Words stay whole, so "K-Pop" never breaks after its hyphen. */
var keepWords = (name) => name.split(" ").flatMap((w, i) => [i ? " " : "", /* @__PURE__ */ a("span", {
	class: "word",
	children: w
}, i)]);
function Shelf({ playlists, unsure, open, onOpen, onDrop }) {
	const box = _(null);
	const canvas = _(null);
	const shown = _(/* @__PURE__ */ new Map());
	/** Where every song stood last time, drawn or not, so a song that gets a spine only now still arrives from its old place. */
	const stood = _(/* @__PURE__ */ new Map());
	const frame = _(0);
	const layout = (animate) => {
		const el = box.current;
		const cv = canvas.current;
		if (!el || !cv) return;
		const W = el.clientWidth;
		const H = el.clientHeight;
		el.closest(".stick")?.classList.toggle("tall", H > innerHeight * .42);
		const dpr = window.devicePixelRatio || 1;
		if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
			cv.width = Math.round(W * dpr);
			cv.height = Math.round(H * dpr);
			animate = false;
		}
		const target = /* @__PURE__ */ new Map();
		const standing = /* @__PURE__ */ new Map();
		for (const bin of el.querySelectorAll("[data-bin]")) {
			const p = playlists.find((x) => x.key === bin.dataset["bin"]);
			const slot = bin.querySelector(".slot");
			if (!p || !slot) continue;
			const left = bin.offsetLeft + PAD;
			const base = bin.offsetTop + slot.offsetTop + slot.offsetHeight;
			const full = slot.offsetHeight;
			const here = {
				x: left + slot.offsetWidth / 2,
				base
			};
			for (const id of p.songs) standing.set(id, here);
			const room = Math.max(1, Math.floor((slot.offsetWidth - 10 + 1) / PITCH));
			visible(p.songs, unsure, room).forEach((id, i) => {
				const n = hash(id);
				const out = unsure.has(id);
				target.set(id, {
					x: left + i * PITCH,
					base,
					h: out ? full * .96 : full * (.56 + n % 100 / 100 * .18),
					tone: (n >>> 8) % 4,
					out
				});
				const before = stood.current.get(id);
				if (before && !shown.current.has(id)) shown.current.set(id, {
					...before,
					h: 0,
					tone: (n >>> 8) % 4,
					out
				});
			});
		}
		stood.current = standing;
		draw(cv, dpr, shown.current, target, animate);
	};
	const draw = (cv, dpr, from, to, animate) => {
		cancelAnimationFrame(frame.current);
		const css = getComputedStyle(cv);
		const tones = [
			1,
			2,
			3,
			4
		].map((i) => css.getPropertyValue(`--spine-${i}`).trim());
		const flag = css.getPropertyValue("--flag").trim();
		const ctx = cv.getContext("2d");
		const began = performance.now();
		const still = !animate || matchMedia("(prefers-reduced-motion: reduce)").matches;
		const start = new Map(from);
		const paint = (now) => {
			const t = still ? 1 : Math.min(1, (now - began) / MOVE_MS);
			const e = 1 - (1 - t) ** 3;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, cv.width, cv.height);
			const live = /* @__PURE__ */ new Map();
			for (const [id, b] of to) {
				const a = start.get(id) ?? {
					...b,
					h: 0
				};
				const s = {
					x: a.x + (b.x - a.x) * e,
					base: a.base + (b.base - a.base) * e,
					h: a.h + (b.h - a.h) * e,
					tone: b.tone,
					out: b.out
				};
				live.set(id, s);
				ctx.fillStyle = b.out ? flag : tones[b.tone];
				ctx.fillRect(s.x, s.base - s.h, WIDTH, s.h);
			}
			shown.current = live;
			if (t < 1) frame.current = requestAnimationFrame(paint);
		};
		paint(began);
	};
	d(() => layout(true), [playlists, unsure]);
	y(() => {
		const row = box.current?.parentElement;
		const tab = box.current?.querySelector("[aria-pressed=\"true\"]");
		if (!row || !tab || row.scrollWidth <= row.clientWidth) return;
		const left = tab.offsetLeft - 24;
		const right = tab.offsetLeft + tab.offsetWidth + 24;
		if (left < row.scrollLeft) row.scrollLeft = left;
		else if (right > row.scrollLeft + row.clientWidth) row.scrollLeft = right - row.clientWidth;
	}, [open, playlists]);
	y(() => {
		const again = () => layout(false);
		const watch = new ResizeObserver(again);
		watch.observe(box.current);
		const dark = matchMedia("(prefers-color-scheme: dark)");
		dark.addEventListener("change", again);
		const theme = new MutationObserver(again);
		theme.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["data-theme"]
		});
		document.fonts?.ready.then(again);
		return () => {
			watch.disconnect();
			dark.removeEventListener("change", again);
			theme.disconnect();
			cancelAnimationFrame(frame.current);
		};
	}, [playlists, unsure]);
	return /* @__PURE__ */ a("div", {
		class: "shelfrow",
		children: /* @__PURE__ */ a("div", {
			class: "shelf",
			ref: box,
			children: [/* @__PURE__ */ a("canvas", {
				ref: canvas,
				"aria-hidden": "true"
			}), playlists.map((p) => {
				const guesses = p.songs.reduce((n, id) => n + (unsure.has(id) ? 1 : 0), 0);
				return /* @__PURE__ */ a("button", {
					type: "button",
					class: "bin",
					"data-bin": p.key,
					style: { flexGrow: Math.max(1, p.songs.length) },
					"aria-pressed": open === p.key,
					onClick: () => onOpen(p.key),
					onDragOver: (e) => {
						if (!e.dataTransfer?.types.includes("text/playlistr")) return;
						e.preventDefault();
						e.currentTarget.classList.add("over");
					},
					onDragLeave: (e) => e.currentTarget.classList.remove("over"),
					onDrop: (e) => {
						e.preventDefault();
						e.currentTarget.classList.remove("over");
						onDrop(p.key);
					},
					children: [/* @__PURE__ */ a("span", {
						class: "tab",
						children: [/* @__PURE__ */ a("span", {
							class: "tabname",
							children: keepWords(p.name)
						}), /* @__PURE__ */ a("span", {
							class: "tabcount",
							children: [p.songs.length, /* @__PURE__ */ a("span", {
								class: "sr",
								children: ` songs${guesses ? `, ${guesses} to check` : ""}`
							})]
						})]
					}), /* @__PURE__ */ a("span", { class: "slot" })]
				}, p.key);
			})]
		})
	});
}
/** The same shelf before sorting: spines arrive as songs are read, or stand in for them on the start screen. */
function LooseShelf({ filled }) {
	const canvas = _(null);
	y(() => {
		const cv = canvas.current;
		const paint = () => {
			const W = cv.clientWidth;
			const H = cv.clientHeight;
			const dpr = window.devicePixelRatio || 1;
			cv.width = Math.round(W * dpr);
			cv.height = Math.round(H * dpr);
			const css = getComputedStyle(cv);
			const tones = [
				1,
				2,
				3,
				4
			].map((i) => css.getPropertyValue(`--spine-${i}`).trim());
			const ctx = cv.getContext("2d");
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, W, H);
			const n = Math.floor(W * Math.min(1, filled) / PITCH);
			for (let i = 0; i < n; i++) {
				const r = hash(`loose${i}`);
				const h = H * (.5 + r % 100 / 100 * .42);
				ctx.fillStyle = tones[(r >>> 8) % 4];
				ctx.fillRect(i * PITCH, H - h, WIDTH, h);
			}
		};
		paint();
		const watch = new ResizeObserver(paint);
		watch.observe(cv);
		return () => watch.disconnect();
	}, [filled]);
	return /* @__PURE__ */ a("div", {
		class: "loose",
		children: /* @__PURE__ */ a("canvas", {
			ref: canvas,
			"aria-hidden": "true"
		})
	});
}
// src/app/parts/SongList.tsx
var ROW$1 = 56;
function MoveTo({ label, playlists, current, onMove, leaveOut = true }) {
	return /* @__PURE__ */ a("select", {
		class: "btn small move",
		"aria-label": label,
		value: "",
		onChange: (e) => {
			const key = e.currentTarget.value;
			e.currentTarget.value = "";
			if (key) onMove(key);
		},
		children: [
			/* @__PURE__ */ a("option", {
				value: "",
				children: "Move to"
			}),
			playlists.filter((p) => p.key !== current).map((p) => /* @__PURE__ */ a("option", {
				value: p.key,
				children: p.name
			}, p.key)),
			/* @__PURE__ */ a("option", {
				value: "new",
				children: "New playlist"
			}),
			leaveOut && /* @__PURE__ */ a("option", {
				value: "left-out",
				children: "Leave out"
			})
		]
	});
}
function SongList({ ids, playlists, unsure, homeOf, leftOut }) {
	const songs = useApp((s) => s.songs);
	const selected = useApp((s) => s.selected);
	const open = useApp((s) => s.open);
	const { ref, from, to } = useRows(ids.length, ROW$1);
	const last = _(null);
	const shown = A(() => ids.slice(from, to), [
		ids,
		from,
		to
	]);
	const toggle = (index, range) => {
		const next = new Set(get().selected);
		const id = ids[index];
		if (range && last.current !== null) {
			const [a, b] = [Math.min(last.current, index), Math.max(last.current, index)];
			for (const x of ids.slice(a, b + 1)) next.add(x);
		} else if (next.has(id)) next.delete(id);
		else next.add(id);
		last.current = index;
		set({ selected: next });
	};
	return /* @__PURE__ */ a("div", {
		class: "rows",
		ref,
		style: { height: `${ids.length * ROW$1}px` },
		role: "list",
		children: shown.map((id, i) => /* @__PURE__ */ a(Row, {
			song: songs.get(id),
			index: from + i,
			selected: selected.has(id),
			unsure: unsure.has(id),
			home: homeOf?.get(id),
			playlists,
			current: homeOf ? homeOf.get(id)?.key : open,
			leftOut,
			onToggle: toggle
		}, id))
	});
}
function Row({ song, index, selected, unsure, home, playlists, current, leftOut, onToggle }) {
	const t = song.track;
	const artists = t.artists.map((a) => a.name).join(", ");
	const style = song.genre.style >= 0 ? STYLES[song.genre.style] : "";
	const lang = song.genre.lang && song.genre.lang !== "en" ? languageName(song.genre.lang) : "";
	return /* @__PURE__ */ a("div", {
		class: `row${selected ? " sel" : ""}`,
		role: "listitem",
		style: { transform: `translateY(${index * ROW$1}px)` },
		draggable: true,
		onDragStart: (e) => {
			const ids = get().selected.has(t.id) ? [...get().selected] : [t.id];
			e.dataTransfer.setData("text/playlistr", ids.join(","));
			e.dataTransfer.effectAllowed = "move";
			const ghost = document.getElementById("ghost");
			ghost.textContent = ids.length === 1 ? t.name : `${ids.length} songs`;
			e.dataTransfer.setDragImage(ghost, 14, 14);
			dragged = ids;
		},
		onClick: (e) => {
			if (!e.target.closest("a,select,input,label")) onToggle(index, e.shiftKey);
		},
		children: [
			/* @__PURE__ */ a("label", {
				class: "pick",
				children: /* @__PURE__ */ a("input", {
					type: "checkbox",
					checked: selected,
					"aria-label": `Select ${t.name} by ${artists}`,
					onClick: (e) => {
						e.preventDefault();
						onToggle(index, e.shiftKey);
					}
				})
			}),
			t.album.img ? /* @__PURE__ */ a("img", {
				class: "cover",
				src: t.album.img,
				alt: "",
				width: "40",
				height: "40",
				loading: "lazy",
				draggable: false
			}) : /* @__PURE__ */ a("span", { class: "cover" }),
			/* @__PURE__ */ a("div", {
				class: "who",
				children: [/* @__PURE__ */ a("span", {
					class: "titleline",
					children: [
						/* @__PURE__ */ a("span", {
							class: "title",
							children: /* @__PURE__ */ a(SongLink, { track: t })
						}),
						/* @__PURE__ */ a(Explicit, { track: t }),
						unsure && /* @__PURE__ */ a("span", {
							class: "guess",
							children: "guess"
						})
					]
				}), /* @__PURE__ */ a("span", {
					class: "artist",
					title: artists,
					children: artists
				})]
			}),
			/* @__PURE__ */ a("span", {
				class: "album",
				title: home ? home.name : t.album.name,
				children: home ? home.name : t.album.name
			}),
			/* @__PURE__ */ a("span", {
				class: "style",
				children: [lang, style].filter(Boolean).join(" ")
			}),
			/* @__PURE__ */ a(MoveTo, {
				label: `Move ${t.name}`,
				playlists,
				current: leftOut ? void 0 : current,
				leaveOut: !leftOut,
				onMove: (key) => move([t.id], key)
			})
		]
	});
}
/** Song ids being dragged. The drop event can't read custom data in every browser, so it's kept here too. */
var dragged = [];
var dropOn = (key) => {
	if (dragged.length) move(dragged, key);
	dragged = [];
};
// src/app/screens/Board.tsx
function Board() {
	const plan = useApp((s) => s.plan);
	const songs = useApp((s) => s.songs);
	const source = useApp((s) => s.source);
	const open = useApp((s) => s.open);
	const query = useApp((s) => s.query);
	const canUndo = useApp((s) => s.past.length > 0);
	const canRedo = useApp((s) => s.future.length > 0);
	const unsure = A(() => new Set(plan.unsure), [plan.unsure]);
	const current = plan.playlists.find((p) => p.key === open);
	const leftOut = open === "left-out" && plan.leftOut.length > 0;
	y(() => {
		const key = (e) => {
			const typing = e.target.matches?.("input:not([type=checkbox]),textarea");
			if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !typing) {
				e.preventDefault();
				if (e.shiftKey) redo();
				else undo();
			} else if (e.key === "Escape" && !document.querySelector("dialog[open]")) set({
				selected: /* @__PURE__ */ new Set(),
				...typing ? { query: "" } : {}
			});
		};
		addEventListener("keydown", key);
		return () => removeEventListener("keydown", key);
	}, []);
	const found = A(() => {
		const q = nameKey(query);
		if (!q) return null;
		const home = /* @__PURE__ */ new Map();
		for (const p of plan.playlists) for (const id of p.songs) home.set(id, p);
		return {
			ids: [...songs.values()].filter((s) => home.has(s.track.id) && (nameKey(s.track.name).includes(q) || s.track.artists.some((a) => nameKey(a.name).includes(q)))).map((s) => s.track.id),
			home
		};
	}, [
		query,
		plan,
		songs
	]);
	return /* @__PURE__ */ a($, { children: [
		/* @__PURE__ */ a("div", {
			class: "intro",
			children: [
				/* @__PURE__ */ a("h1", { children: [
					count(songs.size - plan.leftOut.length, "song"),
					" in ",
					count(plan.playlists.length, "playlist"),
					/* @__PURE__ */ a("span", {
						class: "from",
						children: [" from ", source.name]
					})
				] }),
				/* @__PURE__ */ a(Stepper, { n: plan.playlists.length }),
				/* @__PURE__ */ a("div", {
					class: "pair",
					children: [/* @__PURE__ */ a("button", {
						type: "button",
						class: "btn",
						disabled: !canUndo,
						onClick: undo,
						children: "Undo"
					}), /* @__PURE__ */ a("button", {
						type: "button",
						class: "btn",
						disabled: !canRedo,
						onClick: redo,
						children: "Redo"
					})]
				}),
				/* @__PURE__ */ a("button", {
					type: "button",
					class: "btn",
					onClick: () => set({ dialog: "options" }),
					children: "Options"
				})
			]
		}),
		/* @__PURE__ */ a("div", {
			class: "stick",
			children: /* @__PURE__ */ a(Shelf, {
				playlists: plan.playlists,
				unsure,
				open: query ? "" : open,
				onOpen: (key) => set({
					open: key,
					selected: /* @__PURE__ */ new Set(),
					query: ""
				}),
				onDrop: dropOn
			})
		}),
		/* @__PURE__ */ a(Guesses, {
			n: plan.unsure.length,
			leftOut: plan.leftOut.length,
			open
		}),
		/* @__PURE__ */ a("section", {
			class: "list",
			"aria-label": "Songs",
			children: found ? /* @__PURE__ */ a($, { children: [/* @__PURE__ */ a("div", {
				class: "listhead",
				children: [
					/* @__PURE__ */ a("h2", { children: count(found.ids.length, "match", "matches") }),
					/* @__PURE__ */ a(Credit, {}),
					/* @__PURE__ */ a(Search, {})
				]
			}), found.ids.length ? /* @__PURE__ */ a(SongList, {
				ids: found.ids,
				playlists: plan.playlists,
				unsure,
				homeOf: found.home
			}) : /* @__PURE__ */ a("p", {
				class: "empty",
				children: [
					"No song or artist here is called “",
					query,
					"”."
				]
			})] }) : leftOut ? /* @__PURE__ */ a($, { children: [/* @__PURE__ */ a("div", {
				class: "listhead",
				children: [
					/* @__PURE__ */ a("h2", { children: "Left out" }),
					/* @__PURE__ */ a("span", {
						class: "dim",
						children: [count(plan.leftOut.length, "song"), " that won't go in any playlist"]
					}),
					/* @__PURE__ */ a(Credit, {}),
					/* @__PURE__ */ a(Search, {})
				]
			}), /* @__PURE__ */ a(SongList, {
				ids: plan.leftOut,
				playlists: plan.playlists,
				unsure,
				leftOut: true
			})] }) : current ? /* @__PURE__ */ a(OnePlaylist, {
				playlist: current,
				all: plan.playlists,
				unsure
			}, current.key) : /* @__PURE__ */ a("p", {
				class: "empty",
				children: [
					"There are no playlists left.",
					" ",
					/* @__PURE__ */ a("button", {
						type: "button",
						class: "link",
						onClick: undo,
						children: "Undo the last change"
					})
				]
			})
		}),
		/* @__PURE__ */ a(BottomBar, {})
	] });
}
function Stepper({ n }) {
	const chosen = useApp((s) => s.count);
	return /* @__PURE__ */ a("div", {
		class: "stepper",
		role: "group",
		"aria-label": "Number of playlists",
		children: [
			/* @__PURE__ */ a("button", {
				type: "button",
				"aria-label": "Fewer playlists",
				disabled: n <= 1,
				onClick: () => resort({ count: n - 1 }),
				children: "−"
			}),
			/* @__PURE__ */ a("span", { children: count(n, "playlist") }),
			/* @__PURE__ */ a("button", {
				type: "button",
				"aria-label": "More playlists",
				disabled: n >= 40,
				onClick: () => resort({ count: n + 1 }),
				children: "+"
			}),
			chosen !== null && /* @__PURE__ */ a("button", {
				type: "button",
				class: "auto",
				onClick: () => resort({ count: null }),
				children: "Automatic"
			})
		]
	});
}
function Guesses({ n, leftOut, open }) {
	return /* @__PURE__ */ a("div", {
		class: "guesses",
		children: [n > 0 ? /* @__PURE__ */ a($, { children: [/* @__PURE__ */ a("p", { children: [
			/* @__PURE__ */ a("strong", { children: n === 1 ? "1 song sticks out." : `${n.toLocaleString()} songs stick out.` }),
			" Playlistr guessed where ",
			n === 1 ? "it goes" : "these go",
			"."
		] }), /* @__PURE__ */ a("button", {
			type: "button",
			class: "btn strong",
			onClick: () => set({
				stage: "check",
				selected: /* @__PURE__ */ new Set()
			}),
			children: ["Check ", n === 1 ? "it" : "them"]
		})] }) : /* @__PURE__ */ a("p", {
			class: "dim",
			children: "Nothing sticks out: every song is where it belongs, or where you put it."
		}), leftOut > 0 && /* @__PURE__ */ a("button", {
			type: "button",
			class: "btn right",
			"aria-pressed": open === "left-out",
			onClick: () => set({
				open: "left-out",
				query: "",
				selected: /* @__PURE__ */ new Set()
			}),
			children: ["Left out: ", leftOut]
		})]
	});
}
/** Credits Spotify right above the songs. Songs from a file didn't come from there. */
function Credit() {
	return useApp((s) => s.source?.kind !== "file") ? /* @__PURE__ */ a(SpotifyCredit, { text: "Songs from Spotify" }) : null;
}
function Search() {
	const query = useApp((s) => s.query);
	return /* @__PURE__ */ a("label", {
		class: "search",
		children: [/* @__PURE__ */ a("span", {
			class: "sr",
			children: "Find a song or artist"
		}), /* @__PURE__ */ a("input", {
			type: "search",
			placeholder: "Find a song or artist",
			value: query,
			onInput: (e) => set({
				query: e.currentTarget.value,
				selected: /* @__PURE__ */ new Set()
			})
		})]
	});
}
function OnePlaylist({ playlist: p, all, unsure }) {
	const songs = useApp((s) => s.songs);
	const credit = useApp((s) => s.source?.kind !== "file");
	const [more, setMore] = s(false);
	const list = A(() => p.songs.map((id) => songs.get(id)), [p.songs, songs]);
	const groups = A(() => splitOptions(list, p), [
		list,
		p.name,
		p.rules
	]);
	const best = bestSplits(groups);
	const total = groups.reduce((n, g) => n + g.options.length, 0);
	const ids = A(() => [...p.songs.filter((id) => unsure.has(id)), ...p.songs.filter((id) => !unsure.has(id))], [p.songs, unsure]);
	return /* @__PURE__ */ a($, { children: [
		/* @__PURE__ */ a("div", {
			class: "listhead",
			children: [
				/* @__PURE__ */ a(Name, { playlist: p }),
				/* @__PURE__ */ a("span", {
					class: "dim",
					children: count(p.songs.length, "song")
				}),
				all.length > 1 && /* @__PURE__ */ a("select", {
					class: "btn small",
					"aria-label": `Merge ${p.name} into another playlist`,
					value: "",
					onChange: (e) => {
						const into = e.currentTarget.value;
						e.currentTarget.value = "";
						if (into) merge(p.key, into);
					},
					children: [/* @__PURE__ */ a("option", {
						value: "",
						children: "Merge into"
					}), all.filter((x) => x.key !== p.key).map((x) => /* @__PURE__ */ a("option", {
						value: x.key,
						children: x.name
					}, x.key))]
				}),
				/* @__PURE__ */ a("button", {
					type: "button",
					class: "btn small",
					onClick: () => removePlaylist(p.key),
					children: "Remove"
				}),
				/* @__PURE__ */ a(Search, {})
			]
		}),
		(best.length > 0 || credit) && /* @__PURE__ */ a("div", {
			class: "splits",
			children: [
				best.length > 0 && /* @__PURE__ */ a("span", {
					class: "dim",
					children: "Split off"
				}),
				best.map((o) => /* @__PURE__ */ a("button", {
					type: "button",
					class: "chip",
					onClick: () => splitOff(o),
					children: [
						o.label,
						" ",
						/* @__PURE__ */ a("span", {
							class: "n",
							children: o.ids.length
						})
					]
				}, o.label)),
				total > best.length && /* @__PURE__ */ a("button", {
					type: "button",
					class: "chip quiet",
					onClick: () => setMore(true),
					children: [total - best.length, " more"]
				}),
				/* @__PURE__ */ a(Credit, {})
			]
		}),
		ids.length ? /* @__PURE__ */ a(SongList, {
			ids,
			playlists: all,
			unsure
		}) : /* @__PURE__ */ a("p", {
			class: "empty",
			children: "Drag songs onto this playlist's tab, or use Move to on any song."
		}),
		more && /* @__PURE__ */ a(Modal, {
			title: `Split ${p.name}`,
			onClose: () => setMore(false),
			children: groups.map((g) => /* @__PURE__ */ a("div", {
				class: "splitgroup",
				children: [/* @__PURE__ */ a("h3", { children: {
					style: "By sub-genre",
					language: "By language",
					decade: "By decade"
				}[g.kind] }), /* @__PURE__ */ a("div", {
					class: "splits",
					children: g.options.map((o) => /* @__PURE__ */ a("button", {
						type: "button",
						class: "chip",
						onClick: () => {
							setMore(false);
							splitOff(o);
						},
						children: [
							o.label,
							" ",
							/* @__PURE__ */ a("span", {
								class: "n",
								children: o.ids.length
							})
						]
					}, o.label))
				})]
			}, g.kind))
		})
	] });
}
/** The playlist's name, typed over in place. */
function Name({ playlist: p }) {
	const ref = _(null);
	const [text, setText] = s(p.name);
	y(() => setText(p.name), [p.name]);
	y(() => {
		if (p.name.startsWith("New playlist") && !p.named) ref.current?.select();
	}, []);
	const done = () => text.trim() ? rename(p.key, text) : setText(p.name);
	return /* @__PURE__ */ a("h2", {
		class: "name",
		children: /* @__PURE__ */ a("input", {
			ref,
			"aria-label": "Playlist name",
			value: text,
			maxLength: 100,
			size: Math.max(4, Math.min(34, text.length + 1)),
			onInput: (e) => setText(e.currentTarget.value),
			onBlur: () => text !== p.name && done(),
			onKeyDown: (e) => {
				if (e.key === "Enter") e.currentTarget.blur();
				if (e.key === "Escape") {
					setText(p.name);
					requestAnimationFrame(() => ref.current?.blur());
				}
			}
		})
	});
}
function BottomBar() {
	const plan = useApp((s) => s.plan);
	const selected = useApp((s) => s.selected);
	const user = useApp((s) => s.user);
	const source = useApp((s) => s.source);
	const partly = useApp((s) => !!s.created && Object.keys(s.created).length > 0);
	const songs = useApp((s) => s.songs);
	const n = plan.playlists.filter((p) => p.songs.length).length;
	const linked = A(() => [...songs.values()].some((s) => s.track.uri), [songs]);
	if (selected.size) {
		const ids = [...selected];
		return /* @__PURE__ */ a("div", {
			class: "bar",
			role: "region",
			"aria-label": "Selected songs",
			children: [
				/* @__PURE__ */ a("p", { children: /* @__PURE__ */ a("strong", { children: [count(ids.length, "song"), " selected"] }) }),
				/* @__PURE__ */ a("button", {
					type: "button",
					class: "btn",
					onClick: () => looksRight(ids),
					children: ["Fine where ", ids.length === 1 ? "it is" : "they are"]
				}),
				/* @__PURE__ */ a("button", {
					type: "button",
					class: "btn",
					onClick: () => newPlaylist(ids),
					children: "New playlist"
				}),
				/* @__PURE__ */ a(MoveTo, {
					label: "Move the selected songs",
					playlists: plan.playlists,
					onMove: (key) => move(ids, key)
				}),
				/* @__PURE__ */ a("button", {
					type: "button",
					class: "btn",
					onClick: () => set({ selected: /* @__PURE__ */ new Set() }),
					children: "Clear"
				})
			]
		});
	}
	const offline = source.kind === "file" && !user;
	return /* @__PURE__ */ a("div", {
		class: "bar",
		children: [
			/* @__PURE__ */ a("p", {
				class: "dim",
				children: partly ? "Some of these playlists are already on Spotify. Creating carries on where it stopped." : "Nothing has been added to Spotify yet."
			}),
			/* @__PURE__ */ a("button", {
				type: "button",
				class: "btn",
				onClick: startOver,
				children: "Start over"
			}),
			(offline || !linked) && /* @__PURE__ */ a("button", {
				type: "button",
				class: "btn main",
				disabled: !n,
				onClick: () => set({ stage: "done" }),
				children: ["Get ", count(n, "playlist")]
			}),
			!offline && linked && /* @__PURE__ */ a("button", {
				type: "button",
				class: "btn main",
				disabled: !n,
				onClick: () => void create(),
				children: partly ? "Finish creating" : `Create ${count(n, "playlist")}`
			})
		]
	});
}
// src/app/screens/Check.tsx
/** One unsure artist at a time: keep the guess or press the right playlist. Made to be done entirely with number keys. */
var REASON = {
	you: "",
	album: "",
	artist: "This artist makes more than one kind of music, or has too few releases on file to be sure.",
	name: "Found by name only, so it could be another artist with the same name.",
	heard: "No music database lists a genre, so this goes by what listeners play it next to.",
	guest: "Only a guest on the song is known.",
	title: "Going by words in the title.",
	library: "Going by who they share songs with in your library.",
	none: "Nothing is known about this artist, so this one is up to you."
};
var KEYS = "1234567890";
function Check() {
	const plan = useApp((s) => s.plan);
	const songs = useApp((s) => s.songs);
	const cases = A(() => {
		const m = /* @__PURE__ */ new Map();
		for (const id of get().plan.unsure) {
			const s = songs.get(id);
			const a = s.track.artists[0];
			const who = a.id || a.name;
			(m.get(who) ?? m.set(who, {
				who,
				name: a.name,
				songs: []
			}).get(who)).songs.push(s);
		}
		return [...m.values()].sort((a, b) => b.songs.length - a.songs.length);
	}, []);
	const [at, setAt] = s(0);
	const [done, setDone] = s([]);
	const now = cases[at];
	const home = now && plan.playlists.find((p) => p.songs.includes(now.songs[0].track.id));
	const g = now?.songs[0].genre;
	const alone = g && g.fam >= 0 && g.sure >= 2 && !home?.rules.some((r) => r.fams?.includes(g.fam)) ? g.fam : -1;
	const close = () => set({ stage: "board" });
	const onward = () => {
		set({ toast: null });
		setDone((d) => [...d, at]);
		const unsure = new Set(get().plan.unsure);
		let next = at + 1;
		while (cases[next] && !cases[next].songs.some((s) => unsure.has(s.track.id))) next++;
		setAt(next);
	};
	const answer = (key) => {
		if (!now) return;
		const ids = now.songs.map((s) => s.track.id);
		if (key === "left-out") leaveOut(ids);
		else placeArtist(ids, now.who, key);
		onward();
	};
	const own = () => {
		giveOwnPlaylist(alone);
		onward();
	};
	const back = () => {
		if (!done.length) return;
		undo();
		setAt(done[done.length - 1]);
		setDone((d) => d.slice(0, -1));
	};
	d(() => {
		const key = (e) => {
			if (e.ctrlKey || e.metaKey || e.altKey) return;
			if (e.key === "Escape") return close();
			if (e.key === "Backspace") {
				e.preventDefault();
				return back();
			}
			if (!now) return;
			const i = KEYS.indexOf(e.key);
			if (i >= 0 && plan.playlists[i]) answer(plan.playlists[i].key);
			else if (e.key === "Enter" && home && !e.target.closest("button")) answer(home.key);
			else if (e.key.toLowerCase() === "l") answer("left-out");
			else if (e.key.toLowerCase() === "n" && alone >= 0) own();
		};
		addEventListener("keydown", key);
		return () => removeEventListener("keydown", key);
	});
	if (!now || !g) return /* @__PURE__ */ a("div", {
		class: "narrow center",
		children: [
			/* @__PURE__ */ a("h1", { children: "That's all of them" }),
			/* @__PURE__ */ a("p", {
				class: "lead",
				children: [count(cases.length, "artist"), " checked. Playlistr remembers where you put them when it adds new songs later."]
			}),
			/* @__PURE__ */ a("button", {
				type: "button",
				class: "btn main",
				onClick: close,
				autofocus: true,
				children: "Back to the playlists"
			}),
			done.length > 0 && /* @__PURE__ */ a("button", {
				type: "button",
				class: "btn",
				onClick: back,
				children: "Back one"
			})
		]
	});
	const alike = alone >= 0 ? [...songs.values()].filter((s) => s.genre.fam === alone).length : 0;
	const facts = [g.lang && g.lang !== "en" ? languageName(g.lang) : "", g.style >= 0 ? STYLES[g.style] : ""].filter(Boolean).join(" ");
	return /* @__PURE__ */ a("div", {
		class: "narrow check",
		children: [
			/* @__PURE__ */ a("div", {
				class: "checktop",
				children: [/* @__PURE__ */ a("p", {
					class: "dim",
					children: [
						at + 1,
						" of ",
						count(cases.length, "artist")
					]
				}), /* @__PURE__ */ a("div", {
					class: "pair",
					children: [/* @__PURE__ */ a("button", {
						type: "button",
						class: "btn small",
						disabled: !done.length,
						onClick: back,
						children: "Back one"
					}), /* @__PURE__ */ a("button", {
						type: "button",
						class: "btn small",
						onClick: close,
						children: "Stop checking"
					})]
				})]
			}),
			/* @__PURE__ */ a("progress", {
				value: at,
				max: cases.length,
				"aria-label": "Artists checked"
			}),
			/* @__PURE__ */ a("h1", { children: now.name }, now.who),
			/* @__PURE__ */ a("p", {
				class: "lead",
				children: alone < 0 ? REASON[g.why] : `${alike === 1 ? "The only song" : `One of just ${alike} songs`} here filed under ${FAMILIES[alone].name}, too few for a playlist of ${alike === 1 ? "its" : "their"} own. This is the closest fit.`
			}),
			/* @__PURE__ */ a("ul", {
				class: "covers",
				children: [now.songs.slice(0, 5).map((s) => /* @__PURE__ */ a("li", { children: [s.track.album.img ? /* @__PURE__ */ a("img", {
					src: s.track.album.img,
					alt: "",
					width: "56",
					height: "56"
				}) : /* @__PURE__ */ a("span", { class: "cover big" }), /* @__PURE__ */ a("span", { children: [
					/* @__PURE__ */ a(SongLink, { track: s.track }),
					" ",
					/* @__PURE__ */ a(Explicit, { track: s.track }),
					/* @__PURE__ */ a("span", {
						class: "dim",
						children: s.track.album.name
					})
				] })] }, s.track.id)), now.songs.length > 5 && /* @__PURE__ */ a("li", {
					class: "dim",
					children: ["and ", count(now.songs.length - 5, "more song")]
				})]
			}),
			home && /* @__PURE__ */ a("button", {
				type: "button",
				class: "btn main",
				onClick: () => answer(home.key),
				children: [
					"Keep in ",
					home.name,
					" ",
					/* @__PURE__ */ a("kbd", { children: "Enter" })
				]
			}),
			/* @__PURE__ */ a("h2", {
				class: "ask",
				children: [
					"Or put ",
					now.songs.length === 1 ? "it" : "them",
					" in",
					facts ? /* @__PURE__ */ a("span", {
						class: "dim",
						children: [
							" (filed under ",
							facts,
							")"
						]
					}) : null
				]
			}),
			/* @__PURE__ */ a("div", {
				class: "choices",
				children: [
					alone >= 0 && /* @__PURE__ */ a("button", {
						type: "button",
						class: "btn",
						onClick: own,
						children: [
							"New playlist: ",
							FAMILIES[alone].name,
							" ",
							/* @__PURE__ */ a("kbd", { children: "N" })
						]
					}),
					plan.playlists.map((p, i) => p.key === home?.key ? null : /* @__PURE__ */ a("button", {
						type: "button",
						class: "btn",
						onClick: () => answer(p.key),
						children: [p.name, i < 10 && /* @__PURE__ */ a("kbd", { children: KEYS[i] })]
					}, p.key)),
					/* @__PURE__ */ a("button", {
						type: "button",
						class: "btn quiet",
						onClick: () => answer("left-out"),
						children: ["Leave out ", /* @__PURE__ */ a("kbd", { children: "L" })]
					})
				]
			})
		]
	});
}
// src/sync/follows.ts
async function followedArtists(api, onProgress, signal) {
	const out = [];
	let after;
	for (;;) {
		const page = await api.call("/me/following", {
			query: {
				type: "artist",
				limit: 50,
				after
			},
			...signal ? { signal } : {}
		});
		for (const a of page.artists.items) {
			const img = a.images?.length ? [...a.images].sort((x, y) => (x.width ?? 999) - (y.width ?? 999))[0].url : void 0;
			out.push({
				id: a.id,
				name: a.name,
				...img ? { img } : {}
			});
		}
		onProgress?.(out.length, page.artists.total);
		after = page.artists.cursors?.after ?? void 0;
		if (!after || !page.artists.items.length) return out;
	}
}
async function unfollow(api, ids, onDone, signal) {
	for (let i = 0; i < ids.length; i += 40) {
		const part = ids.slice(i, i + 40);
		await api.call("/me/library", {
			method: "DELETE",
			query: { uris: part.map((id) => `spotify:artist:${id}`).join(",") },
			...signal ? { signal } : {}
		});
		onDone(part);
	}
}
// src/app/screens/CleanUp.tsx
var ROW = 56;
function CleanUp() {
	const user = useApp((s) => s.user);
	const [allowed, setAllowed] = s(null);
	y(() => void canCleanUp().then(setAllowed), [user]);
	if (!user) return /* @__PURE__ */ a(Intro, { children: [/* @__PURE__ */ a("button", {
		type: "button",
		class: "btn main",
		onClick: () => void connect(),
		children: "Connect Spotify"
	}), /* @__PURE__ */ a(Agreement, {})] });
	if (allowed === null) return null;
	if (!allowed) return /* @__PURE__ */ a(Intro, { children: [/* @__PURE__ */ a("p", {
		class: "lead",
		children: "Spotify will ask you to let Playlistr see and unfollow the artists you follow. It never follows anyone for you."
	}), /* @__PURE__ */ a("button", {
		type: "button",
		class: "btn main",
		onClick: () => void allowCleanUp().then((ok) => ok && setAllowed(true)),
		children: "Allow it on Spotify"
	})] });
	return /* @__PURE__ */ a(Artists, {});
}
function Intro({ children }) {
	return /* @__PURE__ */ a("div", {
		class: "narrow",
		children: [
			/* @__PURE__ */ a("h1", { children: "Clean up who you follow" }),
			/* @__PURE__ */ a("p", {
				class: "lead",
				children: "See every artist you follow next to how many of their songs you've liked, and unfollow the ones you've moved on from."
			}),
			children
		]
	});
}
function Artists() {
	const [list, setList] = s(null);
	const [status, setStatus] = s("Loading the artists you follow");
	const [error, setError] = s("");
	const [q, setQ] = s("");
	const [genre, setGenre] = s("");
	const [unliked, setUnliked] = s(false);
	const [picked, setPicked] = s(/* @__PURE__ */ new Set());
	const [asking, setAsking] = s(false);
	const [working, setWorking] = s(false);
	const read = async (signal) => {
		setError("");
		setList(null);
		try {
			const artists = await followedArtists(api, (d, t) => setStatus(`Loading the artists you follow: ${d} of ${t}`), signal);
			const { tracks } = await likedSongs(api, (d, t) => setStatus(`Counting your liked songs: ${d.toLocaleString()} of ${t.toLocaleString()}`), signal);
			const likes = /* @__PURE__ */ new Map();
			for (const t of tracks) for (const a of t.artists) likes.set(a.id, (likes.get(a.id) ?? 0) + 1);
			const book = await atlas();
			setList(artists.map((a) => ({
				...a,
				liked: likes.get(a.id) ?? 0,
				genre: FAMILIES[(book.artist(a.id) ?? book.name(nameKey(a.name)))?.fam ?? -1]?.name ?? ""
			})).sort((a, b) => a.liked - b.liked || a.name.localeCompare(b.name)));
		} catch (e) {
			const err = toAppError(e);
			if (err.code !== "CANCELLED") setError(err.message);
		}
	};
	y(() => {
		const c = new AbortController();
		read(c.signal);
		return () => c.abort();
	}, []);
	const genres = A(() => [...new Set((list ?? []).map((a) => a.genre).filter(Boolean))].sort(), [list]);
	const shown = A(() => (list ?? []).filter((a) => (!q || nameKey(a.name).includes(nameKey(q))) && (!genre || a.genre === genre) && (!unliked || a.liked === 0)), [
		list,
		q,
		genre,
		unliked
	]);
	const { ref, from, to } = useRows(shown.length, ROW);
	if (error) return /* @__PURE__ */ a("div", {
		class: "narrow",
		children: [
			/* @__PURE__ */ a("h1", { children: "Clean up who you follow" }),
			/* @__PURE__ */ a("p", {
				class: "error",
				role: "alert",
				children: error
			}),
			/* @__PURE__ */ a("button", {
				type: "button",
				class: "btn",
				onClick: () => void read(new AbortController().signal),
				children: "Try again"
			})
		]
	});
	if (!list) return /* @__PURE__ */ a("div", {
		class: "narrow",
		children: [/* @__PURE__ */ a("h1", { children: "Clean up who you follow" }), /* @__PURE__ */ a("p", {
			class: "lead",
			role: "status",
			children: status
		})]
	});
	if (!list.length) return /* @__PURE__ */ a("div", {
		class: "narrow",
		children: [/* @__PURE__ */ a("h1", { children: "You don't follow any artists" }), /* @__PURE__ */ a("p", {
			class: "lead",
			children: "There's nothing to clean up."
		})]
	});
	const none = list.filter((a) => !a.liked).length;
	const toggle = (id) => {
		const next = new Set(picked);
		if (!next.delete(id)) next.add(id);
		setPicked(next);
	};
	const allPicked = shown.length > 0 && shown.every((a) => picked.has(a.id));
	const go = async () => {
		setWorking(true);
		const gone = /* @__PURE__ */ new Set();
		try {
			await unfollow(api, [...picked], (ids) => ids.forEach((id) => gone.add(id)));
			toast(`Unfollowed ${count(gone.size, "artist")}.`);
		} catch (e) {
			setError(toAppError(e).message);
		}
		setList((l) => (l ?? []).filter((a) => !gone.has(a.id)));
		setPicked(new Set([...picked].filter((id) => !gone.has(id))));
		setWorking(false);
		setAsking(false);
	};
	return /* @__PURE__ */ a($, { children: [
		/* @__PURE__ */ a("div", {
			class: "intro",
			children: /* @__PURE__ */ a("h1", { children: [
				"You follow ",
				count(list.length, "artist"),
				/* @__PURE__ */ a("span", {
					class: "from",
					children: none ? ` and have no liked songs from ${none.toLocaleString()} of them` : ""
				})
			] })
		}),
		/* @__PURE__ */ a("div", {
			class: "filters",
			children: [
				/* @__PURE__ */ a("label", {
					class: "search",
					children: [/* @__PURE__ */ a("span", {
						class: "sr",
						children: "Find an artist"
					}), /* @__PURE__ */ a("input", {
						type: "search",
						placeholder: "Find an artist",
						value: q,
						onInput: (e) => setQ(e.currentTarget.value)
					})]
				}),
				/* @__PURE__ */ a("select", {
					class: "btn",
					"aria-label": "Genre",
					value: genre,
					onChange: (e) => setGenre(e.currentTarget.value),
					children: [/* @__PURE__ */ a("option", {
						value: "",
						children: "All genres"
					}), genres.map((g) => /* @__PURE__ */ a("option", { children: g }, g))]
				}),
				/* @__PURE__ */ a("button", {
					type: "button",
					class: "btn",
					"aria-pressed": unliked,
					onClick: () => setUnliked(!unliked),
					children: "No liked songs"
				}),
				/* @__PURE__ */ a("button", {
					type: "button",
					class: "btn",
					disabled: !shown.length,
					onClick: () => setPicked((p) => allPicked ? new Set([...p].filter((id) => !shown.some((a) => a.id === id))) : /* @__PURE__ */ new Set([...p, ...shown.map((a) => a.id)])),
					children: [
						allPicked ? "Unselect" : "Select",
						" ",
						count(shown.length, "artist")
					]
				})
			]
		}),
		/* @__PURE__ */ a("section", {
			class: "list",
			"aria-label": "Artists you follow",
			children: shown.length ? /* @__PURE__ */ a("div", {
				class: "rows",
				ref,
				style: { height: `${shown.length * ROW}px` },
				role: "list",
				children: shown.slice(from, to).map((a$3, i) => /* @__PURE__ */ a("div", {
					class: `row artistrow${picked.has(a$3.id) ? " sel" : ""}`,
					role: "listitem",
					style: { transform: `translateY(${(from + i) * ROW}px)` },
					onClick: (e) => !e.target.closest("a,input,label") && toggle(a$3.id),
					children: [
						/* @__PURE__ */ a("label", {
							class: "pick",
							children: /* @__PURE__ */ a("input", {
								type: "checkbox",
								checked: picked.has(a$3.id),
								"aria-label": `Select ${a$3.name}`,
								onChange: () => toggle(a$3.id)
							})
						}),
						a$3.img ? /* @__PURE__ */ a("img", {
							class: "cover",
							src: a$3.img,
							alt: "",
							width: "40",
							height: "40",
							loading: "lazy"
						}) : /* @__PURE__ */ a("span", { class: "cover" }),
						/* @__PURE__ */ a("span", {
							class: "title",
							children: /* @__PURE__ */ a("a", {
								href: `https://open.spotify.com/artist/${a$3.id}`,
								target: "_blank",
								rel: "noreferrer",
								title: `${a$3.name}\nOpen Spotify`,
								children: a$3.name
							})
						}),
						/* @__PURE__ */ a("span", {
							class: "style",
							children: a$3.genre
						}),
						/* @__PURE__ */ a("span", {
							class: "album",
							children: a$3.liked ? count(a$3.liked, "liked song") : "No liked songs"
						})
					]
				}, a$3.id))
			}) : /* @__PURE__ */ a("p", {
				class: "empty",
				children: "No artist matches those filters."
			})
		}),
		/* @__PURE__ */ a("div", {
			class: "bar",
			children: [
				/* @__PURE__ */ a("p", {
					class: picked.size ? "" : "dim",
					children: picked.size ? /* @__PURE__ */ a("strong", { children: [count(picked.size, "artist"), " selected"] }) : "Pick the artists you no longer want to follow."
				}),
				picked.size > 0 && /* @__PURE__ */ a("button", {
					type: "button",
					class: "btn",
					onClick: () => setPicked(/* @__PURE__ */ new Set()),
					children: "Clear"
				}),
				/* @__PURE__ */ a("button", {
					type: "button",
					class: "btn main",
					disabled: !picked.size,
					onClick: () => setAsking(true),
					children: ["Unfollow ", picked.size ? count(picked.size, "artist") : ""]
				})
			]
		}),
		asking && /* @__PURE__ */ a(Modal, {
			title: `Unfollow ${count(picked.size, "artist")}?`,
			onClose: () => setAsking(false),
			children: [/* @__PURE__ */ a("p", { children: "They leave your library on Spotify. Your liked songs and playlists stay as they are. To follow someone again, open their page on Spotify." }), /* @__PURE__ */ a("div", {
				class: "ways",
				children: /* @__PURE__ */ a("button", {
					type: "button",
					class: "btn danger",
					disabled: working,
					onClick: () => void go(),
					children: working ? "Unfollowing" : `Unfollow ${count(picked.size, "artist")}`
				})
			})]
		})
	] });
}
// src/app/screens/Done.tsx
function Creating() {
	const p = useApp((s) => s.progress);
	return /* @__PURE__ */ a("div", {
		class: "reading",
		children: [
			/* @__PURE__ */ a("h1", { children: "Creating your playlists" }),
			/* @__PURE__ */ a("p", {
				class: "lead",
				role: "status",
				children: p ? `${p.label}: ${p.done.toLocaleString()} of ${count(p.total, "song")} added` : "Starting"
			}),
			/* @__PURE__ */ a(LooseShelf, { filled: p?.total ? p.done / p.total : 0 }),
			/* @__PURE__ */ a("button", {
				type: "button",
				class: "btn",
				onClick: stop,
				children: "Stop"
			})
		]
	});
}
function Done() {
	const created = useApp((s) => s.created);
	return created && Object.keys(created).length ? /* @__PURE__ */ a(OnSpotify, {}) : /* @__PURE__ */ a(TakeAway, {});
}
function OnSpotify() {
	const setup = useApp((s) => s.setups[0]);
	const [sure, setSure] = s(false);
	if (!setup) return null;
	const songs = setup.playlists.reduce((n, p) => n + p.count, 0);
	return /* @__PURE__ */ a("div", {
		class: "narrow",
		children: [
			/* @__PURE__ */ a("h1", { children: [count(setup.playlists.length, "new playlist"), " on Spotify"] }),
			/* @__PURE__ */ a("p", {
				class: "lead",
				children: [count(songs, "song"), " filed. They're in Your Library now."]
			}),
			/* @__PURE__ */ a("ul", {
				class: "made",
				children: setup.playlists.map((p) => /* @__PURE__ */ a("li", { children: [/* @__PURE__ */ a("a", {
					href: `https://open.spotify.com/playlist/${p.spotifyId}`,
					target: "_blank",
					rel: "noreferrer",
					children: p.name
				}), /* @__PURE__ */ a("span", {
					class: "dim",
					children: count(p.count, "song")
				})] }, p.key))
			}),
			setup.source.kind !== "file" && /* @__PURE__ */ a("div", {
				class: "panel",
				children: /* @__PURE__ */ a(Switch, {
					label: "Keep these up to date",
					hint: `When you add songs to ${setup.source.kind === "liked" ? "your Liked Songs" : setup.source.name}, Playlistr files them into these playlists a few times a day while your browser is open.`,
					on: setup.auto,
					onChange: (on) => void setAuto(setup.id, on)
				})
			}),
			/* @__PURE__ */ a("div", {
				class: "ways",
				children: [
					/* @__PURE__ */ a("button", {
						type: "button",
						class: "btn main",
						onClick: startOver,
						children: "Sort something else"
					}),
					setup.source.kind !== "file" && /* @__PURE__ */ a("button", {
						type: "button",
						class: "btn",
						onClick: () => go("updates"),
						children: "See all my sorts"
					}),
					sure ? /* @__PURE__ */ a("button", {
						type: "button",
						class: "btn danger",
						onClick: () => void deleteSetup(setup.id, true),
						children: [
							"Yes, remove ",
							count(setup.playlists.length, "playlist"),
							" from Spotify"
						]
					}) : /* @__PURE__ */ a("button", {
						type: "button",
						class: "btn quiet",
						onClick: () => setSure(true),
						children: "Undo: remove them from Spotify"
					})
				]
			})
		]
	});
}
var csvCell = (s) => /[",\n]/.test(s) ? `"${s.replace(/"/g, "\"\"")}"` : s;
function download(name, text) {
	const a = document.createElement("a");
	a.href = URL.createObjectURL(new Blob(["﻿", text], { type: "text/csv;charset=utf-8" }));
	a.download = name;
	a.click();
	setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
}
/** The whole plan as one CSV in the layout playlist-transfer apps read. */
function planCsv() {
	const { plan, songs } = get();
	const rows = [[
		"Track name",
		"Artist name",
		"Album",
		"Playlist name",
		"Type",
		"ISRC",
		"Spotify - id"
	]];
	for (const p of plan.playlists) for (const id of p.songs) {
		const t = songs.get(id).track;
		rows.push([
			t.name,
			t.artists.map((a) => a.name).join(", "),
			t.album.name,
			p.name,
			"Playlist",
			"",
			t.uri ? t.id : ""
		]);
	}
	return rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
}
/** For songs from a file: no connection needed, the person carries the playlists over by copy and paste. */
function TakeAway() {
	const plan = useApp((s) => s.plan);
	const songs = useApp((s) => s.songs);
	const [copied, setCopied] = s([]);
	const lists = plan.playlists.filter((p) => p.songs.length);
	const linked = lists.some((p) => p.songs.some((id) => songs.get(id).track.uri));
	const copy = async (key) => {
		const p = lists.find((x) => x.key === key);
		const links = p.songs.map((id) => songs.get(id).track).filter((t) => t.uri).map((t) => `https://open.spotify.com/track/${t.id}`);
		await navigator.clipboard.writeText(links.join("\n"));
		setCopied((c) => [...c, key]);
		toast(`Copied ${count(links.length, "song")} from ${p.name}.`);
	};
	return /* @__PURE__ */ a("div", {
		class: "narrow",
		children: [
			/* @__PURE__ */ a("h1", { children: [
				"Take ",
				count(lists.length, "playlist"),
				" with you"
			] }),
			linked ? /* @__PURE__ */ a($, { children: [/* @__PURE__ */ a("p", {
				class: "lead",
				children: "In the Spotify desktop app, make an empty playlist and click inside it. Copy a list here, then press Ctrl+V there (Cmd+V on a Mac). All its songs go in at once."
			}), /* @__PURE__ */ a("ul", {
				class: "made",
				children: lists.map((p) => /* @__PURE__ */ a("li", { children: [
					/* @__PURE__ */ a("span", { children: p.name }),
					/* @__PURE__ */ a("span", {
						class: "dim",
						children: count(p.songs.length, "song")
					}),
					/* @__PURE__ */ a("button", {
						type: "button",
						class: "btn small",
						onClick: () => void copy(p.key),
						children: copied.includes(p.key) ? "Copy again" : "Copy songs"
					})
				] }, p.key))
			})] }) : /* @__PURE__ */ a("p", {
				class: "lead",
				children: "Your file had no Spotify links, so these playlists travel as a CSV. TuneMyMusic and Soundiiz can turn it into playlists on Spotify, Apple Music, YouTube Music and others."
			}),
			/* @__PURE__ */ a("div", {
				class: "ways",
				children: [
					/* @__PURE__ */ a("button", {
						type: "button",
						class: linked ? "btn" : "btn main",
						onClick: () => download("Playlistr playlists.csv", planCsv()),
						children: "Download all as CSV"
					}),
					/* @__PURE__ */ a("button", {
						type: "button",
						class: "btn",
						onClick: () => set({ stage: "board" }),
						children: "Back to the playlists"
					}),
					/* @__PURE__ */ a("button", {
						type: "button",
						class: "btn quiet",
						onClick: startOver,
						children: "Sort something else"
					})
				]
			})
		]
	});
}
// src/app/screens/Settings.tsx
function SettingsDialog() {
	const user = useApp((s) => s.user);
	const settings = useApp((s) => s.settings);
	const [sure, setSure] = s(false);
	return /* @__PURE__ */ a(Modal, {
		title: "Settings",
		onClose: () => set({ dialog: null }),
		children: [
			/* @__PURE__ */ a("fieldset", {
				class: "themes",
				children: [/* @__PURE__ */ a("legend", { children: "Appearance" }), [
					"system",
					"light",
					"dark"
				].map((t) => /* @__PURE__ */ a("label", { children: [/* @__PURE__ */ a("input", {
					type: "radio",
					name: "theme",
					checked: settings.theme === t,
					onChange: () => void saveSettings({ theme: t })
				}), {
					system: "Same as my computer",
					light: "Light",
					dark: "Dark"
				}[t]] }, t))]
			}),
			/* @__PURE__ */ a("h3", { children: "Spotify account" }),
			user ? /* @__PURE__ */ a($, { children: [
				/* @__PURE__ */ a("p", { children: [
					"Connected as ",
					/* @__PURE__ */ a("strong", { children: user.name }),
					"."
				] }),
				sure ? /* @__PURE__ */ a("div", {
					class: "ways",
					children: [/* @__PURE__ */ a("button", {
						type: "button",
						class: "btn danger",
						onClick: () => void disconnect(),
						children: "Yes, disconnect and delete"
					}), /* @__PURE__ */ a("button", {
						type: "button",
						class: "btn",
						onClick: () => setSure(false),
						children: "Stay connected"
					})]
				}) : /* @__PURE__ */ a("button", {
					type: "button",
					class: "btn",
					onClick: () => setSure(true),
					children: "Disconnect"
				}),
				/* @__PURE__ */ a("p", {
					class: "hint",
					children: [
						"Disconnecting deletes everything Playlistr has stored on this computer. Playlists on Spotify stay. You can also remove Playlistr's access on",
						" ",
						/* @__PURE__ */ a("a", {
							href: LINKS.spotifyApps,
							target: "_blank",
							rel: "noreferrer",
							children: "Spotify's apps page"
						}),
						"."
					]
				})
			] }) : /* @__PURE__ */ a($, { children: [/* @__PURE__ */ a("button", {
				type: "button",
				class: "btn",
				onClick: () => void connect(),
				children: "Connect Spotify"
			}), /* @__PURE__ */ a(Agreement, {})] }),
			/* @__PURE__ */ a("h3", { children: "About" }),
			/* @__PURE__ */ a("p", {
				class: "hint",
				children: [
					"Playlistr ",
					chrome.runtime.getManifest().version,
					" by SIVON Inc. It isn't made or endorsed by Spotify. Genres come from a table built from Discogs, MusicBrainz, Wikidata and ListenBrainz data, all in the public domain."
				]
			}),
			/* @__PURE__ */ a("ul", {
				class: "links",
				children: [
					/* @__PURE__ */ a("li", { children: /* @__PURE__ */ a("a", {
						href: LINKS.privacy,
						target: "_blank",
						rel: "noreferrer",
						children: "Privacy policy"
					}) }),
					/* @__PURE__ */ a("li", { children: /* @__PURE__ */ a("a", {
						href: LINKS.terms,
						target: "_blank",
						rel: "noreferrer",
						children: "Terms of use"
					}) }),
					/* @__PURE__ */ a("li", { children: /* @__PURE__ */ a("a", {
						href: "licenses.txt",
						target: "_blank",
						rel: "noreferrer",
						children: "Licences"
					}) }),
					/* @__PURE__ */ a("li", { children: /* @__PURE__ */ a("a", {
						href: LINKS.source,
						target: "_blank",
						rel: "noreferrer",
						children: "Source code"
					}) }),
					/* @__PURE__ */ a("li", { children: /* @__PURE__ */ a("a", {
						href: LINKS.support,
						children: "contact@sivoninc.com"
					}) })
				]
			})
		]
	});
}
function OptionsDialog() {
	const languages = useApp((s) => s.languages);
	const settings = useApp((s) => s.settings);
	const close = () => set({ dialog: null });
	return /* @__PURE__ */ a(Modal, {
		title: "Options",
		onClose: close,
		children: [
			/* @__PURE__ */ a(Switch, {
				label: "Give languages their own playlist",
				hint: "Greek Hip-Hop next to Hip-Hop, once there are enough songs. Changing this sorts again.",
				on: languages,
				onChange: (on) => resort({ languages: on })
			}),
			/* @__PURE__ */ a(Switch, {
				label: "Put an emoji in playlist names",
				hint: "On Spotify, Hip-Hop becomes 🎤 Hip-Hop.",
				on: settings.emoji,
				onChange: (on) => void saveSettings({ emoji: on })
			}),
			/* @__PURE__ */ a(Switch, {
				label: "Make the playlists public",
				hint: "Off: only you see them on your profile.",
				on: settings.publicPlaylists,
				onChange: (on) => void saveSettings({ publicPlaylists: on })
			}),
			/* @__PURE__ */ a("div", {
				class: "ways",
				children: [/* @__PURE__ */ a("button", {
					type: "button",
					class: "btn",
					onClick: () => download("Playlistr playlists.csv", planCsv()),
					children: "Download as CSV"
				}), /* @__PURE__ */ a("button", {
					type: "button",
					class: "btn",
					onClick: startOver,
					children: "Start over"
				})]
			})
		]
	});
}
// src/app/screens/Start.tsx
function Start() {
	const user = useApp((s) => s.user);
	const draft = useApp((s) => s.draft);
	const imported = useApp((s) => s.imported);
	const [file, setFile] = s(false);
	const drop = (e) => {
		const files = [...e.dataTransfer?.files ?? []];
		if (!files.length) return;
		e.preventDefault();
		openFiles(files);
	};
	return /* @__PURE__ */ a("div", {
		class: "start",
		onDragOver: (e) => e.dataTransfer?.types.includes("Files") && e.preventDefault(),
		onDrop: drop,
		children: [
			draft && /* @__PURE__ */ a("div", {
				class: "draft",
				children: [
					/* @__PURE__ */ a("p", { children: [
						/* @__PURE__ */ a("strong", { children: "You have an unfinished sort." }),
						" ",
						count(draft.tracks.length, "song"),
						" from ",
						draft.source.name,
						", in ",
						count(draft.plan.playlists.length, "playlist"),
						"."
					] }),
					/* @__PURE__ */ a("button", {
						type: "button",
						class: "btn strong",
						onClick: () => void resumeDraft(),
						children: "Carry on"
					}),
					/* @__PURE__ */ a("button", {
						type: "button",
						class: "btn",
						onClick: startOver,
						children: "Discard it"
					})
				]
			}),
			user ? /* @__PURE__ */ a(Choose, { onFile: () => setFile(true) }) : /* @__PURE__ */ a(Welcome, { onFile: () => setFile(true) }),
			file && !imported && /* @__PURE__ */ a(FromFile, { onClose: () => setFile(false) }),
			imported && /* @__PURE__ */ a(Modal, {
				title: "Which list should Playlistr sort?",
				onClose: () => set({ imported: null }),
				children: /* @__PURE__ */ a("ul", {
					class: "picklist",
					children: [...imported].sort((a, b) => b.tracks.length - a.tracks.length).map((l, i) => /* @__PURE__ */ a("li", { children: /* @__PURE__ */ a("button", {
						type: "button",
						class: "btn",
						onClick: () => void sortList(l),
						children: [
							l.name,
							" ",
							/* @__PURE__ */ a("span", {
								class: "n",
								children: count(l.tracks.length, "song")
							})
						]
					}) }, i))
				})
			})
		]
	});
}
function Welcome({ onFile }) {
	const [busy, setBusy] = s(false);
	const go = async () => {
		setBusy(true);
		await connect();
		setBusy(false);
	};
	return /* @__PURE__ */ a($, { children: [
		/* @__PURE__ */ a("div", {
			class: "hero",
			children: [
				/* @__PURE__ */ a("h1", { children: "Your liked songs, filed by genre" }),
				/* @__PURE__ */ a("p", {
					class: "lead",
					children: "Playlistr reads your Liked Songs, files each one under its genre and shows you the playlists. You fix what you like, then press Create. Until then nothing on Spotify changes."
				}),
				/* @__PURE__ */ a("div", {
					class: "ways",
					children: [
						/* @__PURE__ */ a("button", {
							type: "button",
							class: "btn main",
							disabled: busy,
							onClick: () => void go(),
							children: busy ? "Waiting for Spotify" : "Connect Spotify"
						}),
						/* @__PURE__ */ a("button", {
							type: "button",
							class: "btn",
							onClick: onFile,
							children: "Sort songs from a file"
						}),
						/* @__PURE__ */ a("button", {
							type: "button",
							class: "btn quiet",
							onClick: () => void openSample(),
							children: "See it with sample songs"
						})
					]
				}),
				/* @__PURE__ */ a(Agreement, {}),
				/* @__PURE__ */ a("p", {
					class: "hint",
					children: "For now Spotify only lets invited accounts connect. Sorting from a file works for everyone."
				})
			]
		}),
		/* @__PURE__ */ a(LooseShelf, { filled: 1 }),
		/* @__PURE__ */ a("p", {
			class: "under dim",
			children: "Sorting happens on this computer. Your songs are never sent anywhere else."
		})
	] });
}
function Choose({ onFile }) {
	const playlists = useApp((s) => s.playlists);
	const [q, setQ] = s("");
	const [link, setLink] = s("");
	const shown = A(() => (playlists ?? []).filter((p) => p.total > 0 && nameKey(p.name).includes(nameKey(q))), [playlists, q]);
	return /* @__PURE__ */ a($, { children: [/* @__PURE__ */ a("div", {
		class: "hero",
		children: [/* @__PURE__ */ a("h1", { children: "What should Playlistr sort?" }), /* @__PURE__ */ a("div", {
			class: "ways",
			children: [/* @__PURE__ */ a("button", {
				type: "button",
				class: "btn main",
				onClick: () => void sortLiked(),
				children: "Sort my Liked Songs"
			}), /* @__PURE__ */ a("button", {
				type: "button",
				class: "btn",
				onClick: onFile,
				children: "Sort songs from a file"
			})]
		})]
	}), /* @__PURE__ */ a("section", {
		class: "own",
		"aria-label": "Your playlists",
		children: [
			/* @__PURE__ */ a("div", {
				class: "listhead",
				children: [/* @__PURE__ */ a("h2", { children: "Or one of your playlists" }), playlists && playlists.length > 8 && /* @__PURE__ */ a("label", {
					class: "search",
					children: [/* @__PURE__ */ a("span", {
						class: "sr",
						children: "Find a playlist"
					}), /* @__PURE__ */ a("input", {
						type: "search",
						placeholder: "Find a playlist",
						value: q,
						onInput: (e) => setQ(e.currentTarget.value)
					})]
				})]
			}),
			!playlists ? /* @__PURE__ */ a("p", {
				class: "dim",
				role: "status",
				children: "Loading your playlists"
			}) : shown.length ? /* @__PURE__ */ a("ul", {
				class: "tiles",
				children: shown.map((p) => /* @__PURE__ */ a("li", { children: [p.img ? /* @__PURE__ */ a("img", {
					class: "cover big",
					src: p.img,
					alt: "",
					width: "48",
					height: "48",
					loading: "lazy"
				}) : /* @__PURE__ */ a("span", { class: "cover big" }), /* @__PURE__ */ a("div", {
					class: "who",
					children: [/* @__PURE__ */ a("button", {
						type: "button",
						title: p.name,
						onClick: () => void sortPlaylist(p),
						children: p.name
					}), /* @__PURE__ */ a("p", {
						class: "dim",
						children: [
							count(p.total, "song"),
							!p.mine && p.owner ? `, by ${p.owner}` : "",
							" ",
							/* @__PURE__ */ a("a", {
								href: `https://open.spotify.com/playlist/${p.id}`,
								target: "_blank",
								rel: "noreferrer",
								children: ["Open Spotify", /* @__PURE__ */ a("span", {
									class: "sr",
									children: [": ", p.name]
								})]
							})
						]
					})]
				})] }, p.id))
			}) : /* @__PURE__ */ a("p", {
				class: "dim",
				children: q ? `No playlist is called “${q}”.` : "You don't have any playlists with songs yet."
			}),
			/* @__PURE__ */ a("form", {
				class: "bylink",
				onSubmit: (e) => {
					e.preventDefault();
					sortLink(link);
				},
				children: [/* @__PURE__ */ a("label", {
					for: "link",
					children: "Someone else's public playlist"
				}), /* @__PURE__ */ a("div", { children: [/* @__PURE__ */ a("input", {
					id: "link",
					type: "text",
					placeholder: "Paste its Spotify link",
					value: link,
					onInput: (e) => setLink(e.currentTarget.value)
				}), /* @__PURE__ */ a("button", {
					type: "submit",
					class: "btn",
					disabled: !link.trim(),
					children: "Sort it"
				})] })]
			})
		]
	})] });
}
function FromFile({ onClose }) {
	const input = _(null);
	const [text, setText] = s("");
	return /* @__PURE__ */ a(Modal, {
		title: "Sort songs from a file",
		onClose,
		children: [
			/* @__PURE__ */ a("p", { children: "Files are read on this computer. Any of these work:" }),
			/* @__PURE__ */ a("ul", {
				class: "formats",
				children: [
					/* @__PURE__ */ a("li", { children: [
						/* @__PURE__ */ a("strong", { children: "Spotify's data download." }),
						" Ask for your account data on ",
						/* @__PURE__ */ a("a", {
							href: LINKS.dataExport,
							target: "_blank",
							rel: "noreferrer",
							children: "Spotify's privacy page"
						}),
						". When it arrives, choose YourLibrary.json for your Liked Songs or Playlist1.json for your playlists."
					] }),
					/* @__PURE__ */ a("li", { children: [/* @__PURE__ */ a("strong", { children: "A CSV" }), " from Exportify, TuneMyMusic, Soundiiz or any app that exports title and artist columns. This is the way in from Apple Music, YouTube Music and others."] }),
					/* @__PURE__ */ a("li", { children: [/* @__PURE__ */ a("strong", { children: "A plain list" }), " with one song per line, written as Artist - Title."] })
				]
			}),
			/* @__PURE__ */ a("input", {
				ref: input,
				class: "sr",
				id: "file",
				type: "file",
				multiple: true,
				accept: ".json,.csv,.tsv,.txt",
				onChange: (e) => void openFiles([...e.currentTarget.files ?? []])
			}),
			/* @__PURE__ */ a("label", {
				for: "file",
				class: "btn main filebtn",
				children: "Choose a file"
			}),
			/* @__PURE__ */ a("label", {
				class: "paste",
				for: "paste",
				children: "Or paste songs here"
			}),
			/* @__PURE__ */ a("textarea", {
				id: "paste",
				rows: 5,
				placeholder: "Daft Punk - One More Time\nQueen - Bohemian Rhapsody",
				value: text,
				onInput: (e) => setText(e.currentTarget.value)
			}),
			/* @__PURE__ */ a("button", {
				type: "button",
				class: "btn",
				disabled: !text.trim(),
				onClick: () => openText(text, "Pasted songs"),
				children: "Sort these songs"
			})
		]
	});
}
function Reading() {
	const p = useApp((s) => s.progress);
	const share = p?.total ? p.done / p.total : 0;
	return /* @__PURE__ */ a("div", {
		class: "reading",
		children: [
			/* @__PURE__ */ a("h1", { children: p?.label ?? "Reading" }),
			/* @__PURE__ */ a("p", {
				class: "lead",
				role: "status",
				children: p?.total ? `${p.done.toLocaleString()} of ${count(p.total, "song")}` : "Asking Spotify for the list"
			}),
			/* @__PURE__ */ a(LooseShelf, { filled: share }),
			/* @__PURE__ */ a("button", {
				type: "button",
				class: "btn",
				onClick: stop,
				children: "Stop"
			})
		]
	});
}
// src/app/screens/Updates.tsx
var when = (t) => new Date(t).toLocaleDateString(void 0, {
	day: "numeric",
	month: "long",
	year: "numeric"
});
var ago = (t) => {
	const min = Math.round((Date.now() - t) / 6e4);
	if (min < 2) return "just now";
	if (min < 60) return `${min} minutes ago`;
	if (min < 2880) return `${count(Math.round(min / 60), "hour")} ago`;
	return `${Math.round(min / 1440)} days ago`;
};
function Updates() {
	const setups = useApp((s) => s.setups).filter((s) => s.source.kind !== "file");
	const user = useApp((s) => s.user);
	if (!setups.length) return /* @__PURE__ */ a("div", {
		class: "narrow",
		children: [
			/* @__PURE__ */ a("h1", { children: "Keep playlists up to date" }),
			/* @__PURE__ */ a("p", {
				class: "lead",
				children: "Once you've created playlists, Playlistr can file the songs you like next into the same ones. You haven't created any yet."
			}),
			/* @__PURE__ */ a("button", {
				type: "button",
				class: "btn main",
				onClick: () => go("sort"),
				children: "Sort some songs first"
			})
		]
	});
	return /* @__PURE__ */ a("div", {
		class: "narrow",
		children: [
			/* @__PURE__ */ a("h1", { children: "Keep playlists up to date" }),
			!user && /* @__PURE__ */ a("div", {
				class: "draft",
				children: [/* @__PURE__ */ a("p", { children: "Playlistr isn't connected to Spotify, so nothing is being updated." }), /* @__PURE__ */ a("button", {
					type: "button",
					class: "btn strong",
					onClick: () => void connect(),
					children: "Connect Spotify"
				})]
			}),
			setups.map((s) => /* @__PURE__ */ a(Setup, { setup: s }, s.id))
		]
	});
}
function Setup({ setup }) {
	const found = useApp((s) => s.found[setup.id]);
	const user = useApp((s) => s.user);
	const [removing, setRemoving] = s(false);
	const from = setup.source.kind === "liked" ? "Liked Songs" : setup.source.name;
	const looking = found === "looking";
	return /* @__PURE__ */ a("section", {
		class: "panel setup",
		children: [
			/* @__PURE__ */ a("h2", { children: from }),
			/* @__PURE__ */ a("p", {
				class: "dim",
				children: [
					count(setup.playlists.length, "playlist"),
					", created ",
					when(setup.createdAt),
					".",
					setup.lastRun ? setup.lastRun.error ? ` The last update failed ${ago(setup.lastRun.at)}: ${setup.lastRun.error}` : ` Last updated ${ago(setup.lastRun.at)}, ${count(setup.lastRun.added, "song")} added.` : ""
				]
			}),
			/* @__PURE__ */ a("ul", {
				class: "names",
				children: setup.playlists.map((p) => /* @__PURE__ */ a("li", { children: /* @__PURE__ */ a("a", {
					href: `https://open.spotify.com/playlist/${p.spotifyId}`,
					target: "_blank",
					rel: "noreferrer",
					children: p.name
				}) }, p.key))
			}),
			/* @__PURE__ */ a(Switch, {
				label: "Update by itself",
				hint: "A few times a day while your browser is open.",
				on: setup.auto,
				onChange: (on) => void setAuto(setup.id, on)
			}),
			found && !looking && "code" in found && /* @__PURE__ */ a("p", {
				class: "error",
				role: "alert",
				children: found.message
			}),
			found && !looking && !("code" in found) && /* @__PURE__ */ a(Found, { found }),
			/* @__PURE__ */ a("div", {
				class: "ways",
				children: [(!found || looking || "code" in found) && /* @__PURE__ */ a("button", {
					type: "button",
					class: "btn strong",
					disabled: looking || !user,
					onClick: () => void lookForNew(setup.id),
					children: looking ? "Looking for new songs" : "Look for new songs"
				}), /* @__PURE__ */ a("button", {
					type: "button",
					class: "btn quiet",
					onClick: () => setRemoving(true),
					children: "Remove"
				})]
			}),
			removing && /* @__PURE__ */ a(Modal, {
				title: `Remove the playlists from ${from}?`,
				onClose: () => setRemoving(false),
				children: [/* @__PURE__ */ a("p", { children: [
					"You can take these ",
					count(setup.playlists.length, "playlist"),
					" out of your Spotify library, or keep them there and only stop updating them. Your songs and Liked Songs stay as they are either way."
				] }), /* @__PURE__ */ a("div", {
					class: "ways",
					children: [/* @__PURE__ */ a("button", {
						type: "button",
						class: "btn danger",
						disabled: !user,
						onClick: () => void deleteSetup(setup.id, true).then(() => setRemoving(false)),
						children: "Remove from Spotify"
					}), /* @__PURE__ */ a("button", {
						type: "button",
						class: "btn",
						onClick: () => void deleteSetup(setup.id, false).then(() => setRemoving(false)),
						children: "Keep them, stop updating"
					})]
				})]
			})
		]
	});
}
var SongNames = ({ songs }) => /* @__PURE__ */ a($, { children: songs.map((s, i) => /* @__PURE__ */ a("span", { children: [
	i ? ", " : "",
	/* @__PURE__ */ a(SongLink, { track: s.track }),
	" ",
	/* @__PURE__ */ a(Explicit, { track: s.track }),
	" (",
	s.track.artists[0].name,
	")"
] }, s.track.id)) });
function Found({ found }) {
	const total = found.placed.reduce((n, p) => n + p.songs.length, 0);
	return /* @__PURE__ */ a("div", {
		class: "found",
		children: [
			/* @__PURE__ */ a("p", { children: /* @__PURE__ */ a("strong", { children: total ? `${count(total, "new song")}, ready to file` : "Nothing new to file" }) }),
			found.placed.map((p) => /* @__PURE__ */ a("div", {
				class: "foundrow",
				children: [/* @__PURE__ */ a("span", {
					class: "foundname",
					children: p.name
				}), /* @__PURE__ */ a("span", {
					class: "dim",
					children: /* @__PURE__ */ a(SongNames, { songs: p.songs })
				})]
			}, p.key)),
			found.homeless.length > 0 && /* @__PURE__ */ a("p", {
				class: "dim",
				children: [
					count(found.homeless.length, "song"),
					" ",
					found.homeless.length === 1 ? "doesn't" : "don't",
					" fit any of these playlists and will be skipped: ",
					/* @__PURE__ */ a(SongNames, { songs: found.homeless })
				]
			}),
			found.gone.length > 0 && /* @__PURE__ */ a("p", {
				class: "dim",
				children: [
					"You deleted ",
					found.gone.join(", "),
					" on Spotify, so ",
					found.gone.length === 1 ? "it is" : "they are",
					" left alone."
				]
			}),
			total > 0 && /* @__PURE__ */ a("button", {
				type: "button",
				class: "btn main",
				onClick: () => void addFound(found.setup.id),
				children: ["Add ", count(total, "song")]
			})
		]
	});
}
// src/app/App.tsx
var TABS = [
	["sort", "Sort"],
	["updates", "Keep updated"],
	["cleanup", "Clean up"]
];
function App() {
	const ready = useApp((s) => s.ready);
	const tab = useApp((s) => s.tab);
	const stage = useApp((s) => s.stage);
	const theme = useApp((s) => s.settings.theme);
	const dialog = useApp((s) => s.dialog);
	const toast = useApp((s) => s.toast);
	y(() => void start(), []);
	y(() => {
		if (theme === "system") delete document.documentElement.dataset["theme"];
		else document.documentElement.dataset["theme"] = theme;
	}, [theme]);
	y(() => scrollTo(0, 0), [tab, stage]);
	if (!ready) return null;
	return /* @__PURE__ */ a($, { children: [
		/* @__PURE__ */ a("header", {
			class: "site",
			children: [
				/* @__PURE__ */ a("a", {
					class: "brand",
					href: "#sort",
					onClick: (e) => {
						e.preventDefault();
						go("sort");
					},
					children: [/* @__PURE__ */ a(Mark, {}), "Playlistr"]
				}),
				/* @__PURE__ */ a("nav", {
					"aria-label": "Main",
					children: TABS.map(([id, name]) => /* @__PURE__ */ a("button", {
						type: "button",
						"aria-current": tab === id ? "page" : void 0,
						onClick: () => go(id),
						children: name
					}, id))
				}),
				/* @__PURE__ */ a("button", {
					type: "button",
					class: "plain",
					onClick: () => set({ dialog: "settings" }),
					children: "Settings"
				})
			]
		}),
		/* @__PURE__ */ a("main", { children: [/* @__PURE__ */ a(Trouble, {}), tab === "updates" ? /* @__PURE__ */ a(Updates, {}) : tab === "cleanup" ? /* @__PURE__ */ a(CleanUp, {}) : {
			start: /* @__PURE__ */ a(Start, {}),
			reading: /* @__PURE__ */ a(Reading, {}),
			board: /* @__PURE__ */ a(Board, {}),
			check: /* @__PURE__ */ a(Check, {}),
			creating: /* @__PURE__ */ a(Creating, {}),
			done: /* @__PURE__ */ a(Done, {})
		}[stage]] }),
		/* @__PURE__ */ a("footer", {
			class: "site",
			children: [/* @__PURE__ */ a("p", { children: [
				"Songs, covers and playlists are supplied by",
				" ",
				/* @__PURE__ */ a("a", {
					href: "https://open.spotify.com",
					target: "_blank",
					rel: "noreferrer",
					children: "Spotify"
				}),
				"."
			] }), hasLogo && /* @__PURE__ */ a(SpotifyCredit, { text: "Spotify" })]
		}),
		/* @__PURE__ */ a("div", {
			class: "toasts",
			role: "status",
			"aria-live": "polite",
			children: toast && /* @__PURE__ */ a("div", {
				class: "toast",
				children: [/* @__PURE__ */ a("span", { children: toast.text }), toast.action && /* @__PURE__ */ a("button", {
					type: "button",
					class: "btn small",
					onClick: () => {
						set({ toast: null });
						toast.action.run();
					},
					children: toast.action.label
				})]
			})
		}),
		dialog === "settings" && /* @__PURE__ */ a(SettingsDialog, {}),
		dialog === "options" && /* @__PURE__ */ a(OptionsDialog, {}),
		/* @__PURE__ */ a("div", {
			id: "ghost",
			"aria-hidden": "true"
		})
	] });
}
function Trouble() {
	const p = useApp((s) => s.problem);
	if (!p) return null;
	return /* @__PURE__ */ a("div", {
		class: "trouble",
		role: "alert",
		children: [
			/* @__PURE__ */ a("p", { children: p.message }),
			p.code === "SIGNED_OUT" || p.code === "SIGN_IN_FAILED" || p.code === "SIGN_IN_CANCELLED" || p.code === "MISSING_SCOPE" ? /* @__PURE__ */ a("button", {
				type: "button",
				class: "btn strong",
				onClick: () => void connect(),
				children: "Connect Spotify"
			}) : null,
			p.code === "NOT_INVITED" && /* @__PURE__ */ a("a", {
				class: "btn",
				href: `${LINKS.support}%20invitation`,
				children: "Ask for an invitation"
			}),
			/* @__PURE__ */ a("button", {
				type: "button",
				class: "btn",
				onClick: () => set({ problem: null }),
				children: "Dismiss"
			})
		]
	});
}
// src/app/main.tsx
J(/* @__PURE__ */ a(App, {}), document.getElementById("app"));

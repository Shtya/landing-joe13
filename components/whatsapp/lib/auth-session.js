'use client';
// JOE13 replacement for So7baFit's lib/auth-session.js.
// So7baFit kept access/refresh tokens from its own login. In JOE13 the dashboard session
// (cookie j13_dash) is the login, and /api/v1/joe13/session turns it into the token the
// WhatsApp screen sends. utils/axios.js (copied unchanged) calls these on a 401.

let refreshing = null;

function locale() {
	if (typeof window === 'undefined') return 'en';
	const first = window.location.pathname.split('/')[1];
	return first === 'ar' ? 'ar' : 'en';
}

/** The dashboard login, coming back to this page afterwards. */
export function authPath() {
	return `/${locale()}/dashboard/login`;
}

export function dropSessionTokens() {
	try {
		['accessToken', 'refreshToken', 'user'].forEach(key => localStorage.removeItem(key));
	} catch {
		/* storage disabled */
	}
}

/** Stores the token and user the copied screen reads from localStorage. */
export function storeSession(data) {
	localStorage.setItem('accessToken', data.accessToken);
	localStorage.removeItem('refreshToken');
	localStorage.setItem('user', JSON.stringify(data.user));
	window.dispatchEvent(new Event('app:user-updated'));
}

/**
 * Asks for a fresh token while the dashboard session lasts; null when it has ended.
 * Throws when WhatsApp itself does not answer: the person is still signed in, so callers
 * must not send them to the login page.
 */
export function refreshSession() {
	if (refreshing) return refreshing;
	refreshing = (async () => {
		try {
			const res = await fetch('/api/v1/joe13/session', { credentials: 'same-origin', cache: 'no-store' });
			if (res.status === 401 || res.status === 403) return null;
			if (!res.ok) throw new Error(`WhatsApp is not available (${res.status})`);
			const data = await res.json();
			if (!data?.accessToken) return null;
			storeSession(data);
			return data.accessToken;
		} finally {
			setTimeout(() => {
				refreshing = null;
			}, 0);
		}
	})();
	return refreshing;
}

/** The dashboard session cookie is set by JOE13's login; nothing to sync. */
export async function syncSessionCookie() {
	return true;
}

export function renewSessionCookieIfOld() {
	return Promise.resolve(false);
}

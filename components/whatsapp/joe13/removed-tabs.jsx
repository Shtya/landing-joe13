'use client';
// JOE13 has only the chats tab of So7baFit's WhatsApp page. The other tabs' lazy imports
// point here: the module resolves to empty components, and loadTabData sends any other
// tab back to chats, so none of these is ever shown.

/** Tabs this page can open: the chats tab and the views it opens itself. */
export const JOE13_WORKSPACE_TABS = new Set(['chats', 'groups', 'channels', 'accounts', 'settings', 'profile', 'agent', 'typing']);

function RemovedTab() {
	return null;
}

const removedModule = new Proxy({ __esModule: true }, {
	get: (target, key) => (key in target ? target[key] : key === 'then' ? undefined : RemovedTab),
});

export function joe13RemovedTab() {
	return Promise.resolve(removedModule);
}

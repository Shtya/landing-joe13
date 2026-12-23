// JOE13's second round of changes: hidden parts, the plus inside the search, one theme with the dashboard.
// Applied after wa-front-edits-2.cjs.
const parts = [
W => ({
	[W + 'whatsapp-workspace.jsx']: [
		{ why: 'no Habits chat in JOE13', find: "const showHabits = !showcaseOnly && !worksForOwner && !(accountId && !selectedAccount);", replace: "const showHabits = false; // not used in JOE13" },
		{ why: '"Have WhatsApp open now" is hidden for now', find: '{isAdmin && !showcaseOnly ? (\n												<TeamPresenceButton', replace: '{SHOW_TEAM_PRESENCE && isAdmin && !showcaseOnly ? (\n												<TeamPresenceButton' },
		{ why: '"Have WhatsApp open now" is hidden for now', find: "import ProfilePage from '../../../../joe13/ProfilePage';", replace: "import ProfilePage from '../../../../joe13/ProfilePage';\n\n// JOE13: the button that lists who has WhatsApp open now. Hidden for now; true brings it back.\nconst SHOW_TEAM_PRESENCE = false;" },
		{ why: 'the chat list is resized from its edge, never collapsed', find: /\t{11}<button\n\t{12}type="button"\n\t{12}onClick=\{\(\) => \{\n\t{13}setChatListCollapsed\(true\);\n[\s\S]*?\n\t{11}<\/button>\n/, replace: '' },
		{ why: 'the chat list is resized from its edge, never collapsed', find: "			return window.localStorage.getItem(WHATSAPP_CHAT_LIST_COLLAPSED_KEY) === '1';", replace: '			return false; // JOE13: no collapse button, so never start collapsed' },
		{ why: 'the plus sits inside the search field', find: /(\t{10}<\/WaChatSearchInput>\n)\t{10}<\/div>\n(\t{10}<button\n\t{11}type="button"\n\t{11}className="wa-contacts-plus"\n[\s\S]*?\n\t{10}<\/button>\n)(?=\t{9}<\/div>\n\t{9}<div className="mb-1\.5 hidden)/, replace: '$1$2										</div>\n' },
		{ why: 'the plus sits inside the search field', find: /(\t{11}<\/WaChatSearchInput>\n)\t{10}<\/label>\n(\t{10}<button\n\t{11}type="button"\n\t{11}className="wa-contacts-plus"\n[\s\S]*?\n\t{10}<\/button>\n)/, replace: '$1$2										</label>\n' },
		{ why: 'JOE13 colours', find: "t.voiceChanger, '#14B8A6']", replace: "t.voiceChanger, '#3B82F6']" },
	],
}),
W => ({
  'app/[locale]/theme.jsx': [
    { why: 'light / dark follows the dashboard instead of its own setting',
      find: `		const savedMode = localStorage.getItem('app-theme-mode');
		if (savedMode === 'dark' || savedMode === 'light') {
			setModeState(savedMode);
		}
	}, []);`,
      replace: `		// JOE13: light or dark is the dashboard's own choice, read from <html data-theme>.
		const follow = () => setModeState(document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
		follow();
		const watch = new MutationObserver(follow);
		watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
		return () => watch.disconnect();
	}, []);` },
    { why: 'switching inside WhatsApp switches the whole dashboard',
      find: `		localStorage.setItem('app-theme-mode', value);`,
      replace: `		localStorage.setItem('j13-theme', value);
		document.documentElement.setAttribute('data-theme', value);` },
  ],
}),
];
module.exports = W => Object.assign({}, ...parts.map(part => part(W)));

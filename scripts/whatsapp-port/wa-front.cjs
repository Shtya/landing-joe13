#!/usr/bin/env node
// Copies So7baFit's WhatsApp chats tab into JOE13 (components/whatsapp/<same path as So7baFit src>).
// Files are copied as they are; only the changes listed here are made, each checked to apply.
//   node wa-front.cjs <So7baFit frontend/src> <JOE13 root> <file list> <overlay dir>
const fs = require('fs'), path = require('path');
const [, , SRC, ROOT, LIST, OVERLAY] = process.argv;
const DEST = path.join(ROOT, 'components', 'whatsapp');
const files = fs.readFileSync(LIST, 'utf8').split(/\r?\n/).filter(Boolean);
const norm = p => p.replace(/\\/g, '/');
const HEADER = f => `// Copied from So7baFit frontend/src/${f} for JOE13 (see WHATSAPP_PORT.md).\n`;
const W = 'app/[locale]/dashboard/whatsapp/';

/** Other tabs of So7baFit's WhatsApp page; JOE13 has the chats tab only. */
const REMOVED_LAZY = [
	'../email-memo/EmailMemoWorkspace', '@/components/smart-document/DocumentEditorWorkspace',
	'./WhatsAppReportsTab', './WhatsAppBoardTab', './fake-chat/FakeChatStudio', './WhatsAppWalletTab',
	'./outfit/WhatsAppOutfitTab', './quran/WhatsAppQuranTab', './WhatsAppAdhkarTab', './learn/LearnWorkspace',
	'./tickets/TicketsTab', './WhatsAppReadingTab', './WhatsAppPromptsTab',
	'./WhatsAppOnlineTab',
];
const JOE13_TABS = ['chats', 'groups', 'channels', 'accounts', 'settings', 'profile', 'agent', 'typing'];

const EDITS = {
	[W + 'whatsapp-workspace-client.jsx']: [
		{ why: 'one loading screen', find: `import { Loader2 } from 'lucide-react';
`, replace: `import { useLocale } from 'next-intl';
import OpeningScreen from '../../../../joe13/OpeningScreen';

const Opening = () => <OpeningScreen locale={useLocale()} />;
` },
		{ why: 'one loading screen', find: `	loading: () => (
		<div className="flex h-full min-h-[60vh] w-full items-center justify-center" aria-busy="true">
			<Loader2 size={22} className="animate-spin text-slate-400" />
		</div>
	),
});
`, replace: `	loading: Opening,
});
` },
	],
	[W + 'whatsapp-workspace.jsx']: [
		{ why: 'one loading screen', find: `				<div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6">
					<div className="wa-loading-mark">
						<Loader2 size={26} className="animate-spin" />
					</div>
					<p className="text-sm font-medium text-[#667781]">
						{t.loading || (locale === 'ar' ? 'جارِ التحميل…' : 'Loading…')}
					</p>
				</div>
`, replace: `				<OpeningScreen locale={locale} />
` },
		...REMOVED_LAZY.map(spec => ({ find: `import('${spec}')`, replace: `joe13RemovedTab('${spec}')`, count: spec === '../email-memo/EmailMemoWorkspace' ? 2 : 1 })),
		{
			why: 'removed tabs resolve to an empty component',
			find: `import WhatsAppAccountLinkPanel from './WhatsAppAccountLinkPanel';`,
			replace: `import WhatsAppAccountLinkPanel from './WhatsAppAccountLinkPanel';\nimport { JOE13_WORKSPACE_TABS, joe13RemovedTab } from '../../../../joe13/removed-tabs';\nimport { useDashboardNav } from '../../../../joe13/dashboard-nav';\nimport LinkScreen from '../../../../joe13/LinkScreen';\nimport OpeningScreen from '../../../../joe13/OpeningScreen';\nimport ThemeSwitch from '../../../../joe13/ThemeSwitch';`,
		},
		{
			why: 'only the chats tab (and the views it opens) can be saved or linked with ?tab=',
			find: /const WHATSAPP_PERSISTED_TABS = new Set\(\[[^\]]*\]\);/,
			replace: `const WHATSAPP_PERSISTED_TABS = new Set([${JOE13_TABS.map(t => `'${t}'`).join(', ')}]);`,
		},
		{
			why: 'any other tab falls back to chats',
			find: `		const notAllowed =\n			tab === 'online' ||`,
			replace: `		const notAllowed =\n			!JOE13_WORKSPACE_TABS.has(tab) ||\n			tab === 'online' ||`,
		},
		...['showBoard={showBoard}', 'showFakeChat={!showcaseOnly && fakeChatAllowed}', 'showWallet={!showcaseOnly}',
			'showOutfit={!showcaseOnly && !worksForOwner}', 'showQuran={!showcaseOnly}', 'showAdhkar={!showcaseOnly}',
			'showDocuments={!showcaseOnly && isAdmin}', 'showLearn={!showcaseOnly}', 'showPrompts={!showcaseOnly}']
			.map(find => ({ find, replace: find.replace(/=\{.*\}$/, '={false}'), count: 1, why: 'rail: other tabs hidden' })),
		{
			why: 'no service worker in JOE13 (it would cover the whole site): browser notifications while the page is open',
			find: "if (!canUseServiceWorker || process.env.NODE_ENV === 'development') {",
			replace: "if (!canUseServiceWorker || process.env.NODE_ENV === 'development' || !process.env.NEXT_PUBLIC_WHATSAPP_WEB_PUSH) {",
		},
		{ find: 'showUpdates={seesWholeAccount}', replace: 'showUpdates={false}', count: 2, why: 'rail and mobile nav: no Updates tab' },
		{
			why: 'the sections are in the dashboard sidebar, not in a rail of their own',
			find: /				<WhatsAppDesktopRail\n[\s\S]*?\n				\/>\n/,
			replace: `				{deciding ? <OpeningScreen locale={locale} /> : null}
				{needsLink ? (
					<LinkScreen
						locale={locale}
						qr={qr}
						expired={qrExpired}
						busy={accountBusy || accounts.length === 0 || (!qrExpired && ['connecting', 'qr_pending'].includes(selectedAccount?.status))}
						canLink={canManageWhatsApp || isAdmin}
						onRefresh={() => {
							setQrExpired(false);
							void connectAccount(undefined, { force: true, mode: 'qr' });
						}}
						onUsePhone={() => {
							setActiveTab('accounts');
							setLinkMode('phone');
						}}
					/>
				) : null}
`,
		},
		{ find: `import WhatsAppDesktopRail from './WhatsAppDesktopRail';\n`, replace: '', why: 'no rail' },
		{
			why: 'the full-page code replaces the chats while no number is linked',
			find: `			<div className={\`wa-web-main min-h-0 flex-1 max-[769px]:min-h-0 \${`,
			replace: `			<div hidden={coverChats} style={coverChats ? { display: 'none' } : undefined} className={\`wa-web-main min-h-0 flex-1 max-[769px]:min-h-0 \${`,
		},
		{
			why: 'no number linked and nothing saved to show; and tell the dashboard sidebar which section is open',
			find: `	if (!tabReady || !activeTab) {
`,
			replace: `	// Chats or the full-page code: decided once, before either is drawn, so they never follow each other.
	const linkedBefore = Boolean(
		selectedAccount?.lastConnectedAt || selectedAccount?.initialHydratedAt || selectedAccount?.phoneNumber,
	);
	const reconnecting =
		linkedBefore && !qr && !qrExpired && (!sessionProbeDone || selectedAccount?.status === 'connecting');
	const [reconnectLate, setReconnectLate] = useState(false);
	useEffect(() => {
		setReconnectLate(false);
		if (!reconnecting) return undefined;
		const timer = window.setTimeout(() => setReconnectLate(true), 15_000);
		return () => window.clearTimeout(timer);
	}, [reconnecting, accountId]);
	const openScreenRef = useRef(null);
	const openScreen = (() => {
		const shown = openScreenRef.current;
		if (demo.settings.enabled || bootStatus === 'error') return 'chats';
		if (conversations.length > 0 || syncingInbox) return 'chats';
		if (accounts.some(account => account.status === 'connected')) return 'chats';
		// An empty search or filter is not an empty inbox.
		if (shown === 'chats' && (chatSearchRef.current || assignmentFilterRef.current || conversationFilterRef.current !== 'all')) return 'chats';
		if (bootStatus !== 'success') return shown;
		if (accounts.length === 0) return 'link';
		if (!inboxReady || (reconnecting && !reconnectLate)) return shown;
		return 'link';
	})();
	useEffect(() => {
		openScreenRef.current = openScreen;
	}, [openScreen]);
	const onChatsPage = isConversationWorkspaceTab(activeTab);
	const needsLink = onChatsPage && openScreen === 'link';
	const deciding = onChatsPage && openScreen === null;
	const coverChats = needsLink || deciding;
	useDashboardNav({
		tab: activeTab,
		unread: unreadConversationCount + habitsUnread,
		onOpen: tab => void loadTabData(tab),
	});
	if (!tabReady || !activeTab) {
`,
		},
		{
			why: 'menus list only the sections JOE13 has',
			find: `			tabs.filter(([key]) => {
`,
			replace: `			tabs.filter(([key]) => {
				if (!JOE13_WORKSPACE_TABS.has(key)) return false;
`,
		},
		{ why: 'no Reports section', find: 'hidden: showcaseOnly || !seesWholeAccount,\n														onClick: () => void loadTabData(\'reports\')', replace: 'hidden: true,\n														onClick: () => void loadTabData(\'reports\')' },
		{
			why: 'a new blank number: open the chats, where the code fills the page', count: 2,
			find: `					selectWhatsAppAccount(data.id);
					setActiveTab('accounts');`,
			replace: `					selectWhatsAppAccount(data.id);
					setActiveTab('chats');`,
		},
		{ why: 'language is in the dashboard sidebar', find: `				onSwitchLocale={switchLocale}
				onSelect={tab => void loadTabData(tab)}`, replace: `				onSelect={tab => void loadTabData(tab)}` },
		{
			why: 'light / dark switch on the settings pages too',
			find: `						<div className="flex flex-wrap items-center gap-2.5">
							{demo.settings.enabled`,
			replace: `						<div className="flex flex-wrap items-center gap-2.5">
							<ThemeSwitch />
							{demo.settings.enabled`,
		},
		{
			why: 'phones: no new-chat header over the full-page code',
			find: `			{/* Wallet scrolls the header away with the page; other tabs keep it pinned. */}
			{!(isConversationWorkspaceTab(activeTab) && conversationId) &&
`,
			replace: `			{/* Wallet scrolls the header away with the page; other tabs keep it pinned. */}
			{!coverChats &&
				!(isConversationWorkspaceTab(activeTab) && conversationId) &&
`,
		},
	],
	[W + 'WhatsAppChatIdlePane.jsx']: [
		{ why: 'no Games', find: `import { GameStage, GamesLauncher } from './games/WaGames';`, replace: `import ThemeSwitch from '../../../../joe13/ThemeSwitch';` },
		{
			why: 'no Games',
			find: `	// While no chat is open, a game can take over this space.
	const [game, setGame] = useState(null);
	const closeGame = useCallback(() => setGame(null), []);
`,
			replace: '',
		},
		{ why: 'no Games', find: /	if \(game\) \{\r?\n[\s\S]*?\n	\}\r?\n\r?\n/, replace: '' },
		{
			why: 'light / dark switch in place of Games; the Habits / Wall band shows only when it has something in it',
			find: `				<div className="wa-idle-seg">
					<div id="wa-idle-view-slot" className="wa-idle-slot" />
					<GamesLauncher ar={ar} onPick={setGame} />
				</div>`,
			replace: `				<div className="wa-idle-seg" style={view === 'board' ? undefined : { display: 'none' }}>
					<div id="wa-idle-view-slot" className="wa-idle-slot" />
				</div>
				<ThemeSwitch />`,
		},
	],
	[W + 'WhatsAppDesktopRail.jsx']: [
		{
			why: 'rail: no Reading tab',
			find: '\t\t{\n\t\t\tid: \'reading\',',
			replace: '\t\tfalse && {\n\t\t\tid: \'reading\',',
		},
	],
	[W + 'workspace/WaMobileNav.jsx']: [
		{
			why: 'mobile nav: no Updates, Calls or AI tab',
			find: `	const visibleItems = showUpdates ? items : items.filter(item => item.id !== 'statuses');`,
			replace: `	const visibleItems = items.filter(item => item.id !== 'statuses' && item.id !== 'calls' && item.id !== 'agent');`,
		},
	],
	[W + 'WhatsAppTabIcon.jsx']: [
		{
			why: 'tab icon: hide the other icon links instead of removing them (React owns the metadata ones and removes them itself on leaving the page)',
			find: `		existing.slice(1).forEach(extra => {
			extra.setAttribute('data-wa-favicon-hidden', '1');
			extra.remove();
		});

		return () => {
`,
			replace: `		const hidden = existing.slice(1).map(extra => {
			const rel = extra.getAttribute('rel');
			extra.setAttribute('data-wa-favicon-hidden', '1');
			extra.setAttribute('rel', 'joe13-hidden-icon');
			return { extra, rel };
		});

		return () => {
			hidden.forEach(({ extra, rel }) => {
				extra.removeAttribute('data-wa-favicon-hidden');
				if (rel != null) extra.setAttribute('rel', rel);
			});
`,
		},
		{
			why: 'tab icon: on leaving, React may already have replaced the page icons; do not put the old ones back as extra copies',
			find: `				if (!head.contains(el)) head.appendChild(el);
`,
			replace: `				if (!el.isConnected) return;
`,
		},
	],
};

for (const file of ['./wa-front-edits-2.cjs', './wa-front-edits-3.cjs', './wa-front-edits-4.cjs', './wa-front-edits-5.cjs', './wa-front-edits-6.cjs']) {
	const MORE = require(file)(W);
	for (const rel in MORE) EDITS[rel] = [...(EDITS[rel] || []), ...MORE[rel]];
}
let failed = 0;
function applyEdits(rel, text) {
	const crlf = text.includes('\r\n');
	for (const raw of EDITS[rel] || []) {
		const fix = s => (crlf && typeof s === 'string' ? s.replace(/\r?\n/g, '\r\n') : s);
		const e = { ...raw, find: fix(raw.find), replace: fix(raw.replace) };
		const n = typeof e.find === 'string' ? text.split(e.find).length - 1 : (text.match(new RegExp(e.find.source, 'g')) || []).length;
		const want = e.count ?? 1;
		if (n !== want) { console.error(`EDIT FAILED ${rel}: ${String(e.find).slice(0, 70)} found ${n}, expected ${want}`); failed++; continue; }
		text = typeof e.find === 'string' ? text.split(e.find).join(e.replace) : text.replace(e.find, e.replace);
	}
	return text;
}

const cssOrder = [];
const relTo = (fromRel, targetRel) => {
	let r = norm(path.relative(path.dirname(fromRel), targetRel));
	return r.startsWith('.') ? r : './' + r;
};
fs.rmSync(DEST, { recursive: true, force: true });
let js = 0, css = 0;
for (const rel of files) {
	const out = path.join(DEST, rel);
	fs.mkdirSync(path.dirname(out), { recursive: true });
	if (rel.endsWith('.css')) { fs.copyFileSync(path.join(SRC, rel), out); css++; continue; }
	let text = fs.readFileSync(path.join(SRC, rel), 'utf8');
	text = applyEdits(rel, text);
	// @/x → relative path inside components/whatsapp
	text = text.replace(/((?:from|import)\s*\(?\s*)(['"])@\/([^'"]+)\2/g, (m, pre, q, spec) => `${pre}${q}${relTo(rel, spec)}${q}`);
	// So7baFit's API ran on another origin; here it is this site (override with NEXT_PUBLIC_WHATSAPP_API_ORIGIN).
	text = text.split('process.env.NEXT_PUBLIC_BASE_URL').join("(process.env.NEXT_PUBLIC_WHATSAPP_API_ORIGIN || '')");
	// CSS is combined into one stylesheet (components/whatsapp/whatsapp.css), so the imports go.
	text = text.replace(/^import\s+['"]([^'"]+\.css)['"];?[ \t]*$/gm, (m, spec) => {
		const target = norm(path.join(path.dirname(rel), spec));
		cssOrder.push({ from: rel, css: target });
		return `// ${m.trim()}  (in whatsapp.css)`;
	});
	const directive = text.match(/^\s*(['"])use (client|server)\1;?/);
	text = directive ? text.replace(directive[0], directive[0].trim() + '\n' + HEADER(rel).trimEnd()) : HEADER(rel) + text;
	fs.writeFileSync(out, text);
	js++;
}
// JOE13 replacements for So7baFit glue (login, routing)
let overlays = 0;
(function walk(dir) {
	for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
		const p = path.join(dir, e.name);
		if (e.isDirectory()) { walk(p); continue; }
		const rel = norm(path.relative(OVERLAY, p));
		fs.mkdirSync(path.dirname(path.join(DEST, rel)), { recursive: true });
		fs.copyFileSync(p, path.join(DEST, rel));
		overlays++;
	}
})(OVERLAY);
// So7baFit's name and gym wording that staff would read
const WORDING = [
	[W + 'workspace/wa-translations.js', "\t\tagent: 'الذكاء الاصطناعي',", "\t\tagent: 'الرد الآلي',", 1],
	[W + 'workspace/wa-translations.js', "\t\tagent: 'AI',", "\t\tagent: 'AI replies',", 1],
	[W + 'workspace/wa-translations.js', "\t\taccounts: 'Accounts',", "\t\taccounts: 'Linked numbers',", 1],
	[W + 'workspace/wa-translations.js', "\t\taccounts: 'الحسابات',", "\t\taccounts: 'الأرقام المربوطة',", 1],
	[W + 'ai/agent-copy.js', "\t\ttitle: 'AI agent',", "\t\ttitle: 'AI replies',", 1],
	[W + 'ai/agent-copy.js', "\t\ttitle: 'وكيل الذكاء الاصطناعي',", "\t\ttitle: 'الرد الآلي',", 1],
	['messages/en.json', "\"syncHint\": \"These defaults apply from Settings and from the page itself.\"", "\"syncHint\": \"The AI model each WhatsApp feature uses.\"", 1],
	['messages/ar.json', "\"syncHint\": \"هذه الافتراضيات تُطبَّق من الإعدادات ومن الصفحة نفسها.\"", "\"syncHint\": \"موديل الذكاء الاصطناعي اللي كل خاصية في واتساب بتستخدمه.\"", 1],
	[W + 'ai/agent-copy.js', "friendly Egyptian tone, coaching rules", "friendly Egyptian tone, ready-made rules", 1],
	[W + 'ai/agent-copy.js', "Adds services, sign-up steps and policies for a coaching business. Add your real prices after.", "Adds the services, how a project starts and the policies. Add your real prices after.", 1],
	[W + 'ai/agent-copy.js', "أسلوب ودود بالعامية المصرية وقواعد للتدريب", "أسلوب ودود بالعامية المصرية وقواعد جاهزة", 1],
	[W + 'ai/agent-copy.js', "بيضيف الخدمات وخطوات الاشتراك والسياسات لبيزنس تدريب.", "بيضيف خدمات JOE13 وخطوات بدء المشروع والسياسات.", 1],
	['messages/ar.json', 'المجانية في FitCoach (', 'المجانية (', 1],
	['messages/en.json', 'Uses the same free providers as FitCoach (', 'Uses free providers (', 1],
	['messages/ar.json', 'لا يلزم مفتاح API داخل So7baFit', 'لا يلزم مفتاح API', 1],
	['messages/en.json', 'No API key is required in So7baFit', 'No API key is required', 1],
	[W + 'ai/AiReplySuggestions.jsx', 'Turn on FitCoach reply ideas', 'Turn on AI reply ideas', 1],
	[W + 'ai/AiReplySuggestions.jsx', 'فعّل اقتراحات FitCoach لهذا حساب واتساب', 'فعّل اقتراحات الردود لحساب واتساب ده', 1],
	[W + 'demo/demo-showcase-seed.js', "'So7baFit - ", "'JOE13 - ", 2],
	[W + 'TeamHistoryDialog.jsx', 'السجل بيظهر للكوتشز والموظفين اللي تبعك.', 'السجل بيظهر للموظفين اللي تبعك.', 1],
	[W + 'TeamHistoryDialog.jsx', 'The log shows the coaches and staff who belong to you.', 'The log shows the staff who belong to you.', 1],
	['app/[locale]/dashboard/transcript/transcription-client.js', ' for api.so7bafit.com', '', 1],
	['app/[locale]/dashboard/transcript/transcription-client.js', 'تأكد أن api.so7bafit.com يعمل أو', 'تأكد أن السيرفر يعمل أو', 1],
];
for (const [rel, find, replace, want] of WORDING) {
	const file = path.join(DEST, rel);
	const text = fs.readFileSync(file, 'utf8');
	const n = text.split(find).length - 1;
	if (n !== want) { console.error(`WORDING FAILED ${rel}: "${find}" found ${n}, expected ${want}`); failed++; continue; }
	fs.writeFileSync(file, text.split(find).join(replace));
}
fs.writeFileSync(path.join(DEST, '..', '..', '.wa-css-order.json'), JSON.stringify(cssOrder, null, 1));
console.log(JSON.stringify({ js, css, overlays, cssImports: cssOrder.length, editFailures: failed }));
process.exit(failed ? 1 : 0);

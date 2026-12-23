// More JOE13 changes to the copied screen, applied after the ones in wa-front.cjs.
// Pages of their own (joe13/ProfilePage.jsx, joe13/NumbersPage.jsx), no demo mode, AI replies in one place.
module.exports = W => ({
	[W + 'whatsapp-workspace.jsx']: [
		{ why: 'new pages', find: "import LinkScreen from '../../../../joe13/LinkScreen';", replace: "import LinkScreen from '../../../../joe13/LinkScreen';\nimport NumbersPage from '../../../../joe13/NumbersPage';\nimport ProfilePage from '../../../../joe13/ProfilePage';" },
		{ why: 'no demo mode', find: "const DemoModeSettings = lazy(() => import('./demo/components/DemoModeSettings'));\n", replace: '' },
		{ why: 'no demo mode', find: "									{ id: 'demo', label: t.settingsDemo, icon: Zap },\n", replace: '' },
		{ why: 'no demo mode', find: /\t{7}\{settingsSection === 'demo' && \(\n[\s\S]*?\n\t{7}\)\}\n/, replace: '' },
		{ why: 'AI settings are in AI replies', find: "useState('ai');", replace: "useState('notifications');" },
		{ why: 'AI settings are in AI replies', find: "									{ id: 'ai', label: t.settingsAi, icon: Sparkles },\n", replace: '' },
		{ why: 'AI settings are in AI replies', find: /\t{7}\{settingsSection === 'ai' && accountId && \(\n[\s\S]*?\n\t{7}\)\}\n/, replace: '' },
		{
			why: 'AI settings are in AI replies',
			find: '<WhatsAppAiAgentPanel key={accountId} locale={locale} accountId={accountId} />',
			replace: `<WhatsAppAiAgentPanel
									key={accountId}
									locale={locale}
									accountId={accountId}
									suggestions={
										<>
											<WhatsAppAiSettings
												locale={locale}
												settings={whatsappAi.settings}
												loading={whatsappAi.settingsLoading}
												saving={whatsappAi.settingsSaving}
												error={whatsappAi.settingsError}
												onSave={whatsappAi.saveSettings}
											/>
											<WhatsAppWorkspaceAiParts
												onRepliesAssigned={({ provider, model }) => whatsappAi.saveSettings({ provider, model })}
											/>
										</>
									}
								/>`,
		},
		{
			why: 'JOE13 page for the linked numbers',
			find: /\t{4}\{activeTab === 'accounts' && bootStatus === 'success' && \(\(\) => \{\n[\s\S]*?\n\t{4}\}\)\(\)\}\n/,
			replace: `				{activeTab === 'accounts' && bootStatus === 'success' && (
					<NumbersPage
						locale={locale}
						accounts={accounts}
						accountId={accountId}
						avatarUrl={railAvatarUrl || ''}
						isAdmin={isAdmin}
						canManage={canManageWhatsApp || isAdmin}
						canUse={canUseWhatsApp}
						busy={accountBusy}
						syncing={syncingInbox}
						syncProgress={syncProgress}
						qr={qr}
						qrExpired={qrExpired}
						linkMode={linkMode}
						newName={newAccountName}
						onNewName={setNewAccountName}
						onCreate={createAccount}
						onSelect={selectWhatsAppAccount}
						onShowCode={() => {
							setLinkMode('qr');
							setPairingCode(null);
							setQrExpired(false);
							void connectAccount(undefined, { mode: 'qr', force: true });
						}}
						onUsePhone={() => {
							setPairingCode(null);
							setLinkMode('phone');
						}}
						onOpenChats={() => void loadTabData('chats')}
						onSync={() => void syncAccount()}
						onPause={() => void disconnectAccount(false)}
						onUnlink={() => {
							const ok = window.confirm(
								locale === 'ar'
									? 'هتفك ربط الرقم ده من واتساب، وهتحتاج تعمل سكان من جديد علشان ترجعه. تكمل؟'
									: 'This unlinks the number from WhatsApp, and you will need to scan a code again to bring it back. Continue?',
							);
							if (ok) void disconnectAccount(true);
						}}
						onDelete={() => void deleteAccount()}
						phonePanel={
							<WhatsAppAccountLinkPanel
								labels={t}
								account={selectedAccount}
								linkMode="phone"
								onSelectMode={setLinkMode}
								linkPhoneNumber={linkPhoneNumber}
								onLinkPhoneNumberChange={setLinkPhoneNumber}
								phoneValid={linkPhoneValid}
								phoneTouched={linkPhoneTouched}
								accountBusy={accountBusy}
								qr={null}
								pairingCode={pairingCode}
								canManage
								onConnectPhone={() => {
									if (!parsedLinkPhone) {
										toast.error(t.phoneNumberInvalid);
										return;
									}
									connectAccount(parsedLinkPhone.number);
								}}
								onChangePhone={() => setPairingCode(null)}
								syncProgress={syncProgress}
								conversationCount={conversations.length}
							/>
						}
					/>
				)}
`,
		},
		{
			why: 'JOE13 profile page',
			find: /\t{4}\{activeTab === 'profile' && \(\n[\s\S]*?\n\t{4}\)\}\n/,
			replace: `				{activeTab === 'profile' && (
					<ProfilePage
						locale={locale}
						account={selectedAccount}
						avatarUrl={railAvatarUrl || ''}
						canManage={canManageWhatsApp || isAdmin}
						onOpenTab={tab => void loadTabData(tab)}
						onOpenSettings={section => {
							setSettingsSection(section);
							void loadTabData('settings');
						}}
					/>
				)}
`,
		},
		{ why: 'the same line under every title says nothing', find: '							<p className="text-xs text-slate-500">{t.subtitle}</p>\n', replace: '' },
		{ why: 'groups need a linked number too', find: "	const onChatsPage = isConversationWorkspaceTab(activeTab);\n", replace: `	const onChatsPage = isConversationWorkspaceTab(activeTab) || activeTab === 'groups';
	useEffect(() => {
		// The sidebar has no Groups without a linked number, so an old link opens the chats page and its code.
		if (activeTab === 'groups' && openScreen === 'link') setActiveTab('chats');
	}, [activeTab, openScreen]);
` },
		{ why: 'the sidebar shows Groups only with a linked number', find: "		unread: unreadConversationCount + habitsUnread,\n		onOpen:", replace: "		unread: unreadConversationCount + habitsUnread,\n		linked: openScreen === 'chats',\n		onOpen:" },
		{ why: 'menu: Groups only with a linked number', find: "\t\t\t\t\t\t\t\t\t\t\t\t\t\ticon: UsersRound,\n\t\t\t\t\t\t\t\t\t\t\t\t\t\thidden: showcaseOnly,\n", replace: "\t\t\t\t\t\t\t\t\t\t\t\t\t\ticon: UsersRound,\n\t\t\t\t\t\t\t\t\t\t\t\t\t\thidden: showcaseOnly || openScreen !== 'chats',\n" },
		{ why: 'phones: Groups only with a linked number', find: '					showUpdates={false}\n				/>\n			)}\n			<MessageReactionPicker', replace: "					showUpdates={false}\n					showGroups={openScreen === 'chats'}\n				/>\n			)}\n			<MessageReactionPicker" },
	],
	[W + 'workspace/WaMobileNav.jsx']: [
		{ why: 'Groups only with a linked number', find: '	showUpdates = true,\n', replace: '	showUpdates = true,\n	showGroups = true,\n' },
		{ why: 'Groups only with a linked number', find: "const visibleItems = items.filter(item => ", replace: "const visibleItems = items.filter(item => (showGroups || item.id !== 'groups') && " },
	],
	[W + 'demo/DemoModeProvider.jsx']: [
		{ why: 'no demo mode: never turned on, whatever was saved', find: '	useEffect(() => {\n		void refresh();\n	}, [refresh]);\n', replace: '	useEffect(() => setLoading(false), []);\n' },
	],
	[W + 'ai/WhatsAppWorkspaceAiParts.jsx']: [
		{ why: 'the English course is not in JOE13', find: 'const features = page.features || [];', replace: "const features = (page.features || []).filter(item => !String(item.id).startsWith('learn'));" },
	],
	[W + 'ai/WhatsAppAiAgentPanel.jsx']: [
		{ why: 'reply suggestions here, not in Settings', find: "		{ id: 'models', label: text.tabs.models, icon: Cpu },\n", replace: "		{ id: 'suggestions', label: lang === 'ar' ? 'اقتراحات الرد' : 'Reply suggestions', icon: Sparkles },\n		{ id: 'models', label: text.tabs.models, icon: Cpu },\n" },
		{ why: 'reply suggestions here, not in Settings', find: '				{loadError ? (\n					<Callout tone="bad" icon={AlertTriangle} role="alert">{loadError}</Callout>\n				) : !draft ? (', replace: '				{section === \'suggestions\' ? (\n					<div className="wa-dk wa-settings-pane j13-suggest">{suggestions}</div>\n				) : loadError ? (\n					<Callout tone="bad" icon={AlertTriangle} role="alert">{loadError}</Callout>\n				) : !draft ? (' },
		{ why: 'reply suggestions here, not in Settings', find: /export default function WhatsAppAiAgentPanel\(\{ /, replace: 'export default function WhatsAppAiAgentPanel({ suggestions, ' },
	],
});

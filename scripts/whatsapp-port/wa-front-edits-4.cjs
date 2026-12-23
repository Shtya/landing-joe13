// JOE13's third round: messages WhatsApp keeps on the phone, and parts the user asked to hide
// (important, keep in touch, tasks board, AI image, saved library). Applied after wa-front-edits-3.cjs.
const hidden = 'not used in JOE13';
const parts = [
W => ({
	[W + 'whatsapp-workspace.jsx']: [
		{ why: hidden, find: `		['aiImage', Sparkles, locale === 'ar' ? 'صورة بالذكاء الاصطناعي' : 'AI image', '#8B5CF6'],\n`, replace: '' },
		{ why: hidden, find: `					['library', Bookmark, t.library, '#F59E0B'],\n`, replace: '' },
		{ why: hidden, find: /\t{3}\{\n\t{4}id: 'board',\n[\s\S]*?\n\t{3}\},\n(?=\t{3}\{\n\t{4}id: 'groups',)/, replace: '' },
		{ why: hidden, find: `												keepInTouch: t.keepInTouch,\n												channels: t.channels,\n												important: t.importantChats,\n`, replace: `												channels: t.channels,\n` },
		{ why: hidden, find: `												[KEEP_IN_TOUCH_FILTER, t.keepInTouch, keepInTouchDueCount],\n`, replace: '' },
		{ why: hidden, find: `												['important', t.importantChats],\n`, replace: '' },
		{ why: hidden, find: /\t{11}\{\/\* Saved media is not a conversation filter[\s\S]*?\{t\.library\}\n\t{11}<\/button>\n/, replace: '' },
		{ why: hidden, find: /(?<=\n)\t{14}<BoardColumnPicker\n[\s\S]*?\n\t{14}\/>\n/, replace: '' },
		{ why: hidden, find: /(?<=\n)\t{15}<BoardColumnPicker\n[\s\S]*?\n\t{15}\/>\n/, replace: '' },
		{ why: 'the saved library is hidden, so nothing is saved to it', find: /\t{5}onSaveToLibrary=\{editOptions =>\n[\s\S]*?\n\t{5}\}\n/, replace: '' },
	],
	[W + 'workspace/WaMessageAttachments.jsx']: [
		{ why: 'the saved library is hidden, so nothing is saved to it', find: `					onSaveToLibrary={onSaveToLibrary}`, replace: `					onSaveToLibrary={null}` },
	],
	[W + 'workspace/WaChatListControls.jsx']: [
		{ why: hidden, find: `		{ value: 'important', label: labels.important },`, replace: `		...(labels.important ? [{ value: 'important', label: labels.important }] : []),` },
	],
	[W + 'workspace/WaConversationMenu.jsx']: [
		{ why: hidden, find: /\t\t\{\n\t{3}id: 'keepInTouch',\n[\s\S]*?\n\t\t\},\n/, replace: '' },
	],
	[W + 'workspace/WaMessageMenus.jsx']: [
		{ why: hidden, find: /\t\t\{\n\t{3}id: 'star',\n[\s\S]*?\n\t\t\},\n/, replace: '' },
		{ why: hidden, find: /\t\tcanUseBoard &&\n\t{3}canSelectTranscript && \{\n[\s\S]*?\n\t{3}\},\n/, replace: '' },
		{ why: hidden, find: /\t\tcanUseBoard && \{\n[\s\S]*?\n\t\t\},\n/, replace: '' },
		{ why: 'the saved library is hidden, so nothing is saved to it', find: /\t\tcanSaveToLibrary && \{\n[\s\S]*?\n\t\t\},\n/, replace: '' },
	],
	[W + 'WhatsAppChatIdlePane.jsx']: [
		{ why: 'Habits is hidden here too: with no chat open the pane keeps its own scene', find: "	const hasTickets = store.tickets.length > 0;", replace: "	const hasTickets = false; // Habits is not used in JOE13" },
		{ why: 'same', find: "				{!hasTickets && view === 'relay' ? <TicketsLauncher ar={ar} onAdd={addFromCorner} /> : null}\n", replace: '' },
	],
}),
];
module.exports = W => Object.assign({}, ...parts.map(part => part(W)));

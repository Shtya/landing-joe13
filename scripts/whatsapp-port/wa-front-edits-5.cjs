// JOE13's fourth round: no stories anywhere, and one calm message while there are no groups.
// Applied after wa-front-edits-4.cjs.
const noStories = 'stories are not used in JOE13';
const parts = [
W => ({
	[W + 'whatsapp-workspace.jsx']: [
		{ why: noStories, find: /\t{10}<div className="wst-row">\n\t{11}<div className="wst-row-text">\n\t{12}<p className="wst-row-title">\n\t{13}<EyeOff size=\{15\}[\s\S]*?\n\t{10}<\/div>\n/, replace: '' },
		{ why: noStories, find: `				onAddToStory={onAddToStory}\n`, replace: '' },
	],
	[W + 'workspace/WaMessageMenus.jsx']: [
		{ why: noStories, find: /\t\tcanAddToStory && \{\n[\s\S]*?\n\t\t\},\n/, replace: '' },
	],
	[W + 'workspace/WaGroupsBrowser.jsx']: [
		{ why: 'without groups there is no list and no details box, only a message', find: `	return (
		<div className={\`wa-grp\${selectedGroup ? ' has-selection' : ''}\`}>`, replace: `	if (!(groups || []).length) {
		return (
			<div className="wa-grp-none">
				<Users size={30} strokeWidth={1.7} aria-hidden="true" />
				<h2>{ar ? 'لا توجد مجموعات الآن' : 'No groups right now'}</h2>
				<p>
					{ar
						? 'عندما ينضم رقمك المربوط إلى مجموعة على واتساب تظهر هنا.'
						: 'When your linked number joins a WhatsApp group, it shows up here.'}
				</p>
				<button type="button" onClick={onRefresh}>
					<RefreshCw size={16} strokeWidth={2} aria-hidden="true" />
					{t.refresh}
				</button>
			</div>
		);
	}

	return (
		<div className={\`wa-grp\${selectedGroup ? ' has-selection' : ''}\`}>` },
	],
}),
];
module.exports = W => Object.assign({}, ...parts.map(part => part(W)));

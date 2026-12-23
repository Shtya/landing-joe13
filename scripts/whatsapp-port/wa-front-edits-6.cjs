// JOE13's fifth round: chats are assigned to the admin's own employees (dashboard > My team).
// Applied after wa-front-edits-5.cjs.
const parts = [
W => ({
	[W + 'WaAssignMenu.jsx']: [
		{ why: 'suspended people cannot be given chats; the one who still holds this chat stays visible', find: `export function WaAssignMenu({`, replace: `export const canBeAssigned = (person, assignedId) => !person.suspended || String(person.id) === String(assignedId);

export function WaAssignMenu({` },
		{ why: 'the same', find: `	const visibleStaff = needle
		? staff.filter(person =>`, replace: `	const team = staff.filter(person => canBeAssigned(person, value));
	const visibleStaff = needle
		? team.filter(person =>` },
		{ why: 'the same', find: `					.some(part => String(part).toLowerCase().includes(needle)),
			)
		: staff;`, replace: `					.some(part => String(part).toLowerCase().includes(needle)),
			)
		: team;` },
		{ why: 'employees are added on the My team page', find: `												{needsAccessOpen ? needsAccessStaff.map(person => renderPerson(person)) : null}
											</>
										) : null}
`, replace: `												{needsAccessOpen ? needsAccessStaff.map(person => renderPerson(person)) : null}
											</>
										) : null}
										{canManageAccess && !needle && staff.every(person => person.isOwner) ? (
											<div className="wa-ui-assign__empty">
												<Users size={22} strokeWidth={1.6} aria-hidden="true" />
												<p>{ar ? 'لسه مفيش موظفين معاك تعيّن لهم.' : 'You have no employees to assign to yet.'}</p>
												<a className="j13-btn" href={\`/\${ar ? 'ar' : 'en'}/dashboard/users\`}>
													{ar ? 'أضف موظف' : 'Add an employee'}
												</a>
											</div>
										) : null}
` },
	],
	[W + 'whatsapp-workspace.jsx']: [
		{ why: 'suspended people cannot be given chats', find: `import { WaAssignMenu, StaffPermissionChips } from './WaAssignMenu';`, replace: `import { WaAssignMenu, StaffPermissionChips, canBeAssigned } from './WaAssignMenu';` },
		{ why: 'the same', find: `							{assignableStaff.map(user => {`, replace: `							{assignableStaff.filter(user => canBeAssigned(user, conversationAssignTarget.assignedUserId)).map(user => {` },
	],
}),
];
module.exports = W => Object.assign({}, ...parts.map(part => part(W)));

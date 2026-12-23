// An admin's employees (dash_users.admin_id) and the WhatsApp numbers that admin linked.
// An employee may answer on those numbers, and sees only the chats assigned to them.
// Every function takes `run(sql, params) => rows`, so it joins the caller's transaction.

const hasTables = async run => (await run("SELECT to_regclass('whatsapp_account_access') IS NOT NULL AS ok", []))[0].ok;

/** The admin's numbers open for a new employee. */
export async function joinTeam(run, userId, adminId) {
	if (!(await hasTables(run))) return; // WhatsApp has never started here: there are no numbers yet
	await run(
		`INSERT INTO whatsapp_account_access (account_id, user_id, can_view, can_use)
		 SELECT id, $1, true, true FROM whatsapp_accounts WHERE owner_admin_id = $2 ON CONFLICT (account_id, user_id) DO NOTHING`,
		[userId, adminId],
	);
}

/** A new number opens for the employees its admin already has. */
export const shareWithTeam = (run, accountId, adminId) =>
	run(
		`INSERT INTO whatsapp_account_access (account_id, user_id, can_view, can_use)
		 SELECT $1, id, true, true FROM dash_users WHERE admin_id = $2 AND role = 'coach' ON CONFLICT (account_id, user_id) DO NOTHING`,
		[accountId, adminId],
	);

/** An employee who writes to a new customer keeps that chat. False when the chat already has messages. */
export async function claimNewChat(run, conversationId, userId) {
	const rows = await run(
		`WITH mine AS (UPDATE whatsapp_conversations c SET assigned_user_id = $2 WHERE id = $1 AND assigned_user_id IS NULL
		   AND NOT EXISTS (SELECT 1 FROM whatsapp_messages WHERE conversation_id = c.id) RETURNING id)
		 INSERT INTO whatsapp_conversation_assignments (conversation_id, assigned_user_id, assigned_by_user_id, action) SELECT id, $2, $2, 'assign' FROM mine RETURNING id`,
		[conversationId, userId],
	);
	return rows.length > 0;
}

/** Closes the numbers this person does not own, and hands their chats back as unassigned. */
export async function leaveTeam(run, userId, byUserId) {
	if (!(await hasTables(run))) return;
	const others = '(SELECT id FROM whatsapp_accounts WHERE owner_admin_id IS DISTINCT FROM $1)';
	await run(
		`WITH freed AS (UPDATE whatsapp_conversations SET assigned_user_id = NULL WHERE assigned_user_id = $1 AND account_id IN ${others} RETURNING id)
		 INSERT INTO whatsapp_conversation_assignments (conversation_id, assigned_by_user_id, previous_user_id, action) SELECT id, $2, $1, 'unassign' FROM freed`,
		[userId, byUserId],
	);
	await run(`DELETE FROM whatsapp_account_access WHERE user_id = $1 AND account_id IN ${others}`, [userId]);
}

/** user id → { numbers, chats }: numbers they linked, chats assigned to them. */
export async function teamCounts(run) {
	if (!(await hasTables(run))) return new Map();
	const rows = await run(
		`SELECT u.id, (SELECT count(*)::int FROM whatsapp_accounts a WHERE a.owner_admin_id = u.id) AS numbers,
		   (SELECT count(*)::int FROM whatsapp_conversations c WHERE c.assigned_user_id = u.id AND c.deleted_at IS NULL) AS chats FROM dash_users u`,
		[],
	);
	return new Map(rows.map(r => [r.id, { numbers: r.numbers, chats: r.chats }]));
}

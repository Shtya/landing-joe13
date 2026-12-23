// What each kind of dashboard account may do. Used by the server and the screens.
// An employee is stored as 'coach': that is the staff role the WhatsApp backend knows.
export const SUPER = 'super_admin';
export const ADMIN = 'admin';
export const EMPLOYEE = 'coach';
export const ROLES = [SUPER, ADMIN, EMPLOYEE];

/** Runs campaigns, agents and a team; an employee only answers the WhatsApp chats assigned to them. */
export const canManage = (user) => user?.role === SUPER || user?.role === ADMIN;

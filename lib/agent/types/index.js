/*
 * The kinds of agent this system knows, as the dashboard sees them. Safe to
 * send to the browser: labels and form fields only. What an agent says lives
 * in server.js next to each type.
 *
 * To add a kind: create types/<id>/ui.js and types/<id>/server.js, then list
 * them here and in types/server.js. Pages, storage and calling need no change.
 */
import secondRecharge from './second-recharge/ui';

export const TYPES = [secondRecharge];
export const typeOf = (id) => TYPES.find((type) => type.id === id);

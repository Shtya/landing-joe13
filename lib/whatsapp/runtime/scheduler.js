// Runs the @Cron jobs the converter kept in Class.__nest.crons.
// Cron strings are 5 or 6 fields (seconds first when 6), as @nestjs/schedule accepts.
import { Logger } from './nest-common.js';

const logger = new Logger('WhatsAppScheduler');
const RANGES = [[0, 59], [0, 59], [0, 23], [1, 31], [1, 12], [0, 7]];

function parseField(text, [min, max]) {
	const allowed = new Set();
	for (const part of text.split(',')) {
		const [range, stepText] = part.split('/');
		const step = stepText ? Number(stepText) : 1;
		let [from, to] = range === '*' ? [min, max] : range.split('-').map(Number);
		if (to === undefined) to = stepText ? max : from;
		for (let v = from; v <= to; v += step) allowed.add(v);
	}
	return allowed;
}

export function parseCron(expression) {
	const fields = String(expression).trim().split(/\s+/);
	if (fields.length === 5) fields.unshift('0');
	if (fields.length !== 6) throw new Error(`Unsupported cron expression: ${expression}`);
	const sets = fields.map((f, i) => parseField(f, RANGES[i]));
	if (sets[5].has(7)) sets[5].add(0);
	return date =>
		sets[0].has(date.getSeconds()) && sets[1].has(date.getMinutes()) && sets[2].has(date.getHours()) &&
		sets[3].has(date.getDate()) && sets[4].has(date.getMonth() + 1) && sets[5].has(date.getDay());
}

export function startCrons(instances) {
	const jobs = [];
	for (const instance of instances) {
		for (const cron of instance?.constructor?.__nest?.crons || []) {
			const matches = parseCron(cron.expression());
			jobs.push({ instance, method: cron.method, matches, name: `${instance.constructor.name}.${cron.method}` });
		}
	}
	if (!jobs.length) return () => undefined;
	let last = Math.floor(Date.now() / 1000);
	const timer = setInterval(() => {
		const now = Math.floor(Date.now() / 1000);
		for (let s = last + 1; s <= now; s++) {
			const at = new Date(s * 1000);
			for (const job of jobs) {
				if (!job.matches(at)) continue;
				Promise.resolve()
					.then(() => job.instance[job.method]())
					.catch(error => logger.error(`${job.name} failed: ${error?.message || error}`, error?.stack));
			}
		}
		last = now;
	}, 250);
	timer.unref?.();
	logger.log(`Started ${jobs.length} scheduled job(s): ${jobs.map(j => j.name).join(', ')}`);
	return () => clearInterval(timer);
}

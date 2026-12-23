#!/usr/bin/env node
/*
 * Converts the So7baFit NestJS WhatsApp backend (TypeScript) into plain ES modules for JOE13.
 *
 *   node wa-convert.cjs <so7bafit-backend-root> <out-dir> <file-list.txt>
 *
 * - Types are removed by the TypeScript compiler itself (full program, so type-only imports drop).
 * - Nest decorators are removed from services, controllers and the gateway. What they said is kept
 *   as a plain `Class.__nest = {...}` object appended to the same file, so the router and the
 *   container read it instead of reflection.
 * - Entity and DTO files keep their decorators (TypeORM and class-validator need them); the
 *   compiler turns them into the usual __decorate calls.
 * - Relative imports get ".js"; Nest/multer imports point to ./runtime shims.
 */
const fs = require('fs');
const path = require('path');

const [, , ROOT, OUT, LIST, OVERLAY] = process.argv;
const ts = require(path.join(ROOT, 'node_modules', 'typescript'));

const rels = fs.readFileSync(LIST, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
// Overlay: JOE13 replacements compiled in place of the So7baFit file at the same path.
const overlay = new Map();
if (OVERLAY) {
	const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
		const p = path.join(dir, e.name);
		if (e.isDirectory()) return walk(p);
		const rel = path.relative(OVERLAY, p).replace(/\\/g, '/');
		overlay.set(path.join(ROOT, rel).replace(/\\/g, '/').toLowerCase(), fs.readFileSync(p, 'utf8'));
		if (!rels.includes(rel)) rels.push(rel);
	});
	walk(OVERLAY);
}
const abs = rels.map(r => path.join(ROOT, r).replace(/\\/g, '/'));
const inList = new Set(abs.map(a => a.toLowerCase()));

const KEEP_DECORATORS = f => /\.entity\.ts$|\.entities\.ts$|\/dto\/[^/]+\.ts$|\.dto\.ts$/.test(f);
// In mixed files (e.g. habits.module.ts) entity and DTO classes keep their decorators too.
const KEPT_CLASSES = new Set();
const NEST_MEMBER = new Set(['Get', 'Post', 'Put', 'Patch', 'Delete', 'Head', 'Options', 'All', 'Cron', 'Interval', 'Timeout', 'SubscribeMessage', 'WebSocketServer', 'OnEvent']);

const options = {
	target: ts.ScriptTarget.ES2021,
	module: ts.ModuleKind.ES2022,
	moduleResolution: ts.ModuleResolutionKind.Node10,
	experimentalDecorators: true,
	emitDecoratorMetadata: true,
	useDefineForClassFields: false,
	allowSyntheticDefaultImports: true,
	esModuleInterop: true,
	baseUrl: ROOT,
	skipLibCheck: true,
	strictNullChecks: false,
	noImplicitAny: false,
	removeComments: false,
	declaration: false,
	sourceMap: false,
	noEmitOnError: false,
	importHelpers: false,
	outDir: OUT,
	rootDir: ROOT,
	newLine: ts.NewLineKind.LineFeed,
};

// ---------- pass 1: read decorators with the type checker ----------
const host1 = ts.createCompilerHost(options);
const get1 = host1.getSourceFile.bind(host1);
host1.getSourceFile = (name, lang, onErr, create) => {
	const key = path.resolve(name).replace(/\\/g, '/').toLowerCase();
	if (overlay.has(key)) return ts.createSourceFile(name, overlay.get(key), lang, true);
	return get1(name, lang, onErr, create);
};
const program1 = ts.createProgram(abs, options, host1);
const checker = program1.getTypeChecker();

const HTTP = { Get: 'GET', Post: 'POST', Put: 'PUT', Patch: 'PATCH', Delete: 'DELETE', All: 'ALL', Options: 'OPTIONS', Head: 'HEAD' };
const PARAM_SOURCES = {
	Req: 'req', Request: 'req', Res: 'res', Response: 'res', Next: 'next', Param: 'param', Query: 'query',
	Body: 'body', Headers: 'headers', Ip: 'ip', UploadedFile: 'file', UploadedFiles: 'files', HostParam: 'host',
	Session: 'session', ConnectedSocket: 'socket', MessageBody: 'message',
};

const decs = node => (ts.canHaveDecorators(node) ? ts.getDecorators(node) || [] : []);
function decInfo(d, sf) {
	const e = d.expression;
	if (ts.isCallExpression(e)) return { name: e.expression.getText(sf), args: e.arguments.map(a => a.getText(sf)), argNodes: e.arguments };
	return { name: e.getText(sf), args: [], argNodes: [] };
}
const thunk = text => `() => (${text})`;

function serialize(typeNode, sf) {
	if (!typeNode) return "'Object'";
	switch (typeNode.kind) {
		case ts.SyntaxKind.StringKeyword: return "'String'";
		case ts.SyntaxKind.NumberKeyword: return "'Number'";
		case ts.SyntaxKind.BooleanKeyword: return "'Boolean'";
		case ts.SyntaxKind.ArrayType: case ts.SyntaxKind.TupleType: return "'Array'";
		case ts.SyntaxKind.LiteralType: {
			const l = typeNode.literal;
			if (ts.isStringLiteral(l)) return "'String'";
			if (ts.isNumericLiteral(l)) return "'Number'";
			if (l.kind === ts.SyntaxKind.TrueKeyword || l.kind === ts.SyntaxKind.FalseKeyword) return "'Boolean'";
			return "'Object'";
		}
		case ts.SyntaxKind.UnionType: {
			const parts = typeNode.types
				.filter(t => !(t.kind === ts.SyntaxKind.NullKeyword || t.kind === ts.SyntaxKind.UndefinedKeyword ||
					(ts.isLiteralTypeNode(t) && t.literal.kind === ts.SyntaxKind.NullKeyword)))
				.map(t => serialize(t, sf));
			const uniq = [...new Set(parts)];
			return uniq.length === 1 && !uniq[0].startsWith('()') ? uniq[0] : "'Object'";
		}
		case ts.SyntaxKind.TypeReference: {
			const name = typeNode.typeName.getText(sf);
			if (name === 'Array' || name === 'ReadonlyArray') return "'Array'";
			let sym = checker.getSymbolAtLocation(typeNode.typeName);
			if (sym && sym.flags & ts.SymbolFlags.Alias) sym = checker.getAliasedSymbol(sym);
			if (!sym) return "'Object'";
			if (sym.flags & ts.SymbolFlags.Class) return thunk(name);
			if (sym.flags & ts.SymbolFlags.Enum) {
				const vals = (sym.exports ? [...sym.exports.values()] : []).map(m => checker.getConstantValue(m.valueDeclaration));
				if (vals.length && vals.every(v => typeof v === 'string')) return "'String'";
				if (vals.length && vals.every(v => typeof v === 'number')) return "'Number'";
				return "'Object'";
			}
			if (sym.flags & ts.SymbolFlags.TypeAlias) {
				const decl = sym.declarations && sym.declarations[0];
				if (decl && decl.type && decl.getSourceFile() === sf) return serialize(decl.type, sf);
			}
			return "'Object'";
		}
		default: return "'Object'";
	}
}

function paramSpec(p, sf) {
	const specs = [];
	for (const d of decs(p)) {
		const info = decInfo(d, sf);
		const from = PARAM_SOURCES[info.name];
		if (!from) { specs.push(`{ from: 'custom', decorator: ${JSON.stringify(info.name)}, args: () => [${info.args.join(', ')}] }`); continue; }
		const first = info.argNodes[0];
		const named = first && (ts.isStringLiteral(first) || ts.isNoSubstitutionTemplateLiteral(first));
		const name = named ? JSON.stringify(first.text) : 'undefined';
		const pipes = (named ? info.args.slice(1) : info.args);
		const extra = from === 'res' && info.args.length ? `, options: ${info.args[0]}` : '';
		specs.push(`{ from: '${from}', name: ${name}, pipes: () => [${from === 'res' ? '' : pipes.join(', ')}], type: ${serialize(p.type, sf)}${extra} }`);
	}
	return specs;
}

const edits = new Map(); // abs -> { append: string[], replace: [ [start,end,text] ] }
const report = { services: [], controllers: [], gateways: [], unknownDecorators: new Map(), routes: 0 };
function note(name, where) { const l = report.unknownDecorators.get(name) || []; l.push(where); report.unknownDecorators.set(name, l); }

for (const file of abs) {
	const sf = program1.getSourceFile(file);
	if (!sf) throw new Error('missing source ' + file);
	const e = { append: [], replace: [] };
	edits.set(file, e);
	// `import X = require('m')` is not valid in ES module output.
	sf.statements.forEach(st => {
		if (ts.isImportEqualsDeclaration(st) && ts.isExternalModuleReference(st.moduleReference)) {
			e.replace.push([st.getStart(sf), st.getEnd(), `import ${st.name.text} from ${st.moduleReference.expression.getText(sf)};`]);
		}
	});
	if (KEEP_DECORATORS(file)) continue;

	const visit = node => {
		if (ts.isClassDeclaration(node) && node.name) {
			const cls = node.name.text;
			const cd = decs(node).map(d => decInfo(d, sf));
			const ctorDecorated = node.members.some(m => ts.isConstructorDeclaration(m) && m.parameters.some(p => decs(p).length));
			const memberNames = node.members.flatMap(m => decs(m).map(d => decInfo(d, sf).name));
			if (cd.some(d => d.name === 'Entity' || d.name === 'ViewEntity') || (!cd.length && !ctorDecorated && memberNames.length && !memberNames.some(n => NEST_MEMBER.has(n)))) {
				KEPT_CLASSES.add(`${path.resolve(file).replace(/\\/g, '/').toLowerCase()}::${cls}`);
				return;
			}
			const fields = [];
			let kind = null;
			const guards = [], roles = [], interceptors = [];
			for (const d of cd) {
				if (d.name === 'Injectable') kind = kind || 'service';
				else if (d.name === 'Controller') { kind = 'controller'; fields.push(`prefix: ${d.args[0] || "''"}`); }
				else if (d.name === 'WebSocketGateway') { kind = 'gateway'; fields.push(`gateway: () => [${d.args.join(', ')}]`); }
				else if (d.name === 'UseGuards') guards.push(...d.args);
				else if (d.name === 'Roles') roles.push(...d.args);
				else if (d.name === 'UseInterceptors') interceptors.push(...d.args);
				else if (d.name === 'Catch') { kind = 'filter'; fields.push(`catches: () => [${d.args.join(', ')}]`); }
				else if (d.name === 'Module') { /* module wiring lives in lib/whatsapp/module.js */ }
				else note(d.name, `${path.basename(file)} class ${cls}`);
			}
			if (!kind && !node.members.some(m => decs(m).length || (ts.isConstructorDeclaration(m) && m.parameters.some(p => decs(p).length)))) return;
			kind = kind || 'plain';
			fields.unshift(`kind: '${kind}'`);
			if (guards.length) fields.push(`guards: [${guards.map(g => JSON.stringify(g)).join(', ')}]`);
			if (roles.length) fields.push(`roles: () => [${roles.join(', ')}]`);
			if (interceptors.length) fields.push(`interceptors: () => [${interceptors.join(', ')}]`);

			const ctor = node.members.find(ts.isConstructorDeclaration);
			if (ctor) {
				const inject = ctor.parameters.map(p => {
					const pd = decs(p).map(d => decInfo(d, sf));
					const parts = [];
					let token = null;
					for (const d of pd) {
						if (d.name === 'InjectRepository') token = `repo: ${thunk(d.args[0])}`;
						else if (d.name === 'InjectDataSource' || d.name === 'InjectConnection') token = `dataSource: true`;
						else if (d.name === 'Inject') {
							const a = d.argNodes[0];
							if (a && ts.isCallExpression(a) && a.expression.getText(sf) === 'forwardRef') token = `type: ${a.arguments[0].getText(sf)}`;
							else token = `token: ${thunk(d.args[0])}`;
						} else if (d.name === 'Optional') parts.push('optional: true');
						else note(d.name, `${path.basename(file)} ${cls} ctor param`);
					}
					if (!token) token = `type: ${serialize(p.type, sf)}`;
					parts.unshift(token);
					parts.push(`name: ${JSON.stringify(p.name.getText(sf))}`);
					return `{ ${parts.join(', ')} }`;
				});
				fields.push(`inject: [\n\t\t${inject.join(',\n\t\t')},\n\t]`);
			}

			const routes = [], crons = [], intervals = [], events = [], props = [];
			for (const m of node.members) {
				const md = decs(m).map(d => decInfo(d, sf));
				if (!md.length) continue;
				const mname = m.name ? m.name.getText(sf) : '?';
				if (ts.isPropertyDeclaration(m)) {
					for (const d of md) {
						if (d.name === 'WebSocketServer') props.push(`server: '${mname}'`);
						else note(d.name, `${path.basename(file)} ${cls}.${mname} property`);
					}
					continue;
				}
				const r = { verb: null, path: "''", httpCode: null, guards: [], roles: [], interceptors: [], headers: [], redirect: null };
				let event = null;
				for (const d of md) {
					if (HTTP[d.name]) { r.verb = HTTP[d.name]; r.path = d.args[0] || "''"; }
					else if (d.name === 'HttpCode') r.httpCode = d.args[0];
					else if (d.name === 'UseGuards') r.guards.push(...d.args);
					else if (d.name === 'Roles') r.roles.push(...d.args);
					else if (d.name === 'UseInterceptors') r.interceptors.push(...d.args);
					else if (d.name === 'Header') r.headers.push(`[${d.args.join(', ')}]`);
					else if (d.name === 'Redirect') r.redirect = `[${d.args.join(', ')}]`;
					else if (d.name === 'Cron') crons.push(`{ method: '${mname}', expression: () => (${d.args[0]}), options: () => (${d.args[1] || 'undefined'}) }`);
					else if (d.name === 'Interval') intervals.push(`{ method: '${mname}', args: () => [${d.args.join(', ')}] }`);
					else if (d.name === 'SubscribeMessage') event = d.args[0];
					else note(d.name, `${path.basename(file)} ${cls}.${mname}`);
				}
				const params = ts.isMethodDeclaration(m) ? m.parameters.map(p => paramSpec(p, sf)) : [];
				const flat = params.map(list => list[0] || `{ from: 'none' }`);
				if (r.verb) {
					report.routes++;
					const bits = [`verb: '${r.verb}'`, `path: ${r.path}`, `handler: '${mname}'`];
					if (r.httpCode) bits.push(`httpCode: ${r.httpCode}`);
					if (r.guards.length) bits.push(`guards: [${r.guards.map(g => JSON.stringify(g)).join(', ')}]`);
					if (r.roles.length) bits.push(`roles: () => [${r.roles.join(', ')}]`);
					if (r.interceptors.length) bits.push(`interceptors: () => [${r.interceptors.join(', ')}]`);
					if (r.headers.length) bits.push(`headers: [${r.headers.join(', ')}]`);
					if (r.redirect) bits.push(`redirect: ${r.redirect}`);
					bits.push(`params: [${flat.join(', ')}]`);
					routes.push(`{ ${bits.join(', ')} }`);
				}
				if (event) events.push(`{ event: ${event}, handler: '${mname}', params: [${flat.join(', ')}] }`);
			}
			if (routes.length) fields.push(`routes: [\n\t\t${routes.join(',\n\t\t')},\n\t]`);
			if (crons.length) fields.push(`crons: [${crons.join(', ')}]`);
			if (intervals.length) fields.push(`intervals: [${intervals.join(', ')}]`);
			if (events.length) fields.push(`events: [\n\t\t${events.join(',\n\t\t')},\n\t]`);
			if (props.length) fields.push(...props);
			e.append.push(`\n/* Converted from the Nest decorators of ${cls}; read by lib/whatsapp/runtime. */\n${cls}.__nest = {\n\t${fields.join(',\n\t')},\n};\n`);
			report[kind === 'controller' ? 'controllers' : kind === 'gateway' ? 'gateways' : 'services'].push(cls);
		}
		ts.forEachChild(node, visit);
	};
	visit(sf);
}

// ---------- pass 2: emit with modified sources ----------
const modified = new Map();
for (const file of abs) {
	const sf = program1.getSourceFile(file);
	let text = sf.text;
	const e = edits.get(file);
	for (const [s, en, t] of e.replace.sort((a, b) => b[0] - a[0])) text = text.slice(0, s) + t + text.slice(en);
	text += e.append.join('');
	modified.set(file.toLowerCase(), text);
}
const host = ts.createCompilerHost(options);
const origGet = host.getSourceFile.bind(host);
host.getSourceFile = (name, lang, onErr, create) => {
	const key = path.resolve(name).replace(/\\/g, '/').toLowerCase();
	if (modified.has(key)) return ts.createSourceFile(name, modified.get(key), lang, true);
	return origGet(name, lang, onErr, create);
};
const program2 = ts.createProgram(abs, options, host);

const strip = ctx => {
	let current = '';
	const visit = node => {
		if (ts.isClassDeclaration(node) && node.name && KEPT_CLASSES.has(`${current}::${node.name.text}`)) return node;
		if (ts.canHaveDecorators(node) && ts.getDecorators(node)) {
			const mods = (node.modifiers || []).filter(m => !ts.isDecorator(m));
			if (ts.isClassDeclaration(node)) node = ctx.factory.updateClassDeclaration(node, mods, node.name, node.typeParameters, node.heritageClauses, node.members);
			else if (ts.isMethodDeclaration(node)) node = ctx.factory.updateMethodDeclaration(node, mods, node.asteriskToken, node.name, node.questionToken, node.typeParameters, node.parameters, node.type, node.body);
			else if (ts.isPropertyDeclaration(node)) node = ctx.factory.updatePropertyDeclaration(node, mods, node.name, node.questionToken || node.exclamationToken, node.type, node.initializer);
			else if (ts.isParameter(node)) node = ctx.factory.updateParameterDeclaration(node, mods, node.dotDotDotToken, node.name, node.questionToken, node.type, node.initializer);
			else if (ts.isGetAccessorDeclaration(node)) node = ctx.factory.updateGetAccessorDeclaration(node, mods, node.name, node.parameters, node.type, node.body);
			else if (ts.isSetAccessorDeclaration(node)) node = ctx.factory.updateSetAccessorDeclaration(node, mods, node.name, node.parameters, node.body);
		}
		return ts.visitEachChild(node, visit, ctx);
	};
	return sf => {
		if (KEEP_DECORATORS(sf.fileName.replace(/\\/g, '/'))) return sf;
		current = path.resolve(sf.fileName).replace(/\\/g, '/').toLowerCase();
		return ts.visitNode(sf, visit);
	};
};

const RUNTIME = {
	'@nestjs/common': 'runtime/nest-common.js',
	'@nestjs/typeorm': 'runtime/nest-typeorm.js',
	'@nestjs/platform-express': 'runtime/platform-express.js',
	'@nestjs/jwt': 'runtime/nest-jwt.js',
	'@nestjs/schedule': 'runtime/nest-schedule.js',
	'@nestjs/websockets': 'runtime/nest-websockets.js',
	'@nestjs/passport': 'runtime/nest-passport.js',
	'@nestjs/config': 'runtime/nest-config.js',
	'@nestjs/mapped-types': 'runtime/mapped-types/index.js',
	'@nestjs/core': 'runtime/nest-core.js',
	multer: 'runtime/multer.js',
	rxjs: 'runtime/rxjs.js',
	'rxjs/operators': 'runtime/rxjs.js',
};
const written = [];
function fixSpecifiers(outFile, srcFile, code) {
	const fromDir = path.dirname(outFile);
	const rel = target => { let r = path.relative(fromDir, target).replace(/\\/g, '/'); return r.startsWith('.') ? r : './' + r; };
	const resolveLocal = (spec, baseDir) => {
		const cand = path.resolve(baseDir, spec);
		for (const [ext, out] of [['.ts', '.js'], ['/index.ts', '/index.js'], ['.js', '.js']]) {
			if (fs.existsSync(cand + ext)) return { srcRel: path.relative(ROOT, cand + ext), outRel: path.relative(ROOT, cand) + out };
		}
		return null;
	};
	const missing = [];
	const out = code.replace(/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\(\s*)(['"])([^'"]+)\2/g, (all, pre, q, spec) => {
		if (RUNTIME[spec]) return `${pre}${q}${rel(path.join(OUT, RUNTIME[spec]))}${q}`;
		let r = null;
		if (spec.startsWith('.')) r = resolveLocal(spec, path.dirname(srcFile));
		else if (/^(common|entities|src)\//.test(spec)) r = resolveLocal(spec, ROOT);
		else return all;
		if (!r) { missing.push(spec); return all; }
		if (!inList.has(path.join(ROOT, r.srcRel).replace(/\\/g, '/').toLowerCase())) missing.push(`${spec} -> ${r.srcRel} (not converted)`);
		return `${pre}${q}${rel(path.join(OUT, r.outRel))}${q}`;
	});
	return { out, missing };
}

const missingAll = [];
for (const file of abs) {
	const sf = program2.getSourceFile(file);
	program2.emit(sf, (name, text) => {
		if (!name.endsWith('.js')) return;
		const relSrc = path.relative(ROOT, file).replace(/\\/g, '/');
		const outFile = path.join(OUT, relSrc.replace(/\.ts$/, '.js'));
		let { out, missing } = fixSpecifiers(outFile, file, text);
		missing.forEach(m => missingAll.push(`${relSrc}: ${m}`));
		if (/(^|[^.\w$])require\(/.test(out)) {
			out = out.replace(/^((?:\/\/[^\n]*\n|\s)*)/, `$1import { createRequire as __createRequire } from 'module';\nconst require = __createRequire(import.meta.url);\n`);
		}
		const header = `// Converted from So7baFit backend/${relSrc} for JOE13 (see WHATSAPP_PORT.md).\n`;
		fs.mkdirSync(path.dirname(outFile), { recursive: true });
		fs.writeFileSync(outFile, header + out);
		written.push(outFile);
	}, undefined, false, { before: [strip] });
}

const diag = ts.getPreEmitDiagnostics(program1).filter(d => d.file && inList.has(d.file.fileName.replace(/\\/g, '/').toLowerCase()) && d.category === ts.DiagnosticCategory.Error);
console.log(JSON.stringify({
	files: abs.length, written: written.length, routes: report.routes,
	controllers: report.controllers.length, services: report.services.length, gateways: report.gateways,
	unknownDecorators: Object.fromEntries(report.unknownDecorators),
	missingImports: missingAll,
	typeErrorsInOriginal: diag.length,
}, null, 2));

// TypeORM connection for the WhatsApp tables, on JOE13's DATABASE_URL.
// Supabase handling matches lib/pgConfig.mjs: encrypted, without checking Supabase's own CA.
export function connection(url = process.env.DATABASE_URL) {
	if (!url) throw new Error('DATABASE_URL is not set; the WhatsApp backend needs the JOE13 database.');
	if (!/\.supabase\.(com|co)(:|\/)/.test(url)) return { url };
	const address = new URL(url);
	address.searchParams.delete('sslmode');
	return { url: address.toString(), ssl: { rejectUnauthorized: false } };
}

export function dataSourceOptions(entities) {
	return {
		type: 'postgres',
		...connection(),
		entities,
		// So7baFit ran with synchronize: true; WHATSAPP_DB_SYNC=false turns it off.
		synchronize: String(process.env.WHATSAPP_DB_SYNC || 'true').toLowerCase() !== 'false',
		logging: false,
		extra: { max: Number(process.env.WHATSAPP_DB_POOL_MAX || 8) },
	};
}

// Same env files Next.js reads, for the scripts that run outside it.
import { existsSync } from 'node:fs';
for (const file of ['.env.local', '.env']) if (existsSync(file)) process.loadEnvFile(file);
